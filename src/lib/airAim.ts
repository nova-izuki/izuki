/**
 * Fine aim for Air control (AirControl.tsx). Near a small target (a browser
 * tab, a tiny button) everyone's hand slows almost to a stop: then the ring
 * moves only a share of the hand's movement (`gain`), so a shaky hand shakes
 * it that much less and a small nudge lands on the spot, with no need to hold
 * the hand rigid. A quick move ends it, and the ring glides back to where the
 * hand points over a few looks instead of jumping. Kept pure so it's tested
 * without a camera (tools/air-aim-check.cjs).
 */

export interface Pt {
  x: number;
  y: number;
}

/** Slower than this (screens a second) for `FINE_AFTER_MS`: fine aim. */
export const SLOW = 0.5;
/** Faster than this: back to pointing. */
export const FAST = 1.5;
export const FINE_AFTER_MS = 150;
/** The ring this far from where the hand points (a long, slow move): back to pointing. */
export const FAR = 0.12;

export interface AimState {
  /** Where the hand pointed last look. */
  hand: Pt | null;
  at: number;
  /** When the hand last became slow (0: it isn't). */
  slowSince: number;
  fine: boolean;
  /** Fine aim just ended: the ring is on its way back to the hand. */
  gliding: boolean;
}

export function newAim(): AimState {
  return { hand: null, at: 0, slowSince: 0, fine: false, gliding: false };
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Where the ring goes this look. `hand`: where the hand points (filtered,
 * 0..1 of the screen); `ring`: where it is now; `gain`: the mode's fine share
 * (1 turns fine aim off).
 */
export function aimStep(s: AimState, hand: Pt, ring: Pt, now: number, gain: number): Pt {
  const prev = s.hand;
  const dt = (now - s.at) / 1000;
  s.hand = hand;
  s.at = now;
  // The first look, or the hand was gone a while: straight to where it points.
  // Fast mode (gain 1) never fine-aims: anything left from Balanced ends here.
  if (!prev || dt <= 0 || dt > 0.25 || gain >= 1) {
    s.fine = false;
    s.gliding = false;
    s.slowSince = 0;
    return hand;
  }
  const speed = Math.hypot(hand.x - prev.x, hand.y - prev.y) / dt;
  if (speed >= SLOW) s.slowSince = 0;
  else if (!s.slowSince) s.slowSince = now;
  const off = Math.hypot(hand.x - ring.x, hand.y - ring.y);
  // At an edge the hand can't move further, so fine aim could never get there: glide to it.
  const edge = hand.x <= 0 || hand.x >= 1 || hand.y <= 0 || hand.y >= 1;
  if (s.fine && (speed > FAST || off > FAR || edge)) {
    s.fine = false;
    s.gliding = true;
  } else if (!s.fine && !s.gliding && gain < 1 && s.slowSince && now - s.slowSince >= FINE_AFTER_MS) {
    s.fine = true;
    s.gliding = false;
  }
  if (s.fine) return { x: clamp(ring.x + (hand.x - prev.x) * gain), y: clamp(ring.y + (hand.y - prev.y) * gain) };
  if (s.gliding && off > 0.01) return { x: ring.x + (hand.x - ring.x) * 0.45, y: ring.y + (hand.y - ring.y) * 0.45 };
  if (s.gliding) {
    // Caught up: fine aim again only after another moment of slow.
    s.gliding = false;
    if (s.slowSince) s.slowSince = now;
  }
  return hand;
}

/** A look where the ring holds still (a pinch settling): the hand is still followed, so nothing jumps after. */
export function aimHold(s: AimState, hand: Pt, now: number) {
  s.hand = hand;
  s.at = now;
}
