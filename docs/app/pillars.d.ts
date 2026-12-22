export declare const PILLAR_COLORS: string[];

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
  colors?: string[];
  count?: number;
  barWidth?: number;
  live?: boolean;
  /** Lifts quiet system-audio peaks without changing the phone's mic curve. */
  gain?: number;
  muted?: boolean;
  thinking?: boolean;
  reduced?: boolean;
  /** Seconds; drives the small breathing ripple. */
  time?: number;
  /** Keeps the per-bar envelope between frames. */
  state?: { env?: Float32Array };
}

export declare function drawPillars(ctx: CanvasRenderingContext2D, options: PillarOptions): void;

export interface FlowOptions {
  width: number;
  height: number;
  /** Measured level at `age` (0 = newest, 1 = oldest in the window). */
  sample?: (age: number) => number;
  colors?: string[];
  live?: boolean;
  gain?: number;
  muted?: boolean;
  reduced?: boolean;
  /** Seconds; moves the beads along the strands. */
  time?: number;
}

export declare function drawFlow(ctx: CanvasRenderingContext2D, options: FlowOptions): void;
