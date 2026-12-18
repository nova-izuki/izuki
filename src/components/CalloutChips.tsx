import { Fragment, type CSSProperties } from "react";
import type { Callout } from "../lib/types";

/**
 * Pointing chips: the regions a reply explains, drawn on screen.
 *
 * Coordinates arrive normalised 0–1000 across the screenshot (see
 * `brain.rs`'s `extract_callouts`), so the same numbers land correctly at
 * any window size — and any future surface: the desktop overlay here, and
 * later the chat bubbles (phone included, same React) with no new maths.
 *
 * One fixed look, whatever the app colour or the hour: a thin blue-to-violet
 * gradient edge with a soft glow, and a label in the same gradient with white
 * text. (Following the app colour turned them yellow every morning under
 * "Auto"; the owner asked for something classy that doesn't change.)
 * The label stays on screen: under the box near the top edge, and pulled in
 * from the right edge.
 *
 * Pure display: the layer never takes a click. Chips disappear when the
 * backend sends a fresh look (`izuki://callouts` with a new list) or an
 * empty one when the task ends.
 */
const EDGE = "linear-gradient(135deg, rgb(96, 165, 250), rgb(129, 140, 248) 50%, rgb(167, 139, 250))";
// Darker stops under the label so white text stays readable (about 5:1).
const LABEL = "linear-gradient(135deg, rgb(52, 92, 214), rgb(99, 72, 222))";
const GLOW: CSSProperties = {
  position: "absolute",
  inset: 0,
  borderRadius: 10,
  background: "rgba(129, 140, 248, 0.07)",
  boxShadow: "0 0 18px rgba(129, 140, 248, 0.35), 0 0 0 1px rgba(0, 0, 0, 0.3)",
};
const EDGE_LINE: CSSProperties = {
  position: "absolute",
  inset: 0,
  padding: 2,
  borderRadius: 10,
  background: EDGE,
  // Only the 2px edge shows: the gradient is masked out inside.
  WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
  WebkitMaskComposite: "xor",
  maskComposite: "exclude",
};
const CHIP: CSSProperties = {
  position: "absolute",
  padding: "3px 9px",
  fontSize: 12,
  fontWeight: 600,
  lineHeight: 1.25,
  color: "#fff",
  background: LABEL,
  border: "1px solid rgba(255, 255, 255, 0.18)",
  borderRadius: 8,
  boxShadow: "0 4px 14px rgba(20, 24, 60, 0.45)",
  whiteSpace: "nowrap",
};

export function CalloutLayer({ callouts }: { callouts: Callout[] }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-[60]" style={{ overflow: "hidden" }}>
      {callouts.map((c, i) => {
        const left = Math.round((c.x / 1000) * window.innerWidth);
        const top = Math.round((c.y / 1000) * window.innerHeight);
        const width = Math.max(24, Math.round((c.w / 1000) * window.innerWidth));
        const height = Math.max(18, Math.round((c.h / 1000) * window.innerHeight));
        const maxLabel = Math.max(96, Math.min(360, Math.round(window.innerWidth * 0.35)));
        const below = top < 34;
        const labelLeft = Math.min(
          Math.max(left, 6),
          Math.max(6, window.innerWidth - maxLabel - 6)
        );
        const labelTop = below ? Math.min(top + height + 6, window.innerHeight - 30) : top - 30;
        return (
          <Fragment key={`${i}-${c.label}`}>
            <div
              data-izk-callout="box"
              style={{ position: "absolute", left, top, width, height }}
            >
              <div style={GLOW} />
              <div style={EDGE_LINE} />
            </div>
            <span
              data-izk-callout="label"
              style={{
                ...CHIP,
                left: labelLeft,
                top: labelTop,
                textOverflow: "ellipsis",
                maxWidth: maxLabel,
                overflow: "hidden",
              }}
            >
              {c.label}
            </span>
          </Fragment>
        );
      })}
    </div>
  );
}

/** One chip, placed by the caller — the shape chat bubbles will reuse. */
export function CalloutChip({ callout, left, top, width, height }: {
  callout: Callout;
  left: number;
  top: number;
  width: number;
  height: number;
}) {
  const w = Math.max(24, Math.round(width));
  const h = Math.max(18, Math.round(height));
  const below = top < 34;
  return (
    <div style={{ position: "absolute", left, top, width: w, height: h, pointerEvents: "none" }}>
      <div style={GLOW} />
      <div style={EDGE_LINE} />
      <span style={{ ...CHIP, left: 0, top: below ? h + 6 : -26 }}>
        {callout.label}
      </span>
    </div>
  );
}
