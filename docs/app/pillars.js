// The IZUKI pillars — the one vertical-bar sound picture.
//
// The phone (docs/app/orb.js), the desktop Island and hold-to-talk cursor
// (src/components/AudioWaveform.tsx, CursorWave.tsx) and the TV all draw this
// file. Geometry, motion, silence and muted behaviour live here once; each
// surface only supplies measured levels and its own canvas.
//
// One quiet ink (the canvas's own text colour unless `ink` is given), no
// gradient, no glow: the look follows the theme and never reads as "AI neon".
// A caller never makes a level: `sample(age)` reads the same measured history
// the orb already has (`age` 0 = the newest moment, 1 = the oldest in the
// window). Nothing is random, and with no sound the bars stand still.

const DEFAULT_INK = "rgba(242,244,248,0.92)";

/**
 * Draw the pillars.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {{
 *   width: number,
 *   height: number,
 *   sample?: (age: number) => number,
 *   bands?: { low: number, mid: number, high: number } | null,
 *   ink?: string,
 *   count?: number,
 *   barWidth?: number,
 *   live?: boolean,
 *   gain?: number,
 *   muted?: boolean,
 *   thinking?: boolean,
 *   reduced?: boolean,
 *   time?: number,
 *   state?: { env?: Float32Array, ink?: string, inkAt?: number },
 * }} o
 */
export function drawPillars(ctx, o) {
  const w = Math.max(0, o.width || 0);
  const h = Math.max(0, o.height || 0);
  if (!w || !h) return;
  ctx.clearRect(0, 0, w, h);
  ctx.globalAlpha = 1;
  const mid = h / 2;
  const state = o.state || (o.state = {});
  const now = o.time || 0;
  // The theme's text colour, read at most once a second (not per frame).
  if (!o.ink && ctx.canvas && typeof getComputedStyle === "function" && !(Math.abs(now - (state.inkAt ?? -9)) < 1)) {
    state.ink = getComputedStyle(ctx.canvas).color;
    state.inkAt = now;
  }
  ctx.fillStyle = o.ink || state.ink || DEFAULT_INK;

  if (o.muted) {
    // Muted replies are their own state: a dim, still rule, never a pretend
    // voice.
    ctx.globalAlpha = 0.34;
    ctx.beginPath();
    ctx.roundRect(0, mid - 1, w, 2, 1);
    ctx.fill();
    ctx.globalAlpha = 1;
    return;
  }

  const live = !!o.live;
  // Narrow strips (the Island, the hold-to-talk chip) get fewer, wider bars:
  // at 44 px, 11 sub-pixel bars collapse into faint dots.
  const autoCount = w < 64 ? Math.max(7, Math.round(w / 6)) : Math.max(11, Math.min(44, Math.round(w / 8)));
  const count = Math.max(3, Math.min(96, o.count || autoCount));
  if (!state.env || state.env.length !== count) state.env = new Float32Array(count);

  const pitch = w / count;
  const barW = Math.max(1.5, Math.min(6, o.barWidth || Math.min(4.4, pitch * 0.44)));
  const floor = Math.max(2, h * 0.05);
  const maxH = Math.max(2, h - floor - 2);
  const center = (count - 1) / 2;
  const clock = o.reduced ? 0 : now;
  const bands = o.bands || null;
  const calm = live ? 1 : 0.5;

  for (let i = 0; i < count; i++) {
    const fromCenter = Math.abs(i - center) / Math.max(1, center);
    const taper = 0.58 + 0.42 * Math.cos(fromCenter * Math.PI * 0.5);
    // Each bar reads its own moment in the same measured history. The pair
    // keeps neighbouring bars from moving as one uniform fence.
    const measured = live && o.sample ? Math.min(1, Math.max(0, o.sample(fromCenter * 0.62) * (o.gain || 1))) : 0;
    const energy = bands
      ? fromCenter < 0.34
        ? bands.high
        : fromCenter < 0.68
          ? bands.mid
          : bands.low
      : 1;
    const spectral = 0.82 + 0.36 * energy;
    let target;
    // Thinking is a real state, so it gets one slow travelling swell.
    if (o.thinking) target = 0.16 + 0.1 * Math.sin(i * 0.55 - clock * 2.6);
    else if (live) target = Math.pow(measured, 0.55) * taper * spectral;
    else target = 0;
    target = Math.max(0.03, target);

    const prev = state.env[i];
    const ease = o.reduced ? 1 : target > prev ? 0.58 : 0.2;
    state.env[i] = prev + (target - prev) * ease;
    const bh = Math.max(floor, state.env[i] * maxH);
    const x = i * pitch + (pitch - barW) / 2;
    const y = mid - bh / 2;
    const rad = barW / 2;

    ctx.globalAlpha = calm;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, bh, rad);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}


