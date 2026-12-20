import { getSoundEnabled, setSoundEnabled } from './storage';

type SoundListener = (enabled: boolean) => void;

const listeners = new Set<SoundListener>();
let enabled = getSoundEnabled();
let audioCtx: AudioContext | null = null;

function withAudioContext(play: (ctx: AudioContext) => void): void {
  if (!enabled || typeof window === 'undefined') return;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return;
    }
  }
  const ctx = audioCtx;
  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => {
        if (enabled && ctx.state === 'running') {
          play(ctx);
        }
      })
      .catch(() => {});
    return;
  }
  play(ctx);
}

interface ToneOptions {
  type: OscillatorType;
  startFreq: number;
  endFreq?: number;
  freqDuration?: number;
  peakGain: number;
  startOffset?: number;
  attack: number;
  decay: number;
  stopAfter: number;
}

function playTone(ctx: AudioContext, opts: ToneOptions): void {
  const t = ctx.currentTime + (opts.startOffset ?? 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = opts.type;
  osc.frequency.setValueAtTime(opts.startFreq, t);
  if (opts.endFreq !== undefined && opts.freqDuration !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(opts.endFreq, t + opts.freqDuration);
  }

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(opts.peakGain, t + opts.attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + opts.decay);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
  osc.start(t);
  osc.stop(t + opts.stopAfter);
}

export function isSoundEnabled(): boolean {
  return enabled;
}

export function toggleSound(): boolean {
  enabled = !enabled;
  setSoundEnabled(enabled);
  for (const listener of listeners) {
    listener(enabled);
  }
  if (enabled) {
    playMoveSound();
  }
  return enabled;
}

export function onSoundChange(listener: SoundListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Soft woody/ceramic tactile click for normal tile slides. */
export function playMoveSound(): void {
  withAudioContext((ctx) =>
    playTone(ctx, {
      type: 'triangle',
      startFreq: 320,
      endFreq: 140,
      freqDuration: 0.045,
      peakGain: 0.09,
      attack: 0.004,
      decay: 0.055,
      stopAfter: 0.06,
    }),
  );
}

/** Softer, lower tactile click for undo/redo. */
export function playUndoSound(): void {
  withAudioContext((ctx) =>
    playTone(ctx, {
      type: 'triangle',
      startFreq: 240,
      endFreq: 115,
      freqDuration: 0.045,
      peakGain: 0.07,
      attack: 0.004,
      decay: 0.055,
      stopAfter: 0.06,
    }),
  );
}

/** Subtle muted double-thud when a move is blocked by a lock or missing enabler. */
export function playBlockedSound(): void {
  withAudioContext((ctx) => {
    for (const startOffset of [0, 0.06]) {
      playTone(ctx, {
        type: 'sine',
        startFreq: 140,
        endFreq: 85,
        freqDuration: 0.04,
        peakGain: 0.08,
        startOffset,
        attack: 0.005,
        decay: 0.048,
        stopAfter: 0.055,
      });
    }
  });
}

/** Gentle ascending triad chime on puzzle solve. */
export function playWinSound(): void {
  withAudioContext((ctx) => {
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, i) => {
      playTone(ctx, {
        type: 'sine',
        startFreq: freq,
        peakGain: 0.08,
        startOffset: i * 0.075,
        attack: 0.012,
        decay: 0.32,
        stopAfter: 0.34,
      });
    });
  });
}
