import { hasObserved, type ObservedContext } from "./observedContext";

/** A tiny in-memory hand-off from Quick Touch to the draw overlay, which
 *  live in the same overlay webview. It carries no persistence: an abandoned
 *  mark request expires instead of pre-filling a later ordinary draw.
 *
 *  The person's words and what was observed stay separate here too: the draw
 *  prompt shows only their instruction, and the context is attached at commit
 *  through the shared envelope. Markers never appear in the text box. */
export interface QuickTouchMark {
  text: string;
  context?: ObservedContext;
  at: number;
}

let pending: QuickTouchMark | null = null;

export function handOffMark(text: string, context?: ObservedContext | null) {
  const clean = text.trim();
  const keep = hasObserved(context) ? (context ?? undefined) : undefined;
  pending = clean || keep ? { text: clean, context: keep, at: Date.now() } : null;
}

export function takeMark(): QuickTouchMark | null {
  const held = pending;
  pending = null;
  if (!held || Date.now() - held.at > 120_000) return null;
  return held;
}