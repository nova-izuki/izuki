import { forwardRef, useEffect, useRef } from "react";
import { EV, on } from "../lib/ipc";
import { FRAME_MS, LevelHistory, clamp01, readMicLevel, smoothLevel } from "../lib/audioVisual";
import { PILLAR_COLORS, drawPillars, drawVoice } from "../../docs/app/pillars.js";

/**
 * Hold-to-talk, the HeyClicky way: while the talk key is held, a tiny live
 * waveform rides just under your mouse — not the orb. Let go and it turns
 * into three little "thinking" dots until the answer starts (then the orb or
 * the character comes up, if it's on). Positioned by the overlay straight
 * from the cursor stream (no re-render per move).
 *
 * `inline` is the chat's loading strip (three dots while words are written
 * down). `VoiceFlow` below is the listening picture: thin voice bars flowing
 * across the whole composer. All of them read the real microphone level
 * (same-window dictation first, then EV.voiceLevel from the other window).
 */
const CHIP = { bars: 11, width: 44, height: 16, barWidth: 3, gain: 1.5 };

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

/**
 * One smoothed measured voice level for the waves: same-window speech first,
 * then the cross-window EV.voiceLevel; both settle to silence in the pauses,
 * so the picture moves with words, not a timer.
 */
class LiveLevels {
  private readonly history: LevelHistory;
  private readonly stop: Promise<() => void>;
  private evTarget = 0;
  private evAt = -Infinity;
  private shown = 0;

  constructor(frames: number) {
    this.history = new LevelHistory(frames);
    this.stop = on<number>(EV.voiceLevel, (value) => {
      this.evTarget = clamp01(Number(value));
      this.evAt = performance.now();
    });
  }

  /** Advance one frame; the returned sample takes an age (0 = newest). */
  step(now: number): (age: number) => number {
    const local = readMicLevel(now);
    const heard = Math.max(now - this.evAt < 450 ? this.evTarget : 0, local.live ? local.level : 0);
    this.shown = smoothLevel(this.shown, heard, FRAME_MS, 70, 240);
    this.history.push(this.shown);
    return (age) => this.history.sample(1 - clamp01(age));
  }

  close(): void {
    void this.stop.then((stop) => stop());
  }
}

export const CursorWave = forwardRef<
  HTMLDivElement,
  { state: TalkWaveState; x?: number; y?: number; inline?: boolean }
>(function CursorWave({ state, x = 0, y = 0, inline = false }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (state !== "listening" || inline) return;
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const waveState: { env?: Float32Array } = {};
    const { width, height, barWidth, bars, gain } = CHIP;
    element.width = Math.round(width * dpr);
    element.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const colors = waveColors();
    const levels = new LiveLevels(28);
    let raf = 0;
    let last = 0;
    const draw = (now = 0) => {
      raf = 0;
      if (now - last < FRAME_MS) {
        raf = requestAnimationFrame(draw);
        return;
      }
      last = now;
      drawPillars(ctx, {
        width,
        height,
        count: bars,
        barWidth,
        sample: levels.step(now),
        colors,
        live: true,
        gain,
        time: now / 1000,
        state: waveState,
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      levels.close();
    };
  }, [state, inline]);

  if (inline) {
    return (
      <div ref={ref} className="izk-chat-wave pointer-events-none" aria-hidden="true">
        <span className="izk-chat-wave-loading">
          {[0, 1, 2].map((i) => (
            <i key={i} className="izk-breathe" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </span>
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
 * The composer's voice while the mic listens: thin bars, each a real moment of
 * the microphone level, flowing across the box. It reads the same measured
 * level as the strip (same-window dictation first, then EV.voiceLevel) and
 * draws with the shared drawVoice in docs/app/pillars.js, so the phone's chat
 * and VR draw the very same picture.
 */
export function VoiceFlow() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const levels = new LiveLevels(36);
    // The theme's own text colour, so the bars read on light and dark panels.
    let ink = "";
    let inkAt = -Infinity;
    let width = 1;
    let height = 1;
    let raf = 0;
    let last = 0;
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
    const draw = (now = 0) => {
      raf = 0;
      if (now - last < FRAME_MS) {
        raf = requestAnimationFrame(draw);
        return;
      }
      last = now;
      if (now - inkAt > 1000) {
        ink = getComputedStyle(element).color;
        inkAt = now;
      }
      drawVoice(ctx, {
        width,
        height,
        sample: levels.step(now),
        ink,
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
      levels.close();
    };
  }, []);
  return <canvas ref={canvas} className="izk-chat-flow-canvas" aria-hidden="true" />;
}
