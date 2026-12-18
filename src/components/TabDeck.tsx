import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { TabId } from "../lib/store";
import { scrollRailOnWheel } from "../lib/horizontalRail";

/** A place in the dock and the tabs it holds. */
export type TabPlace = {
  id: string;
  label: string;
  icon: ReactNode;
  tabs: Array<{ value: TabId; label: string; icon: ReactNode }>;
};

/**
 * The sub-tab deck: one glass rail with a gradient pill that slides under the
 * picked tab. Arrow keys move between tabs; on a narrow window the rail
 * scrolls the picked tab into view by itself.
 */
export function TabDeck({
  tab,
  here,
  onPick,
}: {
  tab: TabId;
  here: TabPlace;
  onPick: (t: TabId) => void;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    let frame = 0;
    const place = () => {
      frame = 0;
      const active = rail.querySelector<HTMLButtonElement>('button[role="tab"][aria-selected="true"]');
      if (!active) return;
      const rr = rail.getBoundingClientRect();
      const ar = active.getBoundingClientRect();
      const x = ar.left - rr.left - rail.clientLeft + rail.scrollLeft;
      setThumb((prev) =>
        prev && Math.abs(prev.x - x) < 0.5 && Math.abs(prev.w - ar.width) < 0.5
          ? prev
          : { x, w: ar.width },
      );
      // Keep the picked tab inside the rail when the tabs are wider than it.
      const pad = 10;
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (x < rail.scrollLeft + pad) {
        rail.scrollTo({ left: Math.max(0, x - pad), behavior: smooth ? "smooth" : "auto" });
      } else if (x + ar.width > rail.scrollLeft + rail.clientWidth - pad) {
        rail.scrollTo({ left: x + ar.width - rail.clientWidth + pad, behavior: smooth ? "smooth" : "auto" });
      }
    };
    place();
    const ro = new ResizeObserver(() => {
      if (frame) return;
      frame = requestAnimationFrame(place);
    });
    ro.observe(rail);
    rail.querySelectorAll("button").forEach((b) => ro.observe(b));
    void document.fonts?.ready.then(() => {
      if (railRef.current === rail) place();
    }).catch(() => undefined);
    return () => {
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [tab, here]);

  // The mouse wheel moves the deck sideways while it can; at the ends the page
  // keeps scrolling.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const onWheel = (e: WheelEvent) => scrollRailOnWheel(rail, e);
    rail.addEventListener("wheel", onWheel, { passive: false });
    return () => rail.removeEventListener("wheel", onWheel);
  }, []);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    const count = here.tabs.length;
    const at = here.tabs.findIndex((t) => t.value === tab);
    if (at < 0) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? count - 1
          : (at + (event.key === "ArrowRight" ? 1 : -1) + count) % count;
    const target = here.tabs[next];
    if (!target) return;
    onPick(target.value);
    railRef.current?.querySelector<HTMLButtonElement>(`button[data-tab="${target.value}"]`)?.focus();
  };

  return (
    <div className="nova-tabdeck izk-no-drag" data-place={here.id}>
      <span className="nova-tabdeck-seal" aria-hidden="true">
        {here.icon}
      </span>
      <div
        ref={railRef}
        className="nova-subnav"
        role="tablist"
        aria-label={here.label}
        onKeyDown={onKeyDown}
      >
        <span
          className="nova-subthumb"
          aria-hidden="true"
          style={thumb ? { width: `${thumb.w}px`, transform: `translate3d(${thumb.x}px,0,0)`, opacity: 1 } : undefined}
        />
        {here.tabs.map((t) => {
          const on = t.value === tab;
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              data-tab={t.value}
              aria-selected={on}
              tabIndex={on ? 0 : -1}
              onClick={() => onPick(t.value)}
            >
              <span className="nova-tab-ico" aria-hidden="true">
                {t.icon}
              </span>
              <span className="nova-tab-text">{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
