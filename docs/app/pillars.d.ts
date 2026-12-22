export interface PillarBands {
  low: number;
  mid: number;
  high: number;
}

export interface PillarOptions {
  width: number;
  height: number;
  /** Measured level at `age` (0 = newest, 1 = oldest in the window). */
  sample?: (age: number) => number;
  bands?: PillarBands | null;
  /** The one bar colour (default: the canvas's text colour). */
  ink?: string;
  count?: number;
  barWidth?: number;
  live?: boolean;
  /** Lifts quiet system-audio peaks without changing the phone's mic curve. */
  gain?: number;
  muted?: boolean;
  thinking?: boolean;
  reduced?: boolean;
  /** Seconds; drives the thinking swell and the ink refresh. */
  time?: number;
  /** Keeps the per-bar envelope between frames. */
  state?: { env?: Float32Array; ink?: string; inkAt?: number };
}

export declare function drawPillars(ctx: CanvasRenderingContext2D, options: PillarOptions): void;

export interface VoiceOptions {
  width: number;
  height: number;
  /** Measured level; only `sample(0)` (the newest) is read. */
  sample?: (age: number) => number;
  /** The one bar colour (default a soft white). */
  ink?: string;
  /** Pixels from one bar to the next. */
  pitch?: number;
  live?: boolean;
  gain?: number;
  muted?: boolean;
  reduced?: boolean;
  /** Seconds; the row flows one bar per 70 ms while there is sound. */
  time?: number;
}

export declare function drawVoice(ctx: CanvasRenderingContext2D, options: VoiceOptions): void;
export declare function resetVoice(ctx: CanvasRenderingContext2D): void;
