import { useEffect, useRef, useState } from "react";
import { api, EV, on } from "../lib/ipc";
import { FRAME_MS, LevelHistory, peakToLevel, smoothLevel, wavePhaseSpeed } from "../lib/audioVisual";

export const WAVES = ["silk", "bars", "mirror", "neon", "dots"] as const;
export type WaveStyle = (typeof WAVES)[number];

/** The chosen style, or for "auto" one per song (the same song keeps its look). */
export function waveFor(choice: string, title = ""): WaveStyle {
  if ((WAVES as readonly string[]).includes(choice)) return choice as WaveStyle;
  let hash = 0;
  for (let i = 0; i < title.length; i++) hash = (hash * 31 + title.charCodeAt(i)) >>> 0;
  return WAVES[hash % WAVES.length];
}

/**
 * One system-audio subscription shared by every visible media waveform. The
 * meter stops as soon as the last one unmounts, pauses or leaves the screen;
 * it never runs just because a media title is known.
 */
let meterUsers = 0;
let meterOn = false;
let meterQueue = Promise.resolve();

function setMeter(wanted: boolean) {
  if (meterOn === wanted) return;
  meterOn = wanted;
  meterQueue = meterQueue
    .then(() => api.islandAudioMeter(wanted))
    .catch(() => {
      // A failed start must not leave the model thinking audio is flowing.
      if (wanted) meterOn = false;
    });
}

function holdSystemMeter(): () => void {
  meterUsers += 1;
  setMeter(true);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    meterUsers = Math.max(0, meterUsers - 1);
    if (meterUsers === 0) setMeter(false);
  };
}

/**
 * A live waveform for whatever is playing, following the PC's measured output
 * level and its recent shape. Silence settles to a thin, still line; there is
 * no timer-driven or random substitute for sound.
 */
export function Waveform({
  playing,
  width,
  height,
  style = "silk",
  frozen = false,
}: {
  playing: boolean;
  width: number;
  height: number;
  style?: WaveStyle;
  frozen?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const target = useRef(0);
  const history = useRef(new LevelHistory());
  const shown = useRef(0);
  const time = useRef(0);
  const [visible, setVisible] = useState(() => typeof document === "undefined" || !document.hidden);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const changed = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", changed);
    return () => document.removeEventListener("visibilitychange", changed);
  }, []);

  // A paused track keeps its last shape only for the release; it must not
  // leave the audio meter running while the title stays on screen.
  useEffect(() => {
    if (!playing) {
      target.current = 0;
      return;
    }
    if (frozen) return;
    const off = on<number>(EV.islandAudioLevel, (value) => {
      target.current = peakToLevel(Number(value));
    });
    return () => void off.then((stop) => stop());
  }, [playing, frozen]);

  useEffect(() => {
    if (!playing || frozen || !visible) return;
    return holdSystemMeter();
  }, [playing, frozen, visible]);

  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const motionless = frozen || reduced;
    const mid = height / 2;
    const lines = [
      { freq: 0.16, phase: 0, amp: 1, rgba: "143,199,255,0.95", w: 1.8 },
      { freq: 0.23, phase: 1.3, amp: 0.7, rgba: "232,121,249,0.7", w: 1.4 },
      { freq: 0.31, phase: 2.4, amp: 0.45, rgba: "255,255,255,0.55", w: 1.1 },
    ];
    const grad = ctx.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0, "#e879f9");
    grad.addColorStop(1, "#67e8f9");
    let raf = 0;
    let lastFrame = 0;

    const draw = (now = 0) => {
      raf = 0;
      if (now - lastFrame < FRAME_MS) {
        if (!motionless && (playing || shown.current > 0.01)) raf = requestAnimationFrame(draw);
        return;
      }
      lastFrame = now;
      const wanted = playing ? target.current : 0;
      shown.current = smoothLevel(shown.current, wanted, FRAME_MS);
      // The ring writes the displayed level, not the raw event, so all five
      // shapes share the same attack and release.
      history.current.push(shown.current);
      time.current += wavePhaseSpeed(shown.current, playing);
      const swell = 0.035 + shown.current * 0.965;
      ctx.clearRect(0, 0, width, height);
      ctx.shadowBlur = 0;

      if (style === "bars" || style === "mirror") {
        const count = Math.max(5, Math.round(width / 6));
        const gap = width / count;
        const barWidth = Math.max(1.6, gap * 0.55);
        ctx.fillStyle = grad;
        for (let i = 0; i < count; i++) {
          const taper = 0.45 + 0.55 * Math.sin(((i + 0.5) / count) * Math.PI);
          const measured = history.current.sample((i + 0.5) / count);
          const h = Math.max(1.4, swell * (0.1 + 0.9 * measured) * taper * (style === "mirror" ? height : height * 0.95));
          const x = i * gap + (gap - barWidth) / 2;
          const y = style === "mirror" ? mid - h / 2 : height - h;
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, h, barWidth / 2);
          ctx.fill();
        }
      } else if (style === "dots") {
        const count = Math.max(4, Math.round(width / 9));
        const gap = width / count;
        const radius = Math.min(gap * 0.28, height * 0.16);
        ctx.fillStyle = grad;
        for (let i = 0; i < count; i++) {
          const measured = history.current.sample(count === 1 ? 1 : i / (count - 1));
          const y = mid + (0.5 - measured) * swell * (height - radius * 2);
          ctx.beginPath();
          ctx.arc(i * gap + gap / 2, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (style === "neon") {
        const hue = (time.current * 40) % 360;
        ctx.strokeStyle = `hsl(${hue}, 95%, 70%)`;
        ctx.shadowColor = `hsl(${hue}, 95%, 60%)`;
        ctx.shadowBlur = 8;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        for (let x = 0; x <= width; x += 1.5) {
          const taper = Math.sin((x / width) * Math.PI);
          const measured = history.current.sample(x / width) - 0.5;
          const y = mid + (measured + Math.sin(x * 0.2 + time.current * 4) * 0.35 * swell) * taper * height * 0.9;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else {
        for (const line of lines) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${line.rgba})`;
          ctx.lineWidth = line.w;
          ctx.lineCap = "round";
          for (let x = 0; x <= width; x += 1.5) {
            const taper = Math.sin((x / width) * Math.PI);
            const measured = 0.15 + history.current.sample(x / width) * 0.85;
            const y = mid + Math.sin(x * line.freq + time.current * 3 + line.phase) * line.amp * measured * swell * taper * height * 0.45;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      if (!motionless && (playing || shown.current > 0.01)) raf = requestAnimationFrame(draw);
    };

    if (motionless) {
      // One honest still frame: the last level is zero on a fresh mount, so
      // reduced motion never invents a swell.
      draw(FRAME_MS);
      return;
    }
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [playing, width, height, style, frozen, visible]);

  return <canvas ref={canvasRef} aria-hidden className="izk-waveform block" style={{ width, height }} />;
}