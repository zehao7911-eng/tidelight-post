import { assetManager, resources } from 'cc';

const track = 'music/postcards-at-noon';
const scoreSeconds = 60;
const volume = 0.20;

/** Plays the original 96 BPM score on the same context as the game's one-shot sounds. */
export class HarborMusic {
    private enabled = true;
    private disposed = false;
    private pageHidden = false;
    private context: AudioContext | null = null;
    private buffer: AudioBuffer | null = null;
    private source: AudioBufferSourceNode | null = null;
    private bus: GainNode | null = null;
    private loading: AbortController | null = null;
    private retryAt = 0;
    private position = 0;
    private startedAt = 0;

    /** Call in a trusted pointer or keyboard gesture, including the gesture that unmutes. */
    activate(context: AudioContext | null): void {
        if (!context || this.disposed) return;
        if (!this.context) {
            this.context = context;
            this.bus = context.createGain();
            this.bus.gain.value = volume;
            this.bus.connect(context.destination);
            document.addEventListener('visibilitychange', this.onVisibility);
            window.addEventListener('pagehide', this.onPageHide);
            window.addEventListener('pageshow', this.onPageShow);
            context.addEventListener('statechange', this.onContextState);
        }
        if (this.canPlay()) this.wake();
    }

    setEnabled(enabled: boolean): void {
        this.enabled = enabled;
        if (this.canPlay()) this.wake();
        else this.stop();
    }

    /** Keep pickup and delivery sounds in front of the accompaniment. */
    duck(): void {
        if (!this.source || !this.bus || !this.context) return;
        const now = this.context.currentTime;
        const gain = this.bus.gain;
        gain.cancelScheduledValues(now);
        gain.setTargetAtTime(volume * 0.57, now, 0.012);
        gain.setTargetAtTime(volume, now + 0.095, 0.090);
    }

    private canPlay(): boolean {
        return !!this.context && this.enabled && !this.disposed && !this.pageHidden && !document.hidden;
    }

    private wake(): void {
        const context = this.context!;
        if (context.state === 'closed') return;
        if (context.state !== 'running') void context.resume().catch(() => {});
        if (!this.buffer && !this.loading && Date.now() >= this.retryAt) void this.load(context);
        this.startIfReady();
    }

    private async load(context: AudioContext): Promise<void> {
        const request = new AbortController();
        this.loading = request;
        try {
            const info = resources.getInfoWithPath(track);
            if (!info) throw new Error('Missing audio resource: ' + track);
            const url = assetManager.utils.getUrlWithUuid(info.uuid, { isNative: true, nativeExt: '.mp3' });
            const response = await fetch(url, {signal: request.signal});
            if (!response.ok) throw new Error('Music request returned ' + response.status);
            const bytes = await response.arrayBuffer();
            if (this.disposed) return;
            const buffer = await context.decodeAudioData(bytes);
            if (this.disposed) return;
            this.buffer = buffer;
            this.startIfReady();
        } catch (error) {
            if (!this.disposed && !request.signal.aborted) {
                this.retryAt = Date.now() + 4000;
                console.warn('Harbor music could not start.', error);
            }
        } finally {
            if (this.loading === request) this.loading = null;
        }
    }

    private startIfReady(): void {
        if (!this.canPlay() || this.source || !this.buffer || this.context!.state !== 'running') return;
        const context = this.context!;
        const source = context.createBufferSource();
        source.buffer = this.buffer;
        source.loop = true;
        source.loopEnd = Math.min(scoreSeconds, this.buffer.duration);
        source.connect(this.bus!);
        const now = context.currentTime;
        this.bus!.gain.cancelScheduledValues(now);
        this.bus!.gain.setValueAtTime(0, now);
        this.bus!.gain.linearRampToValueAtTime(volume, now + 0.085);
        this.startedAt = now;
        this.source = source;
        source.start(now, this.position);
    }

    private stop(): void {
        if (!this.source || !this.context) return;
        this.position = (this.position + this.context.currentTime - this.startedAt) % this.source.loopEnd;
        this.source.stop();
        this.source.disconnect();
        this.source = null;
    }

    private onContextState = (): void => {
        if (this.context?.state !== 'running') return;
        if (document.hidden || this.pageHidden) this.onVisibility();
        else this.startIfReady();
    };

    private onVisibility = (): void => {
        if (document.hidden || this.pageHidden) {
            this.stop();
            if (this.context?.state === 'running') {
                void this.context.suspend().then(() => {
                    if (this.canPlay()) this.wake();
                }).catch(() => {});
            }
        } else if (this.canPlay()) {
            this.wake();
        }
    };

    private onPageHide = (): void => { this.pageHidden = true; this.onVisibility(); };
    private onPageShow = (): void => { this.pageHidden = false; this.onVisibility(); };

    dispose(): void {
        this.disposed = true;
        this.stop();
        this.loading?.abort();
        this.buffer = null;
        document.removeEventListener('visibilitychange', this.onVisibility);
        window.removeEventListener('pagehide', this.onPageHide);
        window.removeEventListener('pageshow', this.onPageShow);
        this.context?.removeEventListener('statechange', this.onContextState);
        this.bus?.disconnect();
        this.bus = null;
        this.context = null;
    }
}
