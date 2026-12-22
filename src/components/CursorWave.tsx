import { forwardRef, useEffect, useRef } from "react";
import { EV, on } from "../lib/ipc";
import { FRAME_MS, LevelHistory, clamp01, readMicLevel, smoothLevel } from "../lib/audioVisual";
import { PILLAR_COLORS, drawFlow, drawPillars } from "../../docs/app/pillars.js";

/**
 * Hold-to-talk, the HeyClicky way: while the talk key is held, a tiny live
 * waveform rides just under your mouse — not the orb. Let go and it turns
 * into three little "thinking" dots until the answer starts (then the orb or
 * the character comes up, if it's on). Positioned by the overlay straight
 * from the cursor stream (no re-render per move).
 *
 * `inline` is the chat's loading strip (three dots while words are written
 * down). `VoiceFlow` below is the listening picture: strands of light and
 * beads across the whole composer. All of them read the real microphone level
 * (same-window dictation first, then EV.voiceLevel from the other window) and
 * the app colours.
 */
const CHIP = { bars: 11, width: 44, height: 16, barWidth: 3, gain: 1.5 };
const STRIP = { minWidth: 88, maxWidth: 156, height: 24, barWidth: 3.2, gain: 1.35 };

export type TalkWaveState = "listening" | "loading";

/** Theme colours for the pillars (violet → blue → mint by default), with the
 *  IZUKI gradient as a fallback when the colour settings are not readable. */
function waveColors(): string[] {
  try {
    const css = getComputedStyle(document.documentElement);
    const read = (name: string) => {
      const v = css.getPropertyValue(name).trim();
      return v ? `rgb(${v})` : "";
    };
    const a = read("--izk-a");
    const b = read("--izk-b");
    const c = read("--izk-c");
    if (a && b && c) return [a, c, b, c];
  } catch {
    /* keep the default gradient */
  }
  return PILLAR_COLORS;
}

export const CursorWave = forwardRef<
  HTMLDivElement,
  { state: TalkWaveState; x?: number; y?: number; inline?: boolean }
>(function CursorWave({ state, x = 0, y = 0, inline = false }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (state !== "listening") return;
    const history = new LevelHistory(28);
    const waveState: { env?: Float32Array } = {};
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const host = inline ? element.parentElement : null;
    const height = inline ? STRIP.height : CHIP.height;
    let width = CHIP.width;
    let bars = CHIP.bars;
    let barWidth = CHIP.barWidth;
    const fit = () => {
      width = inline
        ? Math.max(STRIP.minWidth, Math.min(STRIP.maxWidth, Math.round(host?.clientWidth || STRIP.maxWidth)))
        : CHIP.width;
      bars = inline ? Math.max(11, Math.min(24, Math.round(width / 7.2))) : CHIP.bars;
      barWidth = inline ? STRIP.barWidth : CHIP.barWidth;
      element.width = Math.round(width * dpr);
      element.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const resizer = inline && host && typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => fit()) : null;
    if (resizer && host) resizer.observe(host);

    let shown = 0;
    let raf = 0;
    let last = 0;
    let evTarget = 0;
    let evAt = -Infinity;
    const colors = waveColors();
    const off = on<number>(EV.voiceLevel, (value) => {
      evTarget = clamp01(Number(value));
      evAt = performance.now();
    });
    const draw = (now = 0) => {
      raf = 0;
      if (now - last < FRAME_MS) {
        raf = requestAnimationFrame(draw);
        return;
      }
      last = now;
      const local = readMicLevel(now);
      // Same-window speech first, then the cross-window level; both settle to
      // silence in the pauses, so the bars flow with words, not a timer.
      const heard = Math.max(now - evAt < 450 ? evTarget : 0, local.live ? local.level : 0);
      shown = smoothLevel(shown, heard, FRAME_MS, 70, 240);
      history.push(shown);
      drawPillars(ctx, {
        width,
        height,
        count: bars,
        barWidth,
        sample: (lag) => history.sample(1 - lag),
        colors,
        live: true,
        gain: inline ? STRIP.gain : CHIP.gain,
        time: now / 1000,
        state: waveState,
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      resizer?.disconnect();
      void off.then((stop) => stop());
    };
  }, [state, inline]);

  if (inline) {
    return (
      <div ref={ref} className="izk-chat-wave pointer-events-none" aria-hidden="true">
        {state === "listening" ? (
          <canvas ref={canvas} className="izk-chat-wave-canvas" />
        ) : (
          <span className="izk-chat-wave-loading">
            {[0, 1, 2].map((i) => (
              <i key={i} className="izk-breathe" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </span>
        )}
      </div>
    );
  }
  return (
    <div
      ref={ref}
      className="pointer-events-none fixed left-0 top-0 z-50 will-change-transform"
      style={{ transform: `translate(${x + 14}px, ${y + 22}px)` }}
    >
      <div className="flex h-[22px] items-center gap-[2px] rounded-full border border-white/15 bg-[rgba(10,12,18,0.84)] px-2 shadow-[0_6px_18px_rgba(0,0,0,0.45)] backdrop-blur-md">
        {state === "listening" ? (
          <canvas ref={canvas} aria-hidden style={{ width: CHIP.width, height: CHIP.height }} />
        ) : (
          <span className="flex items-center gap-[4px] px-1" aria-label="Thinking">
            {[0, 1, 2].map((i) => (
              <span key={i} className="izk-breathe h-[5px] w-[5px] rounded-full bg-izk-teal" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </span>
        )}
      </div>
    </div>
  );
});

/**
 * The composer's voice flow: strands of light and bright beads from the real
 * microphone level, running across the box while the mic listens. It reads the
 * same measured level as the strip (same-window dictation first, then
 * EV.voiceLevel) and the app colours, and draws with the shared flow in
 * docs/app/pillars.js so the phone's chat draws the very same picture.
 */
export function VoiceFlow() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const history = new LevelHistory(36);
    const colors = waveColors();
    let width = 1;
    let height = 1;
    let raf = 0;
    let last = 0;
    let evTarget = 0;
    let evAt = -Infinity;
    let shown = 0;
    const fit = () => {
      width = Math.max(1, Math.round(element.clientWidth || element.parentElement?.clientWidth || 1));
      height = Math.max(1, Math.round(element.clientHeight || 40));
      element.width = Math.round(width * dpr);
      element.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const resizer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fit) : null;
    resizer?.observe(element);
    const off = on<number>(EV.voiceLevel, (value) => {
      evTarget = clamp01(Number(value));
      evAt = performance.now();
    });
    const draw = (now = 0) => {
      raf = 0;
      if (now - last < FRAME_MS) {
        raf = requestAnimationFrame(draw);
        return;
      }
      last = now;
      const local = readMicLevel(now);
      // Same-window speech first, then the cross-window level; both settle to
      // silence in the pauses, so the flow moves with words, not a timer.
      const heard = Math.max(now - evAt < 450 ? evTarget : 0, local.live ? local.level : 0);
      shown = smoothLevel(shown, heard, FRAME_MS, 70, 240);
      history.push(shown);
      drawFlow(ctx, {
        width,
        height,
        sample: (age) => history.sample(1 - clamp01(age)),
        colors,
        live: true,
        gain: 1.2,
        reduced: reduce,
        time: now / 1000,
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      resizer?.disconnect();
      void off.then((stop) => stop());
    };
  }, []);
  return <canvas ref={canvas} className="izk-chat-flow-canvas" aria-hidden="true" />;
}
