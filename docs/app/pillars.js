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


/**
 * The IZUKI flow: strands of light with bright beads riding them, drawn from
 * the measured history across the width. Shape and brightness come from the
 * voice; the beads' travel comes from time and speeds up with real sound.
 * Reduced motion holds the beads still and keeps the shape. Nothing here is
 * random — pass the same measured `sample` the bars read.
 */
const flowState = new WeakMap();
export function drawFlow(ctx, o) {
  const w = Math.max(0, o.width || 0);
  const h = Math.max(0, o.height || 0);
  if (!w || !h) return;
  ctx.clearRect(0, 0, w, h);
  ctx.globalAlpha = 1;

  if (o.muted) {
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = "rgba(220,228,245,0.75)";
    ctx.beginPath();
    ctx.roundRect(0, h / 2 - 1, w, 2, 1);
    ctx.fill();
    ctx.globalAlpha = 1;
    return;
  }

  const live = !!o.live;
  const gain = o.gain || 1;
  const read = live && o.sample ? o.sample : () => 0;
  const measure = (age) => Math.min(1, Math.max(0, read(age) * gain));
  const colors = o.colors && o.colors.length >= 2 ? o.colors : PILLAR_COLORS;
  const energy = measure(0);
  // Motion is accumulated per canvas and only while there is measured sound:
  // a silent mic holds still (no fake motion), and a level change only changes
  // the speed from here on instead of jumping every bead to a new place.
  const now = o.time || 0;
  let st = flowState.get(ctx);
  if (!st) flowState.set(ctx, (st = { at: now, flow: 0, travel: 0 }));
  const dt = Math.min(0.1, Math.max(0, now - st.at));
  st.at = now;
  if (!o.reduced && energy > 0.02) {
    st.flow += dt * Math.min(1, energy * 3);
    st.travel += dt * (0.02 + energy * 0.6);
  }
  const clock = o.reduced ? 0 : st.flow;
  const mid = h / 2;
  const lanes = 5;
  const gap = Math.max(3, h * 0.105);

  // The height of one strand at x: a slow river bend plus the measured voice's
  // swell, both fading to the edges so the strands enter and leave the box.
  const yAt = (lane, x) => {
    const p = w > 0 ? x / w : 0;
    const taper = Math.sin(p * Math.PI);
    const measured = measure(p * 0.84); // left is newest, right is older
    const bend = Math.sin(p * Math.PI * 2.15 + clock * (0.35 + lane * 0.12) + lane * 1.31);
    const swell = Math.pow(measured, 0.78) * (0.68 + 0.32 * Math.sin(p * Math.PI * 3.4 + lane * 2.05 + clock * 0.8));
    const amp = h * (0.035 + 0.34 * swell) * taper;
    return mid + (lane - (lanes - 1) / 2) * gap + bend * amp * 0.66;
  };

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  colors.forEach((col, i) => grad.addColorStop(i / Math.max(1, colors.length - 1), col));

  // The body: a soft band between the outer strands, so the flow has weight.
  ctx.beginPath();
  for (let x = 0; x <= w; x += 4) { const y = yAt(0, x) - h * 0.025; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  for (let x = w; x >= 0; x -= 4) ctx.lineTo(x, yAt(lanes - 1, x) + h * 0.025);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.10 + energy * 0.20;
  ctx.fill();

  // The strands: fine hairlines; the middle lanes are a little brighter.
  for (let lane = 0; lane < lanes; lane++) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) { const y = yAt(lane, x); if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    const centre = Math.abs(lane - (lanes - 1) / 2) < 0.6;
    ctx.strokeStyle = lane === 0 || lane === lanes - 1 ? grad : colors[lane % colors.length];
    ctx.globalAlpha = (centre ? 0.85 : 0.40) * (0.5 + energy * 0.5);
    ctx.lineWidth = centre ? 1.7 : 1.1;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  // Beads of light ride each strand: they brighten and swell with the voice,
  // and travel faster when it is louder. A short tail behind each reads as motion.
  const perLane = Math.max(5, Math.min(14, Math.round(w / 46)));
  for (let lane = 0; lane < lanes; lane++) {
    const dir = lane % 2 ? -1 : 1;
    for (let i = 0; i < perLane; i++) {
      const seed = (((i + lane * 0.37 + 0.5) / perLane) % 1 + 1) % 1;
      const travel = st.travel;
      const u = o.reduced ? seed : ((seed + dir * travel) % 1 + 1) % 1;
      const x = u * w;
      const y = yAt(lane, x);
      const edge = Math.pow(Math.sin(u * Math.PI), 0.6);
      const measured = measure(u * 0.84);
      const glow = (0.22 + measured * 0.78) * (0.35 + 0.65 * edge);
      const size = 1.05 + measured * 1.85;
      const col = colors[lane % colors.length];
      if (!o.reduced) {
        const tail = Math.max(4, Math.min(18, size * 5.5));
        ctx.beginPath();
        for (let k = 0; k <= 4; k++) {
          const tx = x - dir * tail * (k / 4);
          if (tx < 0 || tx > w) continue;
          const ty = yAt(lane, tx);
          if (k === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
        }
        ctx.strokeStyle = col;
        ctx.globalAlpha = glow * 0.40;
        ctx.lineWidth = Math.max(1, size * 0.8);
        ctx.lineCap = "round";
        ctx.stroke();
      }
      ctx.globalAlpha = glow * 0.22;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, y, size * 2.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = Math.min(1, glow * 1.1);
      ctx.fillStyle = "rgba(255,255,255,0.94)";
      ctx.beginPath();
      ctx.arc(x, y, size * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
