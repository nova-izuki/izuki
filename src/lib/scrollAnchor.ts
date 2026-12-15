/**
 * Scroll anchoring helpers for the Chat tab.
 *
 * ChatTab does not own a scroll box: its card grows inside the config
 * window's `main.izk-content` (classic layout) or `main.nova-content` (stage
 * layout). The old `bottom.scrollIntoView({ behavior: "smooth" })` ran on
 * every streaming token, so a reader who scrolled up during a reply was
 * snapped back to the bottom on the next word. These small pure helpers keep
 * the follow/anchored decision explicit and easy to test without React.
 */

/** Distance from the bottom that still counts as "following the chat". */
export const FOLLOW_SLACK_PX = 48;

export interface ScrollMetrics {
  scrollHeight: number;
  scrollTop: number;
  clientHeight: number;
}

/** Pixels between the viewport bottom and the scroll container's bottom. */
export function distanceFromBottom(metrics: ScrollMetrics): number {
  return Math.max(0, metrics.scrollHeight - metrics.scrollTop - metrics.clientHeight);
}

/** True when the reader is close enough to the bottom to auto-follow new text. */
export function isAtBottom(metrics: ScrollMetrics, slack = FOLLOW_SLACK_PX): boolean {
  return distanceFromBottom(metrics) <= Math.max(0, slack);
}

/**
 * What an update to the chat should do with the scroll position:
 * - "follow": the reader is already at the bottom, so keep the latest text in view
 * - "hold": the reader scrolled away, so keep their reading position and show a jump control
 */
export function followActionFor(following: boolean): "follow" | "hold" {
  return following ? "follow" : "hold";
}

/**
 * Nearest ancestor that scrolls vertically (not the document/window), matching
 * where ChatTab actually overflows in both layouts.
 */
export function findScrollParent(el: HTMLElement | null): HTMLElement | null {
  if (!el || typeof window === "undefined") return null;
  for (let parent = el.parentElement; parent; parent = parent.parentElement) {
    const overflowY = window.getComputedStyle(parent).overflowY;
    if (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") return parent;
  }
  return null;
}
