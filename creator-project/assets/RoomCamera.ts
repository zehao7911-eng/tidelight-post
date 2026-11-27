import { EventMouse, EventTouch, Node, UITransform, Vec3 } from 'cc';

type Position = { x: number; y: number };
type Pointer = { start: Position; at: Position; roomEnabled: boolean; inRoom: boolean; mayTap: boolean };
type Pair = { first: number; second: number; focus: Position; distance: number; scale: number };

const bounds = { left: 0, right: 420, top: 213, bottom: 776 };
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const span = (a: Position, b: Position) => Math.hypot(b.x - a.x, b.y - a.y);
const midpoint = (a: Position, b: Position) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/** All positions use the board's 420 × 840 space with y increasing downward. */
export class RoomCamera {
    constructor(private readonly screenOffsetY = 0) {}
    private scale = 1;
    private tx = 0;
    private ty = 0;
    private readonly pointers = new Map<number, Pointer>();
    private pair: Pair | null = null;

    get zoom(): number { return this.scale; }
    mayTap(id: number): boolean { return this.pointers.get(id)?.mayTap === true; }

    contains(x: number, y: number): boolean {
        const boardY = y - this.screenOffsetY;
        return x >= bounds.left && x <= bounds.right && boardY >= bounds.top && boardY < bounds.bottom;
    }

    reset(): void {
        this.scale = 1;
        this.tx = this.ty = 0;
        this.cancelPointers();
    }

    cancelPointers(): void {
        this.pointers.clear();
        this.pair = null;
    }

    toWorld(x: number, y: number): Position {
        return { x: (x - this.tx) / this.scale, y: (y - this.screenOffsetY - this.ty) / this.scale };
    }

    toScreen(x: number, y: number): Position {
        return { x: x * this.scale + this.tx, y: y * this.scale + this.ty + this.screenOffsetY };
    }

    /** The clip is defined in screen space before the room transform. */
    begin(c: CanvasRenderingContext2D): void {
        c.save();
        c.beginPath();
        c.rect(bounds.left, bounds.top + this.screenOffsetY, bounds.right - bounds.left, bounds.bottom - bounds.top);
        c.clip();
        c.translate(this.tx, this.ty + this.screenOffsetY);
        c.scale(this.scale, this.scale);
    }

    end(c: CanvasRenderingContext2D): void { c.restore(); }

    private setTransform(scale: number, anchor: Position, screen: Position): void {
        this.scale = clamp(scale, 1, 2.5);
        const extra = 1 - this.scale;
        this.tx = clamp(screen.x - anchor.x * this.scale, bounds.right * extra, bounds.left * extra);
        this.ty = clamp(screen.y - this.screenOffsetY - anchor.y * this.scale, bounds.bottom * extra, bounds.top * extra);
    }

    wheel(x: number, y: number, scrollY: number): boolean {
        if (!this.contains(x, y) || !scrollY || this.pointers.size) return false;
        const oldZoom = this.scale;
        // Creator Web multiplies the native wheel delta by five and reverses its sign.
        this.setTransform(this.scale * Math.exp(clamp(scrollY / 2500, -0.35, 0.35)), this.toWorld(x, y), { x, y });
        return this.scale !== oldZoom;
    }

    down(id: number, x: number, y: number, enabled: boolean): void {
        const at = { x, y };
        this.pointers.set(id, { start: at, at, roomEnabled: enabled, inRoom: enabled && this.contains(x, y), mayTap: true });
        if (this.pointers.size > 1) {
            for (const p of this.pointers.values()) p.mayTap = false;
        }
        this.rebasePair();
    }

