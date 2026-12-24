import { BlockReason, MoveSoundType } from './engine/moves';
import { getSoundEnabled, setSoundEnabled } from './storage';

type SoundListener = (enabled: boolean) => void;

// Warm F major pentatonic across the marimba sweet spot (F4..A5):
// audible on phone speakers, consonant in any sequence, never piercing.
const MAJOR_PENTATONIC_HZ = [
  349.23, // F4
  392.0, // G4
  440.0, // A4
  523.25, // C5
  587.33, // D5
  698.46, // F5
  783.99, // G5
  880.0, // A5
];

const listeners = new Set<SoundListener>();
let enabled = getSoundEnabled();
let audioCtx: AudioContext | null = null;
let masterOut: AudioNode | null = null;

/** Smoothly walks up and down the pentatonic scale without harsh octave wrap jumps. */
function scaleHz(step: number): number {
  const n = MAJOR_PENTATONIC_HZ.length;
  const period = (n - 1) * 2;
  const idx = ((Math.floor(step) % period) + period) % period;
  const pos = idx < n ? idx : period - idx;
  return MAJOR_PENTATONIC_HZ[pos];
}

function getOrCreateContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
      if (typeof audioCtx.createDynamicsCompressor === 'function') {
        const comp = audioCtx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 18;
        comp.ratio.value = 4;
        comp.attack.value = 0.005;
        comp.release.value = 0.12;
        comp.connect(audioCtx.destination);
        masterOut = comp;
      } else {
        masterOut = audioCtx.destination;
      }
    } catch {
      return null;
    }
  }
  return audioCtx;
}

/** Pre-unlock AudioContext on first user gesture so the first swipe has zero lag. */
export function unlockAudio(): void {
  if (!enabled) return;
  const ctx = getOrCreateContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

function withAudioContext(play: (ctx: AudioContext, dest: AudioNode) => void): void {
  if (!enabled) return;
  const ctx = getOrCreateContext();
  if (!ctx || !masterOut) return;
  const dest = masterOut;
  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => {
        if (enabled && ctx.state === 'running') {
          play(ctx, dest);
        }
      })
      .catch(() => {});
    return;
  }
  play(ctx, dest);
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
  stopAfter?: number;
}

function playTone(ctx: AudioContext, dest: AudioNode, opts: ToneOptions): void {
  const t = ctx.currentTime + (opts.startOffset ?? 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = opts.type;
  osc.frequency.setValueAtTime(opts.startFreq, t);
  if (opts.endFreq !== undefined && opts.freqDuration !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(opts.endFreq, t + opts.freqDuration);
  }

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(opts.peakGain, t + opts.attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + opts.decay);

  osc.connect(gain);
  gain.connect(dest);
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
  osc.start(t);
  osc.stop(t + (opts.stopAfter ?? opts.decay + 0.02));
}

/** Core warm marimba voice: soft sine body + gentle octave triangle overtone. */
function playMarimbaNote(
  ctx: AudioContext,
  dest: AudioNode,
  hz: number,
  startOffset = 0,
  duration = 0.17,
  peakGain = 0.085,
  overtoneRatio = 2,
  overtoneGain = 0.022,
): void {
  playTone(ctx, dest, {
    type: 'sine',
    startFreq: hz,
    peakGain,
    startOffset,
    attack: 0.01,
    decay: duration,
  });
  if (overtoneGain > 0) {
    playTone(ctx, dest, {
      type: 'triangle',
      startFreq: hz * overtoneRatio,
      peakGain: overtoneGain,
      startOffset,
      attack: 0.008,
      decay: duration * 0.58,
    });
  }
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
    playMoveSound('basic', 2, 1);
  }
  return enabled;
}

