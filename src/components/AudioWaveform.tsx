import { useEffect, useRef, useState } from "react";
import { api, EV, on } from "../lib/ipc";
import { FRAME_MS, LevelHistory, peakToLevel, smoothLevel, wavePhaseSpeed } from "../lib/audioVisual";

export const WAVES = ["silk", "pillars", "bars", "mirror", "neon", "dots"] as const;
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
 * Run the PC-output meter for a whole surface, not only for one mounted
 * waveform: with media visualisation on, the Island should follow real sound
 * even when Windows reports no media session (a browser video, a game, a local
 * file). It never records or transmits audio — only the measured peak.
 */
export function useSystemMeter(enabled: boolean): void {
  const [visible, setVisible] = useState(() => typeof document === "undefined" || !document.hidden);
  useEffect(() => {
    if (typeof document === "undefined") return;
    const changed = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", changed);
    return () => document.removeEventListener("visibilitychange", changed);
  }, []);
  useEffect(() => {
    if (!enabled || !visible) return;
    return holdSystemMeter();
  }, [enabled, visible]);
}

// Development-only diagnostics (`localStorage.izukiAudioDebug = "1"`): capture
// state, event rate, amplitude and animation frames. No audio is kept.
const debug = { events: 0, lastEventAt: 0, lastLevel: 0, frames: 0, lastFrameAt: 0, rate: 0 };
let debugPublishedAt = 0;
let debugRateStart = 0;
let debugRateEvents = 0;
// Read once. This is called on every level event and animation frame, and a
// synchronous localStorage read 30-60 times a second is pointless work in a
// release build. Turning diagnostics on is a reload, as documented.
let debugWanted = false;
try { debugWanted = typeof window !== "undefined" && localStorage.getItem("izukiAudioDebug") === "1"; } catch { debugWanted = false; }
const debugBuild = !!(import.meta as { env?: { DEV?: boolean } }).env?.DEV;

