import { forwardRef, useEffect, useRef } from "react";
import { EV, on } from "../lib/ipc";
import { FRAME_MS, LevelHistory, clamp01, smoothLevel } from "../lib/audioVisual";
import { PILLAR_COLORS, drawPillars } from "../../docs/app/pillars.js";

/**
 * Hold-to-talk, the HeyClicky way: while the talk key is held, a tiny live
 * waveform rides just under your mouse — not the orb. Let go and it turns
 * into three little "thinking" dots until the answer starts (then the orb or
 * the character comes up, if it's on). Positioned by the overlay straight
 * from the cursor stream (no re-render per move).
 */
const BARS = 11;
const WIDTH = 44;
const HEIGHT = 16;

export type TalkWaveState = "listening" | "loading";

export const CursorWave = forwardRef<
  HTMLDivElement,
  { state: TalkWaveState; x?: number; y?: number; inline?: boolean }
>(function CursorWave({ state, x = 0, y = 0, inline = false }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (state !== "listening") return;
    const target = { value: 0 };
    const history = new LevelHistory(24);
    const waveState: { env?: Float32Array } = {};
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    element.width = Math.round(WIDTH * dpr);
    element.height = Math.round(HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let shown = 0;
    let raf = 0;
    let last = 0;
    const off = on<number>(EV.voiceLevel, (value) => {
      target.value = clamp01(Number(value));
    });
    const draw = (now = 0) => {
      raf = 0;
      if (now - last < FRAME_MS) {
        raf = requestAnimationFrame(draw);
        return;
      }
      last = now;
      shown = smoothLevel(shown, target.value, FRAME_MS);
      history.push(shown);
      drawPillars(ctx, {
        width: WIDTH,
        height: HEIGHT,
        count: BARS,
        barWidth: 3,
        sample: (lag) => history.sample(1 - lag),
        colors: PILLAR_COLORS,
        live: true,
        gain: 1.5,
        time: now / 1000,
        state: waveState,
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      void off.then((stop) => stop());
    };
  }, [state]);
  return (
    <div
      ref={ref}
      className={inline ? "pointer-events-none shrink-0" : "pointer-events-none fixed left-0 top-0 z-50 will-change-transform"}
      style={inline ? undefined : { transform: `translate(${x + 14}px, ${y + 22}px)` }}
    >
      <div className="flex h-[22px] items-center gap-[2px] rounded-full border border-white/15 bg-[rgba(10,12,18,0.84)] px-2 shadow-[0_6px_18px_rgba(0,0,0,0.45)] backdrop-blur-md">
        {state === "listening" ? (
          <canvas ref={canvas} aria-hidden style={{ width: WIDTH, height: HEIGHT }} />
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