export function onSoundChange(listener: SoundListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Musical pentatonic marimba/celesta feedback tailored to each move mechanic. */
export function playMoveSound(
  moveType: MoveSoundType = 'basic',
  moveIndex = 0,
  depth = 1,
): void {
  const hz = scaleHz(moveIndex);
  withAudioContext((ctx, dest) => {
    switch (moveType) {
      case 'wide': {
        playMarimbaNote(ctx, dest, hz, 0, 0.18, 0.08, 2, 0.02);
        if (depth >= 2) {
          // Warm lower octave adds physical weight for multi-lane / bonded moves.
          playTone(ctx, dest, {
            type: 'sine',
            startFreq: hz * 0.5,
            peakGain: 0.055,
            attack: 0.012,
            decay: 0.2,
          });
        }
        if (depth >= 3) {
          playTone(ctx, dest, {
            type: 'sine',
            startFreq: hz * 0.75,
            peakGain: 0.032,
            startOffset: 0.01,
            attack: 0.012,
            decay: 0.18,
          });
        }
        break;
      }
      case 'gear': {
        // Meshing counter-motion double-tap.
        playMarimbaNote(ctx, dest, hz, 0, 0.14, 0.075, 2, 0.02);
        playTone(ctx, dest, {
          type: 'triangle',
          startFreq: hz * 0.75,
          peakGain: 0.036,
          startOffset: 0.03,
          attack: 0.006,
          decay: 0.085,
        });
        break;
      }
      case 'carousel': {
        // Soft swirling 2-note grace flourish into the marimba note.
        playTone(ctx, dest, {
          type: 'sine',
          startFreq: hz * 0.89,
          peakGain: 0.048,
          attack: 0.008,
          decay: 0.07,
        });
        playMarimbaNote(ctx, dest, hz, 0.026, 0.18, 0.082, 2, 0.02);
        break;
      }
      case 'lightning': {
        // Bright crystalline celesta shimmer when a lightning bolt lane fires.
        playMarimbaNote(ctx, dest, hz, 0, 0.2, 0.076, 3, 0.026);
        playTone(ctx, dest, {
          type: 'sine',
          startFreq: hz * 4,
          peakGain: 0.014,
          startOffset: 0.018,
          attack: 0.006,
          decay: 0.12,
        });
        break;
      }
      case 'mirror': {
        // Palindromic glass chime: high harmonic reflection settling to warm fundamental.
        playTone(ctx, dest, {
          type: 'sine',
          startFreq: hz * 2,
          peakGain: 0.038,
          attack: 0.007,
          decay: 0.11,
        });
        playMarimbaNote(ctx, dest, hz, 0.032, 0.19, 0.08, 2, 0.018);
        break;
      }
      case 'pillar': {
        // Hollow tunnel whoosh: warm fundamental + gentle fifth echo as dice leap past an arch.
        playMarimbaNote(ctx, dest, hz, 0, 0.16, 0.078, 2, 0.016);
        playTone(ctx, dest, {
          type: 'sine',
          startFreq: hz * 1.5,
          peakGain: 0.03,
          startOffset: 0.024,
          attack: 0.008,
          decay: 0.125,
        });
        break;
      }
      case 'basic':
      default: {
        playMarimbaNote(ctx, dest, hz, 0, 0.17, 0.085, 2, 0.022);
        break;
      }
    }
  });
}

/** Soft, slightly darker descending step for undo. */
export function playUndoSound(moveIndex = 0): void {
  const hz = scaleHz(moveIndex);
  withAudioContext((ctx, dest) => {
    playTone(ctx, dest, {
      type: 'sine',
      startFreq: hz,
      endFreq: hz * 0.95,
      freqDuration: 0.085,
      peakGain: 0.058,
      attack: 0.008,
      decay: 0.115,
    });
  });
}

/** Gentle rising step for redo. */
export function playRedoSound(moveIndex = 0): void {
  const hz = scaleHz(moveIndex);
  withAudioContext((ctx, dest) => {
    playMarimbaNote(ctx, dest, hz, 0, 0.135, 0.068, 2, 0.015);
  });
}

/** Quick, whisper-soft downward sweep when resetting a board. */
export function playResetSound(): void {
  const notes = [698.46, 523.25, 349.23]; // F5 -> C5 -> F4
  withAudioContext((ctx, dest) => {
    notes.forEach((hz, i) => {
      playTone(ctx, dest, {
        type: 'sine',
        startFreq: hz,
        peakGain: 0.046,
        startOffset: i * 0.036,
        attack: 0.008,
        decay: 0.11,
      });
    });
  });
}

/** Distinct tactile blockage cues per validator reason. */
export function playBlockedSound(reason: BlockReason = 'unknown'): void {
  withAudioContext((ctx, dest) => {
    switch (reason) {
      case 'heavy': {
        // Deep, weighted bass thud (2+ heavy dice jammed).
        playTone(ctx, dest, {
          type: 'sine',
          startFreq: 112,
          endFreq: 56,
          freqDuration: 0.085,
          peakGain: 0.11,
          attack: 0.006,
          decay: 0.115,
        });
        playTone(ctx, dest, {
          type: 'triangle',
          startFreq: 84,
          endFreq: 52,
          freqDuration: 0.055,
          peakGain: 0.045,
          attack: 0.005,
          decay: 0.075,
        });
        break;
      }
      case 'static': {
        // Crisp wooden deadbolt double-knock.
        for (const startOffset of [0, 0.052]) {
          playTone(ctx, dest, {
            type: 'triangle',
            startFreq: 195,
            endFreq: 125,
            freqDuration: 0.036,
            peakGain: 0.068,
            startOffset,
            attack: 0.004,
            decay: 0.048,
          });
        }
        break;
      }
      case 'dynamic': {
        // Tight single damped bounce against the board edge.
        playTone(ctx, dest, {
          type: 'triangle',
          startFreq: 178,
          endFreq: 102,
          freqDuration: 0.055,
          peakGain: 0.082,
          attack: 0.004,
          decay: 0.075,
        });
        break;
      }
      case 'arrows': {
        // Brief crisp axis-mismatch double-tick.
        for (const startOffset of [0, 0.036]) {
          playTone(ctx, dest, {
            type: 'triangle',
            startFreq: 295,
            endFreq: 215,
            freqDuration: 0.025,
            peakGain: 0.055,
            startOffset,
            attack: 0.003,
            decay: 0.034,
          });
        }
        break;
      }
      case 'enabler': {
        // Soft hollow descending two-note sigh ("needs a key").
        playTone(ctx, dest, {
          type: 'sine',
          startFreq: 246.94, // B3
          peakGain: 0.06,
          attack: 0.008,
          decay: 0.08,
        });
        playTone(ctx, dest, {
          type: 'sine',
          startFreq: 220.0, // A3
          peakGain: 0.06,
          startOffset: 0.056,
          attack: 0.008,
          decay: 0.1,
        });
        break;
      }
      case 'pillar': {
        // Solid stone tap on an immovable all-pillar lane.
        playTone(ctx, dest, {
          type: 'triangle',
          startFreq: 160,
          endFreq: 95,
          freqDuration: 0.045,
          peakGain: 0.075,
          attack: 0.004,
          decay: 0.06,
        });
        break;
      }
      case 'unknown':
      default: {
        for (const startOffset of [0, 0.055]) {
          playTone(ctx, dest, {
            type: 'sine',
            startFreq: 150,
            endFreq: 90,
            freqDuration: 0.04,
            peakGain: 0.075,
            startOffset,
            attack: 0.005,
            decay: 0.05,
          });
        }
        break;
      }
    }
  });
}

/** Warm F-major marimba arpeggio on solve, with a sparkling bloom on 4-star perfects. */
export function playWinSound(isPerfect = false): void {
  withAudioContext((ctx, dest) => {
    const notes = isPerfect
      ? [349.23, 440.0, 523.25, 698.46, 880.0] // F4, A4, C5, F5, A5
      : [349.23, 440.0, 523.25, 698.46]; // F4, A4, C5, F5
    const spacing = isPerfect ? 0.062 : 0.072;
    const duration = isPerfect ? 0.44 : 0.36;
    const peak = isPerfect ? 0.095 : 0.085;

    notes.forEach((hz, i) => {
      playMarimbaNote(ctx, dest, hz, i * spacing, duration, peak, 2, isPerfect ? 0.022 : 0.018);
    });

    if (isPerfect) {
      // Gentle top celesta shimmer (C6) landing with the final note.
      const finaleOffset = (notes.length - 1) * spacing;
      playTone(ctx, dest, {
        type: 'sine',
        startFreq: 1046.5, // C6
        peakGain: 0.032,
        startOffset: finaleOffset,
        attack: 0.014,
        decay: 0.52,
      });
    }
  });
}
