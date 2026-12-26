import { useEffect, useRef } from "react";
import { Mic } from "lucide-react";
import { EV, on } from "../lib/ipc";
import { readMicLevel } from "../lib/audioVisual";

/**
 * The voice ring — a round orb whose outline ripples with how loud you're
 * talking. It wears the app colours (Settings → App colours), so the mic in
 * the chat, the quick-ask bar and the hold-to-talk badge all match the theme.
 *
 * Loudness comes from two places: the same-window microphone reading written
 * by `useDictation` (no event hop, so the chat mic moves the moment a word is
 * heard) and `EV.voiceLevel` from the other window. If neither has arrived —
 * the webview wouldn't grant a second mic stream, say — it falls back to a
 * slow breathe, so it never just sits there frozen.
 *
 * Everything animates on refs in one rAF loop — no React re-renders per frame.
 */
export function VoiceOrb({ size = 36, mic = false }: { size?: number; mic?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<SVGPathElement>(null);
  const outer = useRef<SVGPathElement>(null);
  const halo = useRef<HTMLDivElement>(null);
  const uid = useRef(`vo${Math.random().toString(36).slice(2, 8)}`).current;

  useEffect(() => {
    let target = 0;
    let heardAt = -Infinity;
    let level = 0;
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const off = on<number>(EV.voiceLevel, (v) => {
      target = Math.max(0, Math.min(1, Number(v) || 0));
      heardAt = performance.now();
    });

    const c = size / 2;
    const ring = (radius: number, amp: number, t: number, phase: number) => {
      const n = 56;
      let d = "";
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const wobble =
          Math.sin(a * 3 + t * 4.2 + phase) * 0.55 +
          Math.sin(a * 5 - t * 3.1 + phase * 2) * 0.3 +
          Math.sin(a * 7 + t * 5.3) * 0.15;
        const r = radius + amp * wobble;
        d += `${i ? "L" : "M"}${(c + Math.cos(a) * r).toFixed(2)} ${(c + Math.sin(a) * r).toFixed(2)}`;
      }
      return `${d}Z`;
    };

    let raf = 0;
    let timer = 0;
    let inView = typeof IntersectionObserver === "undefined";
    let alive = true;
    const visible = () => alive && inView && !document.hidden;
    const t0 = performance.now();
    const frame = (now: number) => {
      raf = 0;
      if (!visible()) return;
      const reduce = motion?.matches ?? false;
      const t = (now - t0) / 1000;
      const local = readMicLevel(now);
      const evLive = now - heardAt < 450;
      const live = evLive || local.live;
      const heard = Math.max(evLive ? target : 0, local.live ? local.level : 0);
      // Quick rise on a syllable, softer fall in the gap; no fake pulse when
      // nothing is heard unless this orb is waiting in another window.
      const want = live ? heard : reduce ? 0 : 0.14 + 0.08 * Math.sin(t * 2.1);
      const ease = want > level ? 0.4 : 0.16;
      // Reduced motion still shows real mic level, but no drifting idle
      // shape; at its slower paint cadence keep the meter responsive.
      level += (want - level) * (reduce ? 1 - (1 - ease) ** 6 : ease);

      const clock = reduce ? 0 : t;
      const breath = reduce ? 0.35 : 1;
      inner.current?.setAttribute("d", ring(size * 0.29, size * (0.015 + 0.115 * level) * breath, clock, 0));
      outer.current?.setAttribute("d", ring(size * 0.4, size * (0.01 + 0.085 * level) * breath, clock * 0.8, 1.7));
      if (halo.current) {
        halo.current.style.transform = `scale(${(1 + level * 0.55).toFixed(3)})`;
        halo.current.style.opacity = (0.3 + level * 0.55).toFixed(3);
      }
      if (reduce) {
        // The local mic reading is passive and has no change subscription;
        // sample it slowly while visible rather than running 60 visual frames.
        timer = window.setTimeout(() => { timer = 0; wake(); }, 100);
      } else wake();
    };
    const wake = () => { if (visible() && !raf && !timer) raf = requestAnimationFrame(frame); };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      if (timer) window.clearTimeout(timer);
      raf = timer = 0;
    };
    const restart = () => { stop(); wake(); };
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      inView = !!entry?.isIntersecting;
      restart();
    });
    if (root.current) observer?.observe(root.current);
    document.addEventListener("visibilitychange", restart);
    motion?.addEventListener("change", restart);
    wake();

    return () => {
      alive = false;
      stop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", restart);
      motion?.removeEventListener("change", restart);
      void off.then((f) => f());
    };
  }, [size]);

  return (
    <div ref={root} className="izk-voice-orb relative" style={{ width: size, height: size }} aria-hidden="true">
      <div
        ref={halo}
        className="izk-voice-orb-halo absolute inset-0 rounded-full"
        style={{ filter: "blur(4px)", willChange: "transform, opacity" }}
      />
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="relative">
        <defs>
          <radialGradient id={`${uid}-f`} cx="0.38" cy="0.32" r="0.78">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" className="izk-voice-orb-stop-mid" />
            <stop offset="100%" className="izk-voice-orb-stop-edge" />
          </radialGradient>
        </defs>
        <path ref={outer} className="izk-voice-orb-ring" strokeWidth={1.2} />
        <path ref={inner} fill={`url(#${uid}-f)`} className="izk-voice-orb-core" strokeWidth={1} />
      </svg>
      {mic && (
        <Mic
          size={Math.round(size * 0.34)}
          strokeWidth={2.4}
          className="izk-voice-orb-mic absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        />
      )}
    </div>
  );
}
