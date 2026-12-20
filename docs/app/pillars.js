// The IZUKI pillars — the one vertical-bar sound picture.
//
// The phone (docs/app/orb.js), the desktop Island and hold-to-talk cursor
// (src/components/AudioWaveform.tsx, CursorWave.tsx) and the TV all draw this
// file. Geometry, motion, bloom, silence and muted behaviour live here once;
// each surface only supplies measured levels and its own canvas.
//
// A caller never makes a level: `sample(age)` reads the same measured history
// the orb already has (`age` 0 = the newest moment, 1 = the oldest in the
// window). Nothing is random and nothing is drawn when the surface is hidden.

/** The IZUKI gradient, left to right: cyan → violet → magenta → cyan. */
export const PILLAR_COLORS = ["#67e8f9", "#a78bfa", "#e879f9", "#67e8f9"];

/**
 * Draw the pillars.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {{
 *   width: number,
 *   height: number,
 *   sample?: (age: number) => number,
 *   bands?: { low: number, mid: number, high: number } | null,
 *   colors?: string[],
 *   count?: number,
 *   barWidth?: number,
 *   live?: boolean,
 *   gain?: number,
 *   muted?: boolean,
 *   thinking?: boolean,
 *   reduced?: boolean,
 *   time?: number,
 *   state?: { env?: Float32Array },
 * }} o
 */
export function drawPillars(ctx, o) {
  const w = Math.max(0, o.width || 0);
  const h = Math.max(0, o.height || 0);
  if (!w || !h) return;
  ctx.clearRect(0, 0, w, h);
  ctx.globalAlpha = 1;
  const mid = h / 2;

  if (o.muted) {
    // Muted replies are their own state: a dim, still rule, never a pretend
    // voice.
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = "rgba(220,228,245,0.75)";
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
  const state = o.state || (o.state = {});
  if (!state.env || state.env.length !== count) state.env = new Float32Array(count);

  const pitch = w / count;
  const barW = Math.max(1.5, Math.min(6, o.barWidth || Math.min(4.4, pitch * 0.44)));
  const floor = Math.max(2, h * 0.05);
  const maxH = Math.max(2, h - floor - 2);
  const center = (count - 1) / 2;
  const colors = o.colors && o.colors.length >= 2 ? o.colors : PILLAR_COLORS;
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  colors.forEach((col, i) => grad.addColorStop(i / (colors.length - 1), col));
  // The bars always wear the gradient. Setting it only inside the bloom block
  // below left short strips (no bloom under 24 px high or 80 px wide) painted
  // in the canvas's default black, so the chat's live waveform looked empty.
  ctx.fillStyle = grad;
  const clock = o.reduced ? 0 : o.time || 0;
  const bands = o.bands || null;
  const bloom = !o.reduced && h >= 24 && w >= 80;
  const calm = live ? 1 : 0.72;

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
    const ripple = 0.05 * Math.sin(i * 1.7 + clock * 2.2) + 0.03 * Math.sin(i * 0.9 - clock * 1.4);
    let target;
    if (o.thinking) target = 0.16 + 0.1 * Math.sin(i * 0.55 - clock * 2.6);
    else if (live) target = Math.max(0.05, Math.pow(Math.max(0, measured), 0.55) * taper * spectral * (0.95 + ripple));
    else target = 0.07 + 0.04 * Math.sin(i * 0.4 + clock * 0.8);
    target = Math.max(0.03, target);

    const prev = state.env[i];
    const ease = o.reduced ? 1 : target > prev ? 0.58 : 0.2;
    state.env[i] = prev + (target - prev) * ease;
    const bh = Math.max(floor, state.env[i] * maxH);
    const x = i * pitch + (pitch - barW) / 2;
    const y = mid - bh / 2;
    const rad = barW / 2;

    if (bloom) {
      // One wider, transparent copy is the bloom: cheaper than a shadow per
      // bar, and skipped entirely on the 16 px strips where it cannot show.
      ctx.globalAlpha = calm * 0.18;
      ctx.beginPath();
      ctx.roundRect(x - 1, y - 1, barW + 2, bh + 2, rad + 1);
      ctx.fill();
    }
    ctx.globalAlpha = calm;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, bh, rad);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
