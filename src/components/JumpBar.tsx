import { requestStyleSection } from "../lib/styleNav";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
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
 * away in one slim row that follows you down the page. When the chips are
 * wider than the window, All N opens the bar into wrapped rows so nothing
 * has to be found by scrolling sideways; Minimise puts the slim row back.
 * Each tab passes its own sections.
 */
export function JumpBar({ jumps, topId }: { jumps: { label: string; id: string; tab?: TabId }[]; topId: string }) {
  const setTab = useIzuki((s) => s.setTab);
  const topRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  // A pointer press outside can move focus before its click is delivered.
  // Keep the wrapped rail stable until that pointer has released.
  const outsidePress = useRef<number | null>(null);
  const railId = useId();
  const jumpsRef = useRef(jumps);
  jumpsRef.current = jumps;
  /** Scrolled past the top: the bar is following you down the page. */
  const [stuck, setStuck] = useState(false);
  /** The part of the page you are looking at now. */
  const [activeId, setActiveId] = useState("");
  /** More chips than fit: wide wins the All N key; the edge arrows show when the rail can move that way. */
  const [edges, setEdges] = useState({ left: false, right: false, wide: false, scrollsY: false });
  /** All sections open in wrapped rows instead of sideways scrolling. */
  const [expanded, setExpanded] = useState(false);
  /** The gradient pill under the active chip. */
  const [thumb, setThumb] = useState<{ x: number; y: number; w: number } | null>(null);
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
    // Compare the chips laid out end to end with the rail width, so "wide"
    // stays true while the bar is open (wrapped) and the All/Minimise key
    // never drops out of the page and back in when the bar folds.
    const cs = getComputedStyle(rail);
    const gap = parseFloat(cs.columnGap) || 4;
    const padLeft = parseFloat(cs.paddingLeft) || 0;
    const chips = rail.querySelectorAll<HTMLElement>("[data-jump]");
    // Laid out folded: left padding + chip widths + gaps + the 8px right pad.
    let need = padLeft + 8;
    chips.forEach((c, i) => {
      need += c.getBoundingClientRect().width + (i ? gap : 0);
    });
    const wide = need > rail.clientWidth + 0.5;
    const left = !expanded && rail.scrollLeft > 2;
    const right = !expanded && wide && rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 2;
    // Open rows capped by the viewport scroll vertically; only then must the
    // wheel stay inside them instead of chaining to the page and folding the bar.
    const scrollsY = expanded && rail.scrollHeight > rail.clientHeight + 1;
    setEdges((prev) => (prev.left === left && prev.right === right && prev.wide === wide && prev.scrollsY === scrollsY ? prev : { left, right, wide, scrollsY }));
  }, [expanded]);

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
    const y = ar.top - rr.top + rail.scrollTop;
    setThumb((prev) =>
      prev && Math.abs(prev.x - x) < 0.5 && Math.abs(prev.y - y) < 0.5 && Math.abs(prev.w - ar.width) < 0.5 ? prev : { x, y, w: ar.width },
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
  }, [jumpKey, expanded, sync]);

  // The gradient pill slides under the active chip, like the tab deck's pill.
  // It also moves down to whichever wrapped row the chip is on when open.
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
  }, [activeId, jumpKey, expanded, placeThumb]);

  // The mouse wheel moves the rail sideways while it can; at the ends the
  // event falls through so the page keeps scrolling. Pulling the rail with
  // the mouse also moves it sideways. When the bar is open every chip is
  // already on screen, so the page keeps the wheel.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || expanded) return;
    const onWheel = (e: WheelEvent) => scrollRailOnWheel(rail, e);
    rail.addEventListener("wheel", onWheel, { passive: false });
    const stopDrag = dragRailOnMouse(rail);
    return () => {
      rail.removeEventListener("wheel", onWheel);
      stopDrag();
    };
  }, [expanded]);

  // An open bar lies across the page. If the page scrolls under it, the
  // person presses somewhere else, or focus leaves it, fold it back to one
  // slim row so the wrapped rows never sit over the content being read.
  // Outside presses fold on click, not pointerdown: folding on the press
  // would move the page under the pointer and swallow the click the person
  // aimed at. The starting scroll position is taken after two frames,
  // because growing the bar can nudge the page on its own.
  useEffect(() => {
    if (!expanded) return;
    const root = topRef.current?.closest("main");
    let start = root ? root.scrollTop : 0;
    let armed = false;
    let frame2 = 0;
    const frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => {
        if (root) start = root.scrollTop;
        armed = true;
      });
    });
    const onScroll = () => {
      if (!root || !armed) return;
      if (Math.abs(root.scrollTop - start) < 10) return;
      // Do not leave focus on a chip that the slim row now clips.
      const bar = navRef.current;
      if (bar && document.activeElement instanceof Node && bar.contains(document.activeElement)) {
        toggleRef.current?.focus({ preventScroll: true });
      }
      setExpanded(false);
    };
    let releaseTimer: number | undefined;
    const onPointerDown = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      window.clearTimeout(releaseTimer);
      const bar = navRef.current;
      outsidePress.current = bar && event.target instanceof Node && !bar.contains(event.target)
        ? event.pointerId : null;
    };
    const onPointerEnd = (event: PointerEvent) => {
      if (outsidePress.current !== event.pointerId) return;
      // Let the browser deliver the click to the original target first.
      // If the gesture produced no click, close after release only if focus left.
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(() => {
        outsidePress.current = null;
        const bar = navRef.current;
        if (bar && !bar.contains(document.activeElement)) setExpanded(false);
      }, 0);
    };
    const onClick = (event: MouseEvent) => {
      const bar = navRef.current;
      if (bar && event.target instanceof Node && bar.contains(event.target)) return;
      outsidePress.current = null;
      setExpanded(false);
    };
    root?.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("pointerup", onPointerEnd, true);
    document.addEventListener("pointercancel", onPointerEnd, true);
    document.addEventListener("click", onClick, true);
    return () => {
      cancelAnimationFrame(frame1);
      cancelAnimationFrame(frame2);
      root?.removeEventListener("scroll", onScroll);
      window.clearTimeout(releaseTimer);
      outsidePress.current = null;
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointerup", onPointerEnd, true);
      document.removeEventListener("pointercancel", onPointerEnd, true);
      document.removeEventListener("click", onClick, true);
    };
  }, [expanded]);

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
  // active chip, so it is never pulled back. When the bar is open every chip
  // is already visible; folding it brings the active chip back into view.
  const keepActiveInView = useCallback(() => {
    const rail = railRef.current;
    if (!rail || !activeId || expanded) return;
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
  }, [activeId, expanded]);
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

  // Left and right move focus along the chips; Enter or Space jumps. In the
  // open bar, up and down move to the nearest chip on the next row, and
  // Escape folds the bar back to one slim row.
  const onRailKeys = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && expanded) {
      event.preventDefault();
      setExpanded(false);
      toggleRef.current?.focus();
      return;
    }
    if (expanded && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      const rail = railRef.current;
      if (!rail) return;
      const chips = Array.from(rail.querySelectorAll<HTMLButtonElement>("[data-jump]"));
      const at = chips.indexOf(document.activeElement as HTMLButtonElement);
      if (at < 0) return;
      event.preventDefault();
      const from = chips[at].getBoundingClientRect();
      const down = event.key === "ArrowDown";
      let best = -1;
      let bestScore = Infinity;
      chips.forEach((c, i) => {
        if (i === at) return;
        const r = c.getBoundingClientRect();
        const dy = down ? r.top - from.top : from.top - r.top;
        if (dy < 8) return;
        const score = dy * 1000 + Math.abs(r.left - from.left);
        if (score < bestScore) {
          bestScore = score;
          best = i;
        }
      });
      if (best >= 0) chips[best]?.focus();
      return;
    }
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

  // A jump into another tab: open it, then scroll once it's drawn. Picking
  // from the open bar folds it first, so the jump lands under the slim row.
  const go = (j: { id: string; tab?: TabId }) => {
    setActiveId(j.id);
    const foldFirst = expanded;
    if (foldFirst) setExpanded(false);
    const jump = () => {
      if (!j.tab) return jumpTo(j.id);
      setTab(j.tab);
      requestStyleSection(j.id);
      let tries = 0;
      const look = () => { if (document.getElementById(j.id)) jumpTo(j.id); else if (tries++ < 20) setTimeout(look, 60); };
      setTimeout(look, 60);
    };
    if (foldFirst) window.setTimeout(jump, 0);
    else jump();
  };
  const showToggle = expanded || edges.wide;
  return (
    <>
      <div ref={topRef} id={topId} className="h-0" aria-hidden />
      {/* One glass row that follows you down the page. When a tab has more
          parts than fit, the edge arrows or the mouse wheel move the rail;
          All N opens it into wrapped rows so every part is one press away.
          The key comes before the rail in the page so Tab from it walks
          straight into the chips; order: 2 in CSS keeps it on the right. */}
      <nav
        ref={navRef}
        aria-label="Jump to"
        data-stuck={stuck ? "true" : undefined}
        data-expanded={expanded ? "true" : undefined}
        className="izk-no-drag izk-jumpbar"
        onBlur={(event) => {
          const next = event.relatedTarget;
          if (expanded && outsidePress.current === null && next instanceof Node && !event.currentTarget.contains(next)) setExpanded(false);
        }}
      >
        {showToggle && (
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={expanded}
            aria-controls={railId}
            aria-label={expanded ? "Minimise sections" : `Show all ${jumps.length} sections`}
            title={expanded ? "Minimise sections — back to one slim row" : "Show all sections instead of scrolling sideways"}
            onClick={() => setExpanded((v) => !v)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && expanded) {
                event.preventDefault();
                event.stopPropagation();
                setExpanded(false);
              }
            }}
            className="izk-jump-toggle"
          >
            {expanded ? (
              <ChevronUp size={14} strokeWidth={2.4} aria-hidden="true" />
            ) : (
              <ChevronDown size={14} strokeWidth={2.4} aria-hidden="true" />
            )}
            <span>{expanded ? "Minimise" : `All ${jumps.length}`}</span>
          </button>
        )}
        <div
          ref={railRef}
          id={railId}
          className="izk-jumpbar-rail"
          data-scrolls-y={edges.scrollsY ? "true" : undefined}
          onScroll={sync}
          onKeyDown={onRailKeys}
        >
          <span
            className="izk-jump-thumb"
            aria-hidden="true"
            style={thumb ? { width: `${thumb.w}px`, transform: `translate3d(${thumb.x}px,${thumb.y}px,0)`, opacity: 1 } : undefined}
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
        {!expanded && edges.left && (
          <button
            type="button"
            aria-label="Scroll sections left"
            onClick={() => nudge(-1)}
            className="izk-jump-arrow is-left"
          >
            <ChevronLeft size={14} strokeWidth={2.4} />
          </button>
        )}
        {!expanded && edges.right && (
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