function publishAudioDebug(): void {
  if (!debugWanted && !debugBuild) return;
  const now = performance.now();
  if (!debugRateStart) { debugRateStart = now; debugRateEvents = debug.events; }
  if (now - debugPublishedAt < 400) return;
  const seconds = Math.max(0.001, (now - debugRateStart) / 1000);
  debug.rate = Math.round(((debug.events - debugRateEvents) / seconds) * 10) / 10;
  debugRateStart = now;
  debugRateEvents = debug.events;
  debugPublishedAt = now;
  (window as unknown as { __izukiAudioDebug?: unknown }).__izukiAudioDebug = {
    source: "system-audio",
    capture: meterOn ? "running" : "stopped",
    users: meterUsers,
    events: debug.events,
    eventsPerSecond: debug.rate,
    lastEventAt: debug.lastEventAt,
    lastLevel: debug.lastLevel,
    frames: debug.frames,
    lastFrameAt: debug.lastFrameAt,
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
  listen = false,
}: {
  playing: boolean;
  width: number;
  height: number;
  style?: WaveStyle;
  frozen?: boolean;
  /** Follow the PC's output even without a media session (visualisation on). */
  listen?: boolean;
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
    if (!playing && !listen) {
      target.current = 0;
      return;
    }
    if (frozen) return;
    const off = on<number>(EV.islandAudioLevel, (value) => {
      const level = Number(value);
      target.current = peakToLevel(level);
      debug.events += 1;
      debug.lastEventAt = performance.now();
      debug.lastLevel = Number.isFinite(level) ? level : 0;
      publishAudioDebug();
    });
    return () => void off.then((stop) => stop());
  }, [playing, frozen, listen]);

  useEffect(() => {
    if ((!playing && !listen) || frozen || !visible) return;
    return holdSystemMeter();
  }, [playing, frozen, listen, visible]);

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
        if (!motionless && (playing || listen || shown.current > 0.01)) raf = requestAnimationFrame(draw);
        return;
      }
      const dtMs = lastFrame ? Math.min(64, Math.max(1, now - lastFrame)) : FRAME_MS;
      lastFrame = now;
      const wanted = playing || listen ? target.current : 0;
      // Use the real frame time, so a slow overlay still rises and falls at the
      // intended speed instead of turning the decay into a slideshow.
      shown.current = smoothLevel(shown.current, wanted, dtMs);
      debug.frames += 1;
      debug.lastFrameAt = now;
      publishAudioDebug();
      // The ring writes the displayed level, not the raw event, so all five
      // shapes share the same attack and release.
      history.current.push(shown.current);
      time.current += wavePhaseSpeed(shown.current, playing);
      const swell = 0.035 + shown.current * 0.965;
      ctx.clearRect(0, 0, width, height);
      ctx.shadowBlur = 0;

      if (style === "pillars") {
        // The IZUKI pillars, the same shape the phone draws: rounded bars that
        // read the measured history, newest at the middle, with one cheap
        // bloom instead of a shadow per bar.
        const count = Math.max(11, Math.min(44, Math.round(width / 8)));
        const pitch = width / count;
        const barWidth = Math.max(2, Math.min(4.4, pitch * 0.44));
        const floor = Math.max(2, height * 0.05);
        const maxH = height - floor - 2;
        const center = (count - 1) / 2;
        const grad = ctx.createLinearGradient(0, 0, width, 0);
        grad.addColorStop(0, "#67e8f9");
        grad.addColorStop(0.38, "#a78bfa");
        grad.addColorStop(0.7, "#e879f9");
        grad.addColorStop(1, "#67e8f9");
        const clock = motionless ? 0 : time.current;
        ctx.fillStyle = grad;
        for (let i = 0; i < count; i++) {
          const fromCenter = Math.abs(i - center) / Math.max(1, center);
          const taper = 0.58 + 0.42 * Math.cos(fromCenter * Math.PI * 0.5);
          const measured = history.current.sample(1 - fromCenter * 0.6);
          const ripple = 0.05 * Math.sin(i * 1.7 + clock * 2.2) + 0.03 * Math.sin(i * 0.9 - clock * 1.4);
          const target = Math.max(0.04, Math.pow(0.06 + measured * 0.94, 0.62) * taper * (0.95 + ripple));
          const bh = Math.max(floor, target * maxH);
          const x = i * pitch + (pitch - barWidth) / 2;
          const y = mid - bh / 2;
          ctx.globalAlpha = 0.18;
          ctx.beginPath(); ctx.roundRect(x - 1, y - 1, barWidth + 2, bh + 2, barWidth / 2 + 1); ctx.fill();
          ctx.globalAlpha = 0.95;
          ctx.beginPath(); ctx.roundRect(x, y, barWidth, bh, barWidth / 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else if (style === "bars" || style === "mirror") {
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
        // A soft current under the threads: the measured history gives the
        // ribbon weight, so it reads as a wave rather than three thin lines.
        ctx.beginPath();
        for (let x = 0; x <= width; x += 1.5) {
          const taper = Math.sin((x / width) * Math.PI);
          const measured = 0.15 + history.current.sample(x / width) * 0.85;
          const y = mid + Math.sin(x * 0.16 + time.current * 3) * measured * swell * taper * height * 0.45;
          if (x === 0) ctx.moveTo(x, y - height * 0.07 * swell); else ctx.lineTo(x, y - height * 0.07 * swell);
        }
        for (let x = width; x >= 0; x -= 1.5) {
          const taper = Math.sin((x / width) * Math.PI);
          const measured = 0.15 + history.current.sample(x / width) * 0.85;
          const y = mid + Math.sin(x * 0.16 + time.current * 3) * measured * swell * taper * height * 0.45;
          ctx.lineTo(x, y + height * 0.07 * swell);
        }
        ctx.closePath();
        ctx.globalAlpha = 0.17 + shown.current * 0.1;
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.globalAlpha = 1;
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
      if (!motionless && (playing || listen || shown.current > 0.01)) raf = requestAnimationFrame(draw);
    };

    if (motionless) {
      // One honest still frame: the last level is zero on a fresh mount, so
      // reduced motion never invents a swell.
      draw(FRAME_MS);
      return;
    }
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [playing, width, height, style, frozen, visible, listen]);

  return <canvas ref={canvasRef} aria-hidden className="izk-waveform block" style={{ width, height }} />;
}