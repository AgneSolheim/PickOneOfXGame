import { audioDir, SFX_DIR } from '../game/rules';
import { loadBinary } from './loadBinary';

interface Clip {
  buffer: AudioBuffer | null;
  missing: boolean;
}

export type Sfx = 'success' | 'sad' | 'fanfare';

const EXTENSIONS = ['mp3', 'wav'];

type AudioContextCtor = typeof AudioContext;

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private readonly clips = new Map<string, Promise<Clip>>();
  private readonly missingKeys = new Set<string>();
  private current: AudioBufferSourceNode | null = null;
  private workingExt = '';

  constructor(private readonly lang: string) {
    const Ctor: AudioContextCtor | undefined =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
    try {
      this.ctx = Ctor ? new Ctor() : null;
    } catch (error) {
      console.warn('Web Audio is not available', error);
    }
  }

  // Must be called from a user gesture so playback is allowed.
  unlock(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
    try {
      const src = ctx.createBufferSource();
      src.buffer = ctx.createBuffer(1, 1, 22050);
      src.connect(ctx.destination);
      src.start();
    } catch {
      // Unlocking is best effort.
    }
  }

  isWordMissing(word: string): boolean {
    return this.missingKeys.has(`word:${word}`);
  }

  private load(key: string, urls: string[]): Promise<Clip> {
    let clip = this.clips.get(key);
    if (!clip) {
      clip = this.decodeFirst(urls).then((buffer) => {
        if (buffer) return { buffer, missing: false };
        console.warn(`Audio missing, using silence: ${key}`);
        this.missingKeys.add(key);
        return { buffer: this.ctx ? this.ctx.createBuffer(1, 1, 22050) : null, missing: true };
      });
      this.clips.set(key, clip);
    }
    return clip;
  }

  private async decodeFirst(urls: string[]): Promise<AudioBuffer | null> {
    const ctx = this.ctx;
    if (!ctx) return null;
    // Once one extension has worked, try it first for the remaining clips.
    const ordered = [...urls].sort(
      (a, b) => Number(b.endsWith(`.${this.workingExt}`)) - Number(a.endsWith(`.${this.workingExt}`)),
    );
    for (const url of ordered) {
      try {
        const data = await loadBinary(url);
        const buffer = await new Promise<AudioBuffer>((resolve, reject) => {
          // Callback form for old WebViews; the returned promise (if any) is handled by the callbacks.
          const pending = ctx.decodeAudioData(data, resolve, reject) as Promise<AudioBuffer> | undefined;
          if (pending && typeof pending.catch === 'function') pending.catch(() => undefined);
        });
        this.workingExt = url.slice(url.lastIndexOf('.') + 1);
        return buffer;
      } catch {
        // Try the next extension.
      }
    }
    return null;
  }

  private wordClip(word: string) {
    return this.load(`word:${word}`, EXTENSIONS.map((e) => `${audioDir(this.lang)}/${word}.${e}`));
  }

  private sfxClip(sfx: Sfx) {
    return this.load(`sfx:${sfx}`, [`${SFX_DIR}/${sfx}.wav`]);
  }

  // DEVSPEC §7: failures never reject.
  async preloadWords(words: string[]): Promise<void> {
    await Promise.allSettled(words.map((w) => this.wordClip(w)));
  }

  async preloadShared(): Promise<void> {
    await Promise.allSettled((['success', 'sad', 'fanfare'] as Sfx[]).map((s) => this.sfxClip(s)));
  }

  private start(clip: Clip, onEnded?: () => void): AudioBufferSourceNode | null {
    const ctx = this.ctx;
    if (!ctx || !clip.buffer || clip.missing) return null;
    try {
      if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
      const src = ctx.createBufferSource();
      src.buffer = clip.buffer;
      src.connect(ctx.destination);
      if (onEnded) src.onended = onEnded;
      src.start();
      return src;
    } catch (error) {
      console.warn('Playback failed', error);
      return null;
    }
  }

  stopWord(): void {
    const src = this.current;
    this.current = null;
    if (!src) return;
    src.onended = null;
    try {
      src.stop();
    } catch {
      // Already stopped.
    }
  }

  // Resolves false when the word has no audio; never throws.
  async playWord(word: string, onEnded: () => void): Promise<boolean> {
    const clip = await this.wordClip(word);
    this.stopWord();
    const src = this.start(clip, () => {
      if (this.current === src) this.current = null;
      onEnded();
    });
    this.current = src;
    return src !== null;
  }

  async playSfx(sfx: Sfx): Promise<void> {
    this.start(await this.sfxClip(sfx));
  }
}
