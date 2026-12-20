/**
 * One small model for every voice visual: clamp, compress, attack/release and
 * a short history of real levels. It has no React and no I/O, so the exact
 * motion the eye sees can be tested without a browser or a sound card.
 *
 * Sources stay separate at the call site:
 *   - EV.voiceLevel       microphone or Izuki's own voice
 *   - EV.islandAudioLevel the PC's output mix, never the microphone
 */

export type AudioVisualState = "idle" | "listening" | "thinking" | "speaking" | "paused";

export const clamp01 = (value: number): number =>
  Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;

/** Peak meters are linear and mostly live near zero; lift quiet sound without inventing it. */
export const peakToLevel = (peak: number): number => Math.pow(clamp01(peak), 0.55);

/**
 * Rise quickly, fall gently. `dtMs` is the frame time, so a slow phone does
 * not move farther per frame than a fast one. Silence reaches stillness, but
 * not with a visible snap.
 */
export function smoothLevel(previous: number, next: number, dtMs: number, attackMs = 90, releaseMs = 300): number {
  const from = clamp01(previous);
  const to = clamp01(next);
  const time = Math.max(0, Number.isFinite(dtMs) ? dtMs : 0);
  const duration = Math.max(1, to >= from ? attackMs : releaseMs);
  return clamp01(from + (to - from) * Math.min(1, time / duration));
}

/** The level a state is allowed to show. Thinking is deliberately quiet; it is not sound. */
export function levelForState(state: AudioVisualState, measured: number): number {
  const level = clamp01(measured);
  if (state === "idle" || state === "paused") return 0;
  if (state === "thinking") return 0.06 + level * 0.12;
  return level;
}

/**
 * The newest `size` levels, oldest first. The waveform reads across this, so
 * bars follow the last few moments of the actual sound instead of a timer or
 * a random number. A full ring is allocated once and reused.
 */
export class LevelHistory {
  private readonly values: number[];
  private next = 0;

  constructor(readonly size = 48) {
    this.values = Array.from({ length: Math.max(2, size) }, () => 0);
  }

  push(level: number): void {
    this.values[this.next] = clamp01(level);
    this.next = (this.next + 1) % this.values.length;
  }

  /** `at` 0 is the oldest retained level, 1 is the newest. */
  sample(at: number): number {
    const p = clamp01(at);
    const index = Math.min(this.values.length - 1, Math.round(p * (this.values.length - 1)));
    return this.values[(this.next + index) % this.values.length] ?? 0;
  }

  peak(): number {
    let peak = 0;
    for (const value of this.values) peak = Math.max(peak, value);
    return peak;
  }

  clear(): void {
    this.values.fill(0);
    this.next = 0;
  }
}

/** A 30 fps frame is 33 ms; keeping the maths here avoids magic numbers in components. */
export const FRAME_MS = 33;

/**
 * The waves use a slow travelling phase only while there is measured sound;
 * this keeps silence still while letting real peaks move through the shape.
 */
export function wavePhaseSpeed(level: number, playing: boolean): number {
  if (!playing) return 0;
  return 0.02 + clamp01(level) * 0.26;
}

/**
 * The newest microphone level measured in this window, written by
 * `useDictation` and read by the chat's voice orb and waveform on every
 * animation frame. It stays apart from `EV.voiceLevel` so same-window visuals
 * need no event hop per chunk.
 */
let micReading = { level: 0, at: -Infinity };

export function setMicLevel(level: number, now = performance.now()): void {
  micReading = { level: clamp01(level), at: now };
}

/** The latest reading and whether it is recent enough to call live. */
export function readMicLevel(now = performance.now()): { level: number; live: boolean } {
  return { level: micReading.level, live: now - micReading.at < 320 };
}