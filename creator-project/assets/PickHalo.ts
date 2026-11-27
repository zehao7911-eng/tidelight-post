export type HaloState = 'hint' | 'press' | 'lift';

type Field = {
    width: number;
    height: number;
    distances: Uint8Array;
    frames: Partial<Record<HaloState, HTMLCanvasElement>>;
};

// In board units at the sprite's initial size. A departing halo then shrinks with its prop.
const edges = {
    hint:  { cream: 1.70, gold: 0.55, glow: 1.25, inner: [255, 248, 174], outer: [219, 153, 49] },
    press: { cream: 2.05, gold: 0.70, glow: 1.65, inner: [255, 253, 226], outer: [228, 140, 40] },
    lift:  { cream: 1.45, gold: 0.58, glow: 1.50, inner: [255, 251, 216], outer: [230, 155, 53] },
};

function buildField(sprite: HTMLCanvasElement): Field {
    const source = sprite.getContext('2d')!.getImageData(0, 0, sprite.width, sprite.height).data;
    const pad = Math.ceil(sprite.width * 0.205) + 2;
    const width = sprite.width + pad * 2, height = sprite.height + pad * 2;
    const count = width * height;
    const region = new Uint8Array(count);
    const distance = new Float32Array(count).fill(10000);
    for (let y = 0; y < sprite.height; y++) {
        for (let x = 0; x < sprite.width; x++) {
            const alpha = source[(y * sprite.width + x) * 4 + 3];
            if (alpha < 45) continue;
            const i = (y + pad) * width + x + pad;
            region[i] = 1;
            distance[i] = 0.5 - alpha / 510;
        }
    }

    // Flood only the transparent region connected to the surrounding scene. Closed holes
    // in handles, scissors and keys stay transparent even if they are narrower than the glow.
    const queue = new Int32Array(count);
    let head = 0, tail = 1;
    region[0] = 2;
    const visit = (i: number) => {
        if (region[i] !== 0) return;
        region[i] = 2;
        queue[tail++] = i;
    };
    while (head < tail) {
        const i = queue[head++], x = i % width;
        if (x > 0) visit(i - 1);
        if (x + 1 < width) visit(i + 1);
        if (i >= width) visit(i - width);
        if (i < count - width) visit(i + width);
    }

    // The two chamfer passes measure distance to the painted alpha edge.
    const diagonal = Math.SQRT2;
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const i = y * width + x;
            distance[i] = Math.min(distance[i], distance[i - 1] + 1, distance[i - width] + 1,
                distance[i - width - 1] + diagonal, distance[i - width + 1] + diagonal);
        }
    }
    for (let y = height - 2; y > 0; y--) {
        for (let x = width - 2; x > 0; x--) {
            const i = y * width + x;
            distance[i] = Math.min(distance[i], distance[i + 1] + 1, distance[i + width] + 1,
                distance[i + width - 1] + diagonal, distance[i + width + 1] + diagonal);
        }
    }
    const distances = new Uint8Array(count).fill(255);
    for (let i = width + 1; i < count - width - 1; i++) {
        if (region[i] === 2) {
            distances[i] = Math.min(254, Math.max(0, Math.round((distance[i] - 0.5) * 4)));
        } else if (region[i] === 1 && (region[i - 1] === 2 || region[i + 1] === 2 ||
            region[i - width] === 2 || region[i + width] === 2)) {
            // Overlap the source's antialiased fringe by one pixel to avoid a dark seam.
            distances[i] = 0;
        }
    }
    return { width, height, distances, frames: {} };
}

function paintFrame(field: Field, spriteWidth: number, boardWidth: number, state: HaloState) {
    const edge = edges[state];
    const color = new Uint8ClampedArray(256 * 4);
    const pixelsToBoard = Math.max(22, Math.min(120, boardWidth)) / spriteWidth;
    for (let i = 0; i < 255; i++) {
        const d = i * 0.25 * pixelsToBoard;
        const blend = Math.min(1, Math.max(0, (d - edge.cream + 0.28) / 0.56));
        const fade = Math.max(0, d - edge.cream - edge.gold) / edge.glow;
        const alpha = 1 - Math.min(1, fade);
        for (let channel = 0; channel < 3; channel++) {
            color[i * 4 + channel] = edge.inner[channel] + (edge.outer[channel] - edge.inner[channel]) * blend;
        }
        color[i * 4 + 3] = 255 * alpha * alpha;
    }
    const canvas = document.createElement('canvas');
    canvas.width = field.width;
    canvas.height = field.height;
    const c = canvas.getContext('2d')!;
    const image = c.createImageData(field.width, field.height);
    const rgba = new Uint32Array(image.data.buffer);
    const palette = new Uint32Array(color.buffer);
    for (let i = 0; i < rgba.length; i++) rgba[i] = palette[field.distances[i]];
    c.putImageData(image, 0, 0);
    return canvas;
}

/** Draw in the sprite's local (centered) transform, inside its normal furniture clip. */
export class PickHalo {
    private fields = new WeakMap<HTMLCanvasElement, Field>();

    draw(c: CanvasRenderingContext2D, sprite: HTMLCanvasElement, width: number,
         state: HaloState, opacity = 1) {
        if (opacity <= 0 || width <= 0) return;
        let field = this.fields.get(sprite);
        if (!field) {
            field = buildField(sprite);
            this.fields.set(sprite, field);
        }
        let frame = field.frames[state];
        if (!frame) {
            frame = paintFrame(field, sprite.width, width, state);
            field.frames[state] = frame;
        }
        const unit = width / sprite.width;
        c.save();
        c.globalAlpha *= Math.min(1, opacity);
        c.shadowColor = 'transparent';
        c.drawImage(frame, -unit * field.width / 2, -unit * field.height / 2,
            unit * field.width, unit * field.height);
        c.restore();
    }

    clear() {
        this.fields = new WeakMap<HTMLCanvasElement, Field>();
    }
}
