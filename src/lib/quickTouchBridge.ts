/** A tiny in-memory hand-off from Quick Touch to the draw overlay, which
 *  live in the same overlay webview. It carries no persistence: an abandoned
 *  mark request expires instead of pre-filling a later ordinary draw. */
export interface QuickTouchMark {
  text: string;
  at: number;
}

let pending: QuickTouchMark | null = null;

export function handOffMark(text: string) {
  const clean = text.trim();
  pending = clean ? { text: clean, at: Date.now() } : null;
}

export function takeMark(): QuickTouchMark | null {
  const held = pending;
  pending = null;
  if (!held || Date.now() - held.at > 120_000) return null;
  return held;
}