import { Fragment } from "react";
import type { Callout } from "../lib/types";

/**
 * Pointing chips: the regions a reply explains, drawn on screen.
 *
 * Coordinates arrive normalised 0–1000 across the screenshot (see
 * `brain.rs`'s `extract_callouts`), so the same numbers land correctly at
 * any window size — and any future surface: the desktop overlay here, and
 * later the chat bubbles (phone included, same React) with no new maths.
 *
 * The box and label use the app's accent (`--izk-c`, Settings → App colours)
 * and the contrast ink that goes with it (`--izk-on-c`, set by `applyTheme`).
 * The label stays on screen: under the box near the top edge, and pulled in
 * from the right edge.
 *
 * Pure display: the layer never takes a click. Chips disappear when the
 * backend sends a fresh look (`izuki://callouts` with a new list) or an
 * empty one when the task ends.
 */
const ACCENT = "var(--izk-c, 91, 141, 255)";
const ON_ACCENT = "rgb(var(--izk-on-c, 8, 17, 31))";

const accent = (alpha: number) => `rgba(${ACCENT}, ${alpha})`;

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
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  border: `2px dashed ${accent(0.95)}`,
                  borderRadius: 10,
                  boxShadow: "0 0 0 1px rgba(0,0,0,0.35)",
                  background: accent(0.07),
                }}
              />
            </div>
            <span
              data-izk-callout="label"
              style={{
                position: "absolute",
                left: labelLeft,
                top: labelTop,
                padding: "3px 9px",
                fontSize: 12,
                fontWeight: 600,
                lineHeight: 1.25,
                color: ON_ACCENT,
                background: `rgb(${ACCENT})`,
                border: "1px solid rgba(0,0,0,0.25)",
                borderRadius: 8,
                whiteSpace: "nowrap",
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
      <div
        style={{
          position: "absolute",
          inset: 0,
          border: `2px dashed ${accent(0.95)}`,
          borderRadius: 10,
          background: accent(0.07),
        }}
      />
      <span
        style={{
          position: "absolute",
          left: 0,
          top: below ? h + 6 : -26,
          padding: "3px 9px",
          fontSize: 12,
          fontWeight: 600,
          lineHeight: 1.25,
          color: ON_ACCENT,
          background: `rgb(${ACCENT})`,
          borderRadius: 8,
          whiteSpace: "nowrap",
        }}
      >
        {callout.label}
      </span>
    </div>
  );
}
