export type CoreQuality = "immersive" | "balanced" | "lightweight";
export type CoreState = "idle" | "listening" | "thinking" | "working" | "waiting" | "error";

export const PALETTE: { obsidian: string; glass: string; mint: string; aurora: string; pearl: string };
export const QUALITY: Record<CoreQuality, { count: number; dpr: number; size: number }>;

export interface NovaCore {
  setTheme(theme: "light" | "dark"): void;
  resize(): void;
  setAwake(on: boolean): void;
  setState(next: CoreState): void;
  readonly state: CoreState;
  setLevel(v: number): void;
  reconstruct(): void;
  frameMs(): number;
  advance(sec: number): void;
  bench(n?: number): number;
  dispose(): void;
}

/** Throws when WebGL isn't available. */
export function createCore(
  canvas: HTMLCanvasElement,
  opts?: { quality?: CoreQuality; reducedMotion?: boolean; scale?: number }
): NovaCore;