/**
 * The voice while you speak: a row of thin bars, each one a real moment of
 * your voice, mirrored above and below a centre line. The newest enters at
 * the right and the row flows left, fading out at the far edge. One quiet ink
 * colour, no glow. Silence is a still row of dots: the row only moves while
 * there is measured sound in it. Nothing here is random — `sample(0)` is the
 * newest measured level, the same one the other waves read.
 */
const voiceState = new WeakMap();
/** Forget a strip's bars, so the next time it shows it starts as still dots. */
export function resetVoice(ctx) { voiceState.delete(ctx); }
/** Seconds per bar: how fast the row flows. */
const VOICE_STEP = 0.07;
/** Below this a bar is a dot (room noise, not a voice). */
const VOICE_QUIET = 0.02;
export function drawVoice(ctx, o) {
  const w = Math.max(0, o.width || 0);
  const h = Math.max(0, o.height || 0);
  if (!w || !h) return;
  ctx.clearRect(0, 0, w, h);
  ctx.globalAlpha = 1;
  const mid = h / 2;
  const ink = o.ink || "rgba(242,244,248,0.92)";

  if (o.muted) {
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.roundRect(0, mid - 1, w, 2, 1);
    ctx.fill();
    ctx.globalAlpha = 1;
    return;
  }

  const pitch = o.pitch || (h < 30 ? 4 : 5.5);
  const barW = Math.max(1.5, pitch * 0.42);
  const count = Math.ceil(w / pitch) + 1;
  const now = o.time || 0;
  const level = o.live && o.sample ? Math.min(1, Math.max(0, o.sample(0) * (o.gain || 1))) : 0;

  let st = voiceState.get(ctx);
  if (!st || st.bars.length !== count) {
    const bars = new Float32Array(count);
    if (st) bars.set(st.bars.subarray(0, Math.min(count, st.bars.length)));
    st = { bars, at: now, peak: 0 };
    voiceState.set(ctx, st);
  }
  st.peak = Math.max(st.peak, level);
  // The row only flows while something in it (or the voice now) is sound:
  // a quiet mic is a still row of dots, never motion without a voice.
  const sounding = st.peak > VOICE_QUIET || st.bars.some((b) => b > VOICE_QUIET);
  if (!sounding || now < st.at) st.at = now;
  let steps = Math.floor((now - st.at) / VOICE_STEP);
  if (steps > count) { st.bars.fill(0); steps = 0; st.at = now; }
  for (; steps > 0; steps--) {
    st.bars.copyWithin(1, 0);
    st.bars[0] = st.peak;
    st.peak = level;
    st.at += VOICE_STEP;
  }
  // Between steps the row glides by a fraction of a bar (held still for reduced motion).
  const glide = o.reduced || !sounding ? 0 : Math.min(1, (now - st.at) / VOICE_STEP);

  const maxH = h * 0.86;
  const fadeTo = w * 0.24;
  ctx.fillStyle = ink;
  for (let i = 0; i < count; i++) {
    const x = w - pitch * (i + 0.5 + glide) - barW / 2;
    if (x + barW < 0) break;
    const lv = st.bars[i];
    const bh = lv > VOICE_QUIET ? Math.max(barW, Math.pow(lv, 0.65) * maxH) : barW;
    // Older bars fade out toward the left edge; the newest edge stays crisp.
    const fade = Math.min(1, Math.max(0, x / fadeTo));
    ctx.globalAlpha = fade * (o.live ? (lv > VOICE_QUIET ? 1 : 0.42) : 0.3);
    ctx.beginPath();
    ctx.roundRect(x, mid - bh / 2, barW, bh, barW / 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
