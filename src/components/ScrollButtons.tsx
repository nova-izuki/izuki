import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

/**
 * Two small buttons that follow you down a long page: back to the top, and
 * straight to the bottom. They show only when they'd help.
 */
export function ScrollButtons({ tab }: { tab: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [up, setUp] = useState(false);
  const [down, setDown] = useState(false);
  // Shown while you scroll, then out of the way: a button must never sit on
  // top of the row you stopped to read.
  const [show, setShow] = useState(false);
  const box = () => ref.current?.closest("main") ?? null;
  useEffect(() => {
    const el = box();
    if (!el) return;
    let idle = 0;
    const look = (moved = true) => {
      setUp(el.scrollTop > 240);
      setDown(el.scrollHeight - el.clientHeight - el.scrollTop > 240);
      if (!moved) return;
      setShow(true);
      window.clearTimeout(idle);
      idle = window.setTimeout(() => setShow(false), 1800);
    };
    look(false);
    setShow(true);
    idle = window.setTimeout(() => setShow(false), 1800);
    const onScroll = () => look();
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(() => look(false));
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      window.clearTimeout(idle);
    };
  }, [tab]);
  const go = (where: "top" | "bottom") => {
    const el = box();
    if (el) el.scrollTo({ top: where === "top" ? 0 : el.scrollHeight, behavior: "smooth" });
  };
  const btn = "izk-no-drag pointer-events-auto flex h-[30px] items-center gap-1 rounded-full px-2.5 text-[10.5px] shadow-[0_6px_18px_rgba(0,0,0,0.35)] backdrop-blur-md transition-opacity";
  return (
    // Centred: on the right they sat on top of the switches every row ends with.
    <div
      ref={ref}
      className={`izk-scroll-buttons pointer-events-none sticky bottom-0 z-30 mt-1 flex justify-center gap-1.5 pb-1 transition-opacity duration-200 ${show && (up || down) ? "opacity-100" : "opacity-0"}`}
      aria-hidden={!(show && (up || down))}
    >
      {up && (
        <button type="button" disabled={!show} tabIndex={show ? 0 : -1} onClick={() => go("top")} aria-label="Back to the top" title="Back to the top" className={`${btn} izk-btn-primary`}>
          <ArrowUp size={12} strokeWidth={2.6} /> Top
        </button>
      )}
      {down && (
        <button type="button" disabled={!show} tabIndex={show ? 0 : -1} onClick={() => go("bottom")} aria-label="To the bottom" title="To the bottom" className={`${btn} izk-pill`}>
          <ArrowDown size={12} strokeWidth={2.6} /> Bottom
        </button>
      )}
    </div>
  );
}
