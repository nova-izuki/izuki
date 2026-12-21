import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { TabId } from "../lib/store";
import { dragRailOnMouse, scrollRailOnWheel } from "../lib/horizontalRail";

/** A place in the dock and the tabs it holds. */
export type TabPlace = {
  id: string;
  label: string;
  icon: ReactNode;
  tabs: Array<{ value: TabId; label: string; icon: ReactNode }>;
};

/**
 * The sub-tab deck: one glass rail with a gradient pill that slides under the
 * picked tab. Arrow keys move between tabs; on a narrow window the rail shows
 * edge arrows, scrolls the picked tab into view by itself, takes the mouse
 * wheel sideways and can be pulled with the mouse.
 */
export function TabDeck({
  tab,
  here,
  onPick,
  unread,
}: {
  tab: TabId;
  here: TabPlace;
  onPick: (t: TabId) => void;
  /** New messages waiting on a tab (the Team room). */
  unread?: Partial<Record<TabId, number>>;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const sync = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const left = rail.scrollLeft > 2;
    const right = rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 2;
    setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    let frame = 0;
    const activeTab = () => rail.querySelector<HTMLButtonElement>('button[role="tab"][aria-selected="true"]');
    // Measure only: the pill follows the picked tab, and the edge arrows show
    // when there is more to see. This never moves the rail, so a wheel, drag
    // or arrow press is not undone when an edge arrow changes the rail width.
    const measure = () => {
      frame = 0;
      sync();
      const active = activeTab();
      if (!active) return;
      const rr = rail.getBoundingClientRect();
      const ar = active.getBoundingClientRect();
      const x = ar.left - rr.left - rail.clientLeft + rail.scrollLeft;
      setThumb((prev) =>
        prev && Math.abs(prev.x - x) < 0.5 && Math.abs(prev.w - ar.width) < 0.5
          ? prev
          : { x, w: ar.width },
      );
    };
    // When the picked tab changes (or the window is resized), keep it inside
    // the rail.
    const reveal = () => {
      measure();
      const active = activeTab();
      if (!active) return;
      const rr = rail.getBoundingClientRect();
      const ar = active.getBoundingClientRect();
      const x = ar.left - rr.left - rail.clientLeft + rail.scrollLeft;
      const pad = 10;
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (x < rail.scrollLeft + pad) {
        rail.scrollTo({ left: Math.max(0, x - pad), behavior: smooth ? "smooth" : "auto" });
      } else if (x + ar.width > rail.scrollLeft + rail.clientWidth - pad) {
        rail.scrollTo({ left: x + ar.width - rail.clientWidth + pad, behavior: smooth ? "smooth" : "auto" });
      }
    };
    reveal();
    const ro = new ResizeObserver(() => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    });
    ro.observe(rail);
    rail.querySelectorAll("button").forEach((b) => ro.observe(b));
    window.addEventListener("resize", reveal);
    void document.fonts?.ready.then(() => {
      if (railRef.current === rail) measure();
    }).catch(() => undefined);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", reveal);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [tab, here, sync]);

  // The mouse wheel moves the deck sideways while it can; at the ends the page
  // keeps scrolling. Pulling the rail with the mouse also moves it sideways.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const onWheel = (e: WheelEvent) => scrollRailOnWheel(rail, e);
    rail.addEventListener("wheel", onWheel, { passive: false });
    const stopDrag = dragRailOnMouse(rail);
    return () => {
      rail.removeEventListener("wheel", onWheel);
      stopDrag();
    };
  }, []);

  // The edge arrows move the rail by most of a screen, like the section rail's.
  const nudge = (dir: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollBy({ left: dir * Math.max(132, rail.clientWidth * 0.62), behavior: smooth ? "smooth" : "auto" });
    // An arrow that is about to disappear hands focus to the picked tab.
    if (document.activeElement instanceof HTMLElement && document.activeElement.classList.contains("nova-tabdeck-arrow")) {
      rail.querySelector<HTMLButtonElement>('button[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true });
    }
  };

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
      <span className="nova-tabdeck-seal" title={here.label} aria-hidden="true">
        {here.icon}
      </span>
      {edges.left && (
        <button
          type="button"
          className="nova-tabdeck-arrow is-left"
          aria-label="Scroll tabs left"
          onClick={() => nudge(-1)}
        >
          <ChevronLeft size={15} strokeWidth={2.4} />
        </button>
      )}
      <div
        ref={railRef}
        className="nova-subnav"
        role="tablist"
        aria-label={here.label}
        aria-keyshortcuts="Alt+, Alt+."
        onKeyDown={onKeyDown}
        onScroll={sync}
      >
        <span
          className="nova-subthumb"
          aria-hidden="true"
          style={thumb ? { width: `${thumb.w}px`, transform: `translate3d(${thumb.x}px,0,0)`, opacity: 1 } : undefined}
        >
          <i key={tab} />
        </span>
        {here.tabs.map((t) => {
          const on = t.value === tab;
          const n = unread?.[t.value] ?? 0;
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
              {n > 0 && <span className="nova-unread" aria-label={`, ${n} new`}>{n > 9 ? "9+" : n}</span>}
            </button>
          );
        })}
      </div>
      {edges.right && (
        <button
          type="button"
          className="nova-tabdeck-arrow is-right"
          aria-label="Scroll tabs right"
          onClick={() => nudge(1)}
        >
          <ChevronRight size={15} strokeWidth={2.4} />
        </button>
      )}
    </div>
  );
}