    move(id: number, x: number, y: number): boolean {
        const p = this.pointers.get(id);
        if (!p) return false;
        const previous = p.at;
        p.at = { x, y };
        if (previous.x === x && previous.y === y) return false;
        if (this.pair) {
            const pair = this.pair;
            if (id !== pair.first && id !== pair.second) return false;
            const a = this.pointers.get(pair.first)!.at;
            const b = this.pointers.get(pair.second)!.at;
            // Delay the baseline until the two fingers separate, avoiding a scale jump.
            if (pair.distance < 5) { this.rebasePair(); return false; }
            this.setTransform(pair.scale * span(a, b) / pair.distance, pair.focus, midpoint(a, b));
            return true;
        }
        let from = previous;
        if (p.mayTap) {
            if (span(p.start, p.at) < 8) return false;
            p.mayTap = false;
            from = p.start;
        }
        if (!p.inRoom || this.pointers.size > 1 || this.scale === 1) return false;
        this.setTransform(this.scale, this.toWorld(from.x, from.y), p.at);
        return true;
    }

    up(id: number, x: number, y: number, cancelled = false): boolean {
        const p = this.pointers.get(id);
        if (!p) return false;
        if (!cancelled) this.move(id, x, y);
        const sameSurface = !p.roomEnabled || p.inRoom === this.contains(x, y);
        const tap = !cancelled && p.mayTap && sameSurface;
        this.pointers.delete(id);
        this.rebasePair();
        return tap;
    }

    private rebasePair(): void {
        const roomPointers = Array.from(this.pointers.entries()).filter(([, p]) => p.inRoom);
        this.pair = null;
        if (roomPointers.length < 2) return;
        const [[first, a], [second, b]] = roomPointers;
        const center = midpoint(a.at, b.at);
        this.pair = {
            first, second, focus: this.toWorld(center.x, center.y),
            distance: span(a.at, b.at), scale: this.scale,
        };
    }
}

/** Replaces the board's lone TOUCH_END handler and also receives Creator's mouse-emulated touches. */
export function bindRoomInput(
    board: Node,
    camera: RoomCamera,
    roomEnabled: () => boolean,
    tap: (x: number, y: number) => void,
    invalidate: () => void,
    press?: (x: number, y: number) => void,
    clearPress?: () => void,
): () => void {
    const ui = board.getComponent(UITransform)!;
    function boardPosition(event: EventTouch | EventMouse): Position {
        const screen = event.getUILocation();
        const p = ui.convertToNodeSpaceAR(new Vec3(screen.x, screen.y, 0));
        return { x: p.x + 210, y: 420 - p.y };
    }
    function down(e: EventTouch) {
        const p = boardPosition(e);
        const id=e.getID() ?? 0;
        camera.down(id, p.x, p.y, roomEnabled());
        if(camera.mayTap(id))press?.(p.x,p.y);else clearPress?.();
    }
    function move(e: EventTouch) {
        const p = boardPosition(e);
        const id=e.getID() ?? 0;
        if (camera.move(id, p.x, p.y)) invalidate();
        if (!camera.mayTap(id)) clearPress?.();
    }
    function up(e: EventTouch) {
        const p = boardPosition(e);
        if (camera.up(e.getID() ?? 0, p.x, p.y)) tap(p.x, p.y);
        else invalidate();
        clearPress?.();
    }
    function cancel(e: EventTouch) { camera.up(e.getID() ?? 0, 0, 0, true); clearPress?.(); }
    function wheel(e: EventMouse) {
        const p = boardPosition(e);
        if (roomEnabled() && camera.wheel(p.x, p.y, e.getScrollY())) invalidate();
    }
    const events = Node.EventType;
    board.on(events.TOUCH_START, down);
    board.on(events.TOUCH_MOVE, move);
    board.on(events.TOUCH_END, up);
    board.on(events.TOUCH_CANCEL, cancel);
    board.on(events.MOUSE_WHEEL, wheel);
    function blur() { camera.cancelPointers(); clearPress?.(); }
    window.addEventListener('blur', blur);
    return () => {
        board.off(events.TOUCH_START, down);
        board.off(events.TOUCH_MOVE, move);
        board.off(events.TOUCH_END, up);
        board.off(events.TOUCH_CANCEL, cancel);
        board.off(events.MOUSE_WHEEL, wheel);
        window.removeEventListener('blur', blur);
        camera.cancelPointers();
    };
}
