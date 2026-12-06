/**
 * Eye Control's choice (EyeControl.tsx). A webcam's look lands a few percent
 * off, so when it settles near several controls, taking the nearest is a coin
 * toss. One clearly nearer than the rest (by more than the look can be off):
 * that one. Otherwise they fan out as numbered chips, spread well apart
 * around the look, so even a rough look picks one: look at a chip or say its
 * number. Nothing is pressed until then. Pure: tools/eye-pick-check.cjs.
 */

export interface Pt {
  x: number;
  y: number;
}

/** A control near the look (air.rs `Near`): its box, name, and the look's distance to it (screen widths). */
export interface Near {
  nx: number;
  ny: number;
  nw: number;
  nh: number;
  name: string;
  field: boolean;
  d: number;
}

export type Pick = { kind: "none" } | { kind: "one"; target: Near } | { kind: "choose"; targets: Near[] };

/** How far off a look may be (screen units): the accuracy check's measure, or a webcam's usual when unmeasured. */
export function lookError(accuracy: number | null | undefined): number {
  return typeof accuracy === "number" && Number.isFinite(accuracy) ? Math.min(0.08, Math.max(0.015, accuracy)) : 0.04;
}

/** How far a look reaches for controls: twice what it may be off, at most an eighth of the screen. */
export const reachFor = (error: number) => Math.min(0.12, error * 2);

export function pickTarget(found: Near[], error: number): Pick {
  const near = [...found].sort((a, b) => a.d - b.d);
  if (!near.length) return { kind: "none" };
  // Every control the look could as well have meant.
  const could = near.filter((t) => t.d - near[0].d <= error).slice(0, 4);
  return could.length === 1 ? { kind: "one", target: near[0] } : { kind: "choose", targets: could };
}

/** Chips this far from the look (screen widths): far enough apart for a rough look to tell them apart. */
export const FAN = 0.11;
/** A look within this of a chip's middle (screen widths) is on it. */
export const CHIP = 0.045;

/**
 * Where `n` chips go around the look: two side by side, three in a triangle,
 * four in a cross, kept on screen. `aspect`: the screen's width over its
 * height, so the spacing is even in pixels.
 */
export function fanOut(at: Pt, n: number, aspect: number): Pt[] {
  const angles: Record<number, number[]> = { 2: [180, 0], 3: [-90, 30, 150], 4: [-90, 0, 90, 180] };
  const edge = 0.05;
  const raw = (angles[n] ?? angles[4]).slice(0, n).map((deg) => {
    const r = (deg * Math.PI) / 180;
    return { x: at.x + FAN * Math.cos(r), y: at.y + FAN * aspect * Math.sin(r) };
  });
  // The whole fan moves inside the screen, so near a corner each chip keeps its own place.
  const shift = (v: number[]) => Math.max(0, edge - Math.min(...v)) - Math.max(0, Math.max(...v) - (1 - edge));
  const dx = shift(raw.map((p) => p.x));
  const dy = shift(raw.map((p) => p.y));
  return raw.map((p) => ({ x: p.x + dx, y: p.y + dy }));
}

/** The chip a look is on (its index), or -1. */
export function chipUnder(p: Pt, chips: Pt[], aspect: number): number {
  let best = -1;
  let bestD = CHIP;
  chips.forEach((c, i) => {
    const d = Math.hypot(p.x - c.x, (p.y - c.y) / aspect);
    if (d <= bestD) {
      best = i;
      bestD = d;
    }
  });
  return best;
}
