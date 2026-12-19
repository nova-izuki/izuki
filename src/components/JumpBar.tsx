import { requestStyleSection } from "../lib/styleNav";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useIzuki, type TabId } from "../lib/store";
import { revealSection } from "../lib/sections";
import { dragRailOnMouse, scrollRailOnWheel } from "../lib/horizontalRail";

/** Scroll a section to just below the sticky jump bar. */
export function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  revealSection(el);
  const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  let box = el.parentElement;
  while (box && !(box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
  if (!box) return el.scrollIntoView({ behavior, block: "start" });
  // Leave room for the bar's real height, so a jump always lands below it.
  const bar = box.querySelector(".izk-jumpbar");
  const extra = bar ? Math.max(0, bar.getBoundingClientRect().height - 40) : 0;
  const margin = (parseFloat(getComputedStyle(el).scrollMarginTop) || 52) + extra;
  const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - margin;
  box.scrollTo({ top: Math.max(0, top), behavior });
}

/**
 * The quick-jump bar at the top of a long tab: every part of it one press
 * away in one slim row that follows you down the page. Each tab passes its
 * own sections.
 */
export function JumpBar({ jumps, topId }: { jumps: { label: string; id: string; tab?: TabId }[]; topId: string }) {
  const setTab = useIzuki((s) => s.setTab);
  const topRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const jumpsRef = useRef(jumps);
  jumpsRef.current = jumps;
  /** Scrolled past the top: the bar is following you down the page. */
  const [stuck, setStuck] = useState(false);
  /** The part of the page you are looking at now. */
  const [activeId, setActiveId] = useState("");
  /** More chips than fit: show the edge arrows. */
  const [edges, setEdges] = useState({ left: false, right: false });
  /** The gradient pill under the active chip. */
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);
  const jumpKey = jumps.map((j) => `${j.id}:${j.label}`).join("|");

  useEffect(() => {
    const top = topRef.current;
    if (!top) return;
    const root = top.closest("main");
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting), { root, threshold: 0 });
    io.observe(top);
    return () => io.disconnect();
  }, []);

  const sync = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const left = rail.scrollLeft > 2;
    const right = rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 2;
    setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  const placeThumb = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const active = rail.querySelector<HTMLElement>('[data-jump][aria-current="location"]');
    if (!active) {
      setThumb(null);
      return;
    }
    const rr = rail.getBoundingClientRect();
    const ar = active.getBoundingClientRect();
    const x = ar.left - rr.left + rail.scrollLeft;
    setThumb((prev) =>
      prev && Math.abs(prev.x - x) < 0.5 && Math.abs(prev.w - ar.width) < 0.5 ? prev : { x, w: ar.width },
    );
  }, []);

  useLayoutEffect(() => {
    sync();
    const rail = railRef.current;
    if (!rail) return;
    const ro = new ResizeObserver(sync);
    ro.observe(rail);
    rail.querySelectorAll("[data-jump]").forEach((b) => ro.observe(b));
    window.addEventListener("resize", sync);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, [jumpKey, sync]);

  // The gradient pill slides under the active chip, like the tab deck's pill.
  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    let frame = 0;
    const place = () => {
      frame = 0;
      placeThumb();
    };
    place();
    const ro = new ResizeObserver(() => {
      if (frame) return;
      frame = requestAnimationFrame(place);
    });
    ro.observe(rail);
    rail.querySelectorAll("[data-jump]").forEach((b) => ro.observe(b));
    void document.fonts?.ready.then(() => {
      if (railRef.current === rail) placeThumb();
    }).catch(() => undefined);
    return () => {
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [activeId, jumpKey, placeThumb]);

  // The mouse wheel moves the rail sideways while it can; at the ends the
  // event falls through so the page keeps scrolling. Pulling the rail with
  // the mouse also moves it sideways.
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

  // Highlight the part of the page that is in view (just below the bar).
  useEffect(() => {
    const top = topRef.current;
    const root = top?.closest("main");
    if (!top || !root) return;
    let frame = 0;
    const pick = () => {
      frame = 0;
      const base = root.getBoundingClientRect();
      const bar = navRef.current;
      const line = (bar ? bar.getBoundingClientRect().bottom : base.top + 44) + 36;
      // Only a page with room to scroll counts as "at the bottom": a page that
      // overflows by a few pixels keeps the first section marked, not the last.
      const room = root.scrollHeight - root.clientHeight;
      const atBottom = room > 24 && root.scrollTop >= room - 2;
      let here = "";
      let next = "";
      for (const j of jumpsRef.current) {
        const el = document.getElementById(j.id);
        if (!el || !root.contains(el) || !el.getClientRects().length) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        if (atBottom) here = j.id;
        else if (r.top <= line) here = j.id;
        else if (!next) next = j.id;
      }
      setActiveId(atBottom ? here : here || next);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(pick);
    };
    pick();
    root.addEventListener("scroll", onScroll, { passive: true });
    // A section can be empty at first and fill in a moment later (a list that
    // loads); watch the page and the jump targets so the mark follows along.
    const ro = new ResizeObserver(onScroll);
    ro.observe(root);
    for (const child of Array.from(root.children)) ro.observe(child);
    for (const j of jumpsRef.current) {
      const el = document.getElementById(j.id);
      if (el && root.contains(el)) ro.observe(el);
    }
    return () => {
      root.removeEventListener("scroll", onScroll);
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [jumpKey]);

  // Keep the active chip inside the rail without moving the page. The edge
  // arrows can change the rail width while they appear, so check again once
  // they and the smooth scroll have settled; a hand-scrolled rail changes no
  // active chip, so it is never pulled back.
  const keepActiveInView = useCallback(() => {
    const rail = railRef.current;
    if (!rail || !activeId) return;
    const chip = rail.querySelector<HTMLElement>(`[data-jump="${activeId}"]`);
    if (!chip) return;
    const rr = rail.getBoundingClientRect();
    const cr = chip.getBoundingClientRect();
    const pad = 8;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (cr.left < rr.left + pad) {
      rail.scrollTo({ left: Math.max(0, rail.scrollLeft - (rr.left + pad - cr.left)), behavior: smooth ? "smooth" : "auto" });
    } else if (cr.right > rr.right - pad) {
      rail.scrollTo({ left: rail.scrollLeft + (cr.right - (rr.right - pad)), behavior: smooth ? "smooth" : "auto" });
    }
  }, [activeId]);
  useEffect(() => {
    keepActiveInView();
    const later = window.setTimeout(keepActiveInView, 480);
    return () => window.clearTimeout(later);
  }, [keepActiveInView]);

  const nudge = (dir: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollBy({ left: dir * Math.max(180, rail.clientWidth * 0.7), behavior: smooth ? "smooth" : "auto" });
    // An arrow that is about to disappear hands focus to the active chip.
    if (document.activeElement instanceof HTMLElement && document.activeElement.classList.contains("izk-jump-arrow")) {
      rail.querySelector<HTMLElement>('[data-jump][aria-current="location"]')?.focus({ preventScroll: true });
    }
  };

  // Left and right move focus along the chips; Enter or Space jumps.
  const onRailKeys = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const rail = railRef.current;
    if (!rail) return;
    const chips = Array.from(rail.querySelectorAll<HTMLButtonElement>("[data-jump]"));
    const at = chips.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? chips.length - 1
          : (at + (event.key === "ArrowRight" ? 1 : -1) + chips.length) % chips.length;
    chips[next]?.focus();
  };

  // A jump into another tab: open it, then scroll once it's drawn.
  const go = (j: { id: string; tab?: TabId }) => {
    setActiveId(j.id);
    if (!j.tab) return jumpTo(j.id);
    setTab(j.tab);
    requestStyleSection(j.id);
    let tries = 0;
    const look = () => { if (document.getElementById(j.id)) jumpTo(j.id); else if (tries++ < 20) setTimeout(look, 60); };
    setTimeout(look, 60);
  };
  return (
    <>
      <div ref={topRef} id={topId} className="h-0" aria-hidden />
      {/* One glass row that follows you down the page. When a tab has more
          parts than fit, the edge arrows or the mouse wheel move the rail. */}
      <nav
        ref={navRef}
        aria-label="Jump to"
        data-stuck={stuck ? "true" : undefined}
        className="izk-no-drag izk-jumpbar"
      >
        <div
          ref={railRef}
          className="izk-jumpbar-rail"
          onScroll={sync}
          onKeyDown={onRailKeys}
        >
          <span
            className="izk-jump-thumb"
            aria-hidden="true"
            style={thumb ? { width: `${thumb.w}px`, transform: `translate3d(${thumb.x}px,0,0)`, opacity: 1 } : undefined}
          />
          {jumps.map((j) => (
            <button
              key={j.id}
              type="button"
              data-jump={j.id}
              aria-current={activeId === j.id ? "location" : undefined}
              onClick={() => go(j)}
              className="izk-jump-chip"
            >
              {j.label}
            </button>
          ))}
        </div>
        {edges.left && (
          <button
            type="button"
            aria-label="Scroll sections left"
            onClick={() => nudge(-1)}
            className="izk-jump-arrow is-left"
          >
            <ChevronLeft size={14} strokeWidth={2.4} />
          </button>
        )}
        {edges.right && (
          <button
            type="button"
            aria-label="Scroll sections right"
            onClick={() => nudge(1)}
            className="izk-jump-arrow is-right"
          >
            <ChevronRight size={14} strokeWidth={2.4} />
          </button>
        )}
      </nav>
    </>
  );
}
