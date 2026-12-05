// The liquid orb — the same one as Izuki on the PC (src/components/VoiceSphere.tsx):
// wave-blobs of flowing colour screened together, drifting all the time and
// rippling with sound. Cool blue listening, violet thinking, warm
// pink-cyan-green talking.
//
//   IzukiOrb.add(canvas)      draw an orb in this canvas (any number of them)
//   IzukiOrb.mode("listening") idle | listening | thinking | speaking
//   IzukiOrb.level(0.4, "mic") a live sound level, 0..1 — "mic" or "voice"
//   IzukiOrb.wave(canvas)     a flowing ribbon that follows the same level
//   IzukiOrb.kick(0.6)        a word event (it just wakes the loop)
//
// All orbs share one animation loop, which only runs while one is on screen
// and the page is visible — and slows down when nothing is happening.
(() => {
  "use strict";
  let material, motionModule, physics;
  Promise.all([import('./water-orb.js'), import('./orb-materials.js'), import('./orb-motion.js'), import('./glass-orb.js')]).then(([water, looks, motion, glass]) => {
    material = { ...water, ...looks, ...glass }; motionModule=motion; physics=motion.createOrbMotion(); wake();
  }).catch(() => {});
  let response = 1, audioTrack = null, audioGeneration = 0;
  try { const value=Number(localStorage.getItem('izuki.orbResponse') || 1); if(Number.isFinite(value)) response=Math.max(.5,Math.min(1.5,value)); } catch {}
  const PALETTES = {
    idle:      { colors: ["99,102,241", "34,211,238", "139,92,246", "56,189,248"], glow: "99,102,241", spin: 0.25 },
    listening: { colors: ["6,182,212", "10,132,255", "99,102,241", "34,211,238"], glow: "14,165,233", spin: 0.45 },
    thinking:  { colors: ["147,51,234", "79,70,229", "219,39,119", "124,58,237"], glow: "139,92,246", spin: 1.3 },
    speaking:  { colors: ["236,72,153", "6,182,212", "16,185,129", "139,92,246"], glow: "217,70,239", spin: 0.7 },
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const orbs = new Set();
  let style = "liquid";
  // The orb styles there are; a 3D face is "model:<id>". The old drawn faces
  // (holo3d, avatar) became real 3D models.
  const STYLES = ["liquid", "ferrofluid", "dew", "ripple", "constellation", "particles", "face", "ferro"];
  const known = (v) => {
    v = String(v || "");
    if (v === "holo3d") return "model:holo-female";
    if (v === "avatar") return "model:lightskin-female";
    return STYLES.includes(v) || v === "toon" || /^toon:[a-z0-9]{1,24}$/i.test(v) || /^model:[a-z0-9-]{1,40}$/i.test(v) ? v : "liquid";
  };
  try { style = known(localStorage.getItem("izuki.orbStyle") || "liquid"); } catch {}
  // ---- one shared sound picture -----------------------------------------
  // "auto" reads the surface: compact strips (chat, calls, the Island) get the
  // rounded IZUKI pillars; a large showcase canvas keeps the flowing current.
  // A person can pin one look for every surface in Settings. Every attached
  // canvas shares this module's measurement, history and single animation
  // loop, so a new screen inherits the picture instead of copying the code.
  const LOOKS = ["auto", "bars", "current", "minimal", "off"];
  let waveLook = "auto";
  try { const saved = localStorage.getItem("izuki.waveLook"); if (LOOKS.includes(saved)) waveLook = saved; } catch {}
  let muted = false;
  // Real band energy when the capture offers it (the call meter does). When it
  // doesn't, the bars use the measured level alone — never a random number.
  const band = { low: 0.5, mid: 0.5, high: 0.5, at: { low: 0, mid: 0, high: 0 } };
  const bandNow = (name, now) => (now - band.at[name] <= 500 ? band[name] : 0.5);
  let mode = "idle", level = 0, t = 0, turn = 0, last = performance.now(), raf = 0, frame = 0;
  // The two live sources are kept apart: the microphone moves the orb while
  // the person talks, and Izuki's own voice (the decoded reply WAV, or the
  // phone's TTS output meter) moves it while Izuki talks. One never stands in
  // for the other, and neither is invented when a source cannot be measured.
  const heard = { mic: 0, voice: 0, micAt: 0, voiceAt: 0 };
  // Event counters for the development diagnostics (?audio-debug). They are
  // numbers, never audio: nothing is buffered, recorded or transmitted.
  let micEvents = 0, voiceEvents = 0;
  const history = new Float32Array(72);
  let historyAt = 0;
  const ribbons = new Set();
  const clampLevel = (v) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
  const fresh = (v, at, now, ms = 500) => now - at <= ms ? v : 0;
  /** Fast attack, gentle release: speech starts at once and settles smoothly. */
  const stepLevel = (prev, next, dt) => {
    const from = clampLevel(prev), to = clampLevel(next);
    const rate = to > from ? 30 : 7;
    return from + (to - from) * (1 - Math.exp(-Math.max(0, Math.min(.05, dt)) * rate));
  };
  /** What should move the orb now. `measured` is the reply WAV envelope. */
  const soundFor = (m, measured, now) => {
    if (m === "listening") return fresh(heard.mic, heard.micAt, now);
    if (m === "speaking") return Math.max(clampLevel(measured), fresh(heard.voice, heard.voiceAt, now));
    return 0;
  };
  // Small and testable; no DOM and no audio API lives in these rules.
  window.IzukiAudio = { clampLevel, stepLevel, soundFor };
  const parse = (col) => col.split(",").map(Number);
  let mix = PALETTES.idle.colors.map(parse), glowMix = parse(PALETTES.idle.glow);
  const rgba = (rgb, a) => `rgba(${rgb.map(Math.round).join(",")},${a})`;

  function fit(o) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = Math.round(o.canvas.clientWidth || o.canvas.width || 100);
    if (size === o.size && o.dpr === dpr) return;
    o.size = size; o.dpr = dpr;
    for (const c of [o.canvas, o.scratch]) { c.width = size * dpr; c.height = size * dpr; }
    o.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    o.lx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // The 3D faces (holo3d, avatar) need a steady 30 fps even at rest — blinks and
  // breathing at 12 fps look like a slideshow.
  const isFace = (s) => typeof s === "string" && (s.startsWith("model:") || s === "toon" || s.startsWith("toon:"));
  /** What Izuki is saying right now: a 2D character's mouth and hands follow it. */
  let sayNow = null;
  // The saved look, read once a second rather than parsed every frame.
  let faceCache = {}, faceAt = 0;
  const savedFace = (now, s) => {
    if (now - faceAt > 1000) { faceCache = {}; faceAt = now; }
    if (!faceCache[s]) faceCache[s] = material.faceFromStorage ? material.faceFromStorage(s) : {};
    return faceCache[s];
  };

  const visible = (o) => { const r=o.canvas.getBoundingClientRect();return o.canvas.isConnected && r.width>0 && r.height>0 && r.bottom>0 && r.top<innerHeight; };
  /** Which picture a surface shows now. Nothing is drawn for "off". */
  const resolveLook = (r) => {
    if (r?.look && r.look !== "auto") return r.look;
    if (waveLook !== "auto") return waveLook;
    const h = r ? r.h || r.canvas.clientHeight || 0 : 0;
    return h >= 90 ? "current" : "bars";
  };

  function visualState(o) {
    if (!o.preview || !o.physics) return { level, t, turn, mix, glowMix };
    const pal=PALETTES[o.preview.mode] || PALETTES.idle;
    return { level:o.physics.energy, t:reduced?0:o.physics.time, turn:reduced?0:o.physics.time*pal.spin,
      mix:pal.colors.map(parse), glowMix:parse(pal.glow) };
  }

  // The person's own orb colour (Settings → Your orb), when they picked one.
  // It is applied to the finished orb rather than to each palette, so it works
  // for every style — glass, water, galaxy, a 2D character or a 3D face — and
  // in every state, resting, listening, thinking, talking or blinking.
  let tint = null;
  const hexRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  try { const saved = localStorage.getItem("izuki.orbTint") || ""; if (/^#[0-9a-f]{6}$/i.test(saved)) tint = hexRgb(saved); } catch {}
  function tintOver(ctx, size) {
    if (!tint) return;
    ctx.save();
    // "color" takes the hue and keeps the orb's own light and shade.
    ctx.globalCompositeOperation = "color";
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = `rgb(${tint.join(",")})`;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();
  }
  function paint(o, now) {
    fit(o);
    const { ctx, lx, size: SIZE } = o;
    const { level, t, turn, mix, glowMix } = visualState(o);
    if (!SIZE) return;
    // Small orbs (the talk button) get fewer points — they're tiny anyway.
    const small = SIZE < 90;
    const c = SIZE / 2;
    const R = SIZE * (small ? 0.4 : 0.3) * (1 + level * 0.16 + 0.015 * Math.sin(now / 900));
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, SIZE, SIZE);

    const selectedStyle = o.preview ? o.preview.style : style;
    const state = o.preview ? o.physics : physics;
    if (selectedStyle !== 'liquid' && material && state) {
      // The realistic GPU look first; the 2D drawers if this phone can't.
      const face = isFace(selectedStyle) ? { ...savedFace(now, selectedStyle), poke: o.poke, say: sayNow } : null;
      const smile = (o.preview ? o.preview.mode : mode) === "speaking" ? 0.4 : 0;
      if (material.drawGlassOrb && material.drawGlassOrb(ctx, SIZE, selectedStyle, reduced ? 0 : state.time, state.energy, state.waiting || 0, smile, face)) return tintOver(ctx, SIZE);
      if (selectedStyle === 'ferrofluid' || selectedStyle === 'dew') material.drawWaterOrb(ctx,SIZE,state.time,state.energy,0,(o.preview?.mode || mode)==='thinking',state);
      else (selectedStyle === 'ripple' ? material.drawRippleOrb : material.drawConstellationOrb)(ctx,SIZE,reduced?0:state.time,state.energy);
      return tintOver(ctx, SIZE);
    }

    if (!small) {
      const halo = ctx.createRadialGradient(c, c, R * 0.4, c, c, SIZE / 2);
      halo.addColorStop(0, rgba(glowMix, 0.42 + level * 0.38));
      halo.addColorStop(0.55, rgba(mix[Math.abs(Math.floor(turn / 1.5)) % 4] || mix[0], 0.1 + level * 0.12));
      halo.addColorStop(1, rgba(glowMix, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, SIZE, SIZE);
    }

    const body = ctx.createRadialGradient(c, c + R * 0.2, R * 0.1, c, c, R * 1.05);
    body.addColorStop(0, rgba(mix[1], 0.16));
    body.addColorStop(1, "rgba(4,8,22,0.78)");
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(c, c, R * 0.97, 0, Math.PI * 2); ctx.fill();

    ctx.globalCompositeOperation = "screen";
    const points = small ? 48 : 120;
    for (let layer = 0; layer < 3; layer++) {
      const phase = layer * 2.1, amp = 0.05 + level * 0.2, scale = 0.86 + layer * 0.08;
      lx.globalCompositeOperation = "source-over";
      lx.clearRect(0, 0, SIZE, SIZE);
      lx.beginPath();
      for (let i = 0; i <= points; i++) {
        const a = (i / points) * Math.PI * 2;
        const wave = Math.sin(a * 2 + t * 1.3 + phase) * 0.5 + Math.sin(a * 3 - t * 1.9 + phase * 1.7) * 0.35
          + Math.sin(a * 5 + t * 2.7 - phase) * 0.25 * (0.3 + level * 1.4) + Math.sin(a * 8 - t * 3.4 + phase) * 0.12 * level;
        const r = R * scale * (1 + amp * wave);
        const x = c + Math.cos(a) * r, y = c + Math.sin(a) * r;
        if (i === 0) lx.moveTo(x, y); else lx.lineTo(x, y);
      }
      lx.closePath();
      const ox = Math.cos(t * 0.7 + phase) * R * 0.16, oy = Math.sin(t * 0.9 + phase) * R * 0.16;
      const dir = layer === 1 ? -1 : 1;
      let flow;
      if (lx.createConicGradient) {
        flow = lx.createConicGradient(turn * dir * (0.8 + layer * 0.25) + phase, c + ox, c + oy);
        for (let k = 0; k <= 4; k++) flow.addColorStop(k / 4, rgba(mix[(k + layer) % 4], 0.78));
      } else {
        flow = lx.createLinearGradient(c - R, c - R, c + R, c + R);
        for (let k = 0; k <= 3; k++) flow.addColorStop(k / 3, rgba(mix[(k + layer) % 4], 0.78));
      }
      lx.fillStyle = flow; lx.fill();
      lx.strokeStyle = rgba(mix[(layer + 2) % 4], 0.35 + level * 0.5); lx.lineWidth = 1.3; lx.stroke();
      lx.globalCompositeOperation = "destination-out";
      const clear = lx.createRadialGradient(c + ox, c + oy, 0, c + ox, c + oy, R * scale * 1.1);
      clear.addColorStop(0, "rgba(0,0,0,0.97)"); clear.addColorStop(0.6, "rgba(0,0,0,0.85)");
      clear.addColorStop(0.88, "rgba(0,0,0,0.3)"); clear.addColorStop(1, "rgba(0,0,0,0)");
      lx.fillStyle = clear; lx.fillRect(0, 0, SIZE, SIZE);
      ctx.drawImage(o.scratch, 0, 0, SIZE, SIZE);
    }
    if (!small) {
      for (let k = 0; k < 3; k++) {
        const rr = R * (0.35 + k * 0.18 + 0.05 * Math.sin(t * 0.8 + k));
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * Math.PI * 2;
          const r = rr * (1 + (0.08 + level * 0.12) * Math.sin(a * (3 + k) + t * (1.2 + k * 0.5)));
          const x = c + Math.cos(a) * r, y = c + Math.sin(a) * r * 0.92;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(255,255,255,${0.06 + level * 0.12})`; ctx.lineWidth = 1; ctx.stroke();
      }
    }
    const core = ctx.createRadialGradient(c, c, 0, c, c, R * (0.45 + level * 0.35));
    core.addColorStop(0, `rgba(255,255,255,${0.03 + level * 0.22})`);
    core.addColorStop(0.5, rgba(mix[0], 0.1 + level * 0.22));
    core.addColorStop(1, rgba(mix[0], 0));
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    const hl = ctx.createRadialGradient(c - R * 0.38, c - R * 0.42, 0, c - R * 0.38, c - R * 0.42, R * 0.55);
    hl.addColorStop(0, "rgba(255,255,255,0.3)"); hl.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(c, c, R * 0.98, 0, Math.PI * 2); ctx.fill();
    if (ctx.createConicGradient) {
      const rim = ctx.createConicGradient(-turn * 1.4, c, c);
      for (let k = 0; k <= 4; k++) rim.addColorStop(k / 4, rgba(mix[k % 4], 0.35 + level * 0.45));
      ctx.strokeStyle = rim; ctx.lineWidth = 1.4 + level * 1.6; ctx.stroke();
    }
    tintOver(ctx, SIZE);
  }

  function tick(now) {
    raf = 0;
    // An orb whose screen was taken away (the home screen redraws) is dropped.
    for (const o of orbs) {
      if (o.canvas.isConnected) o.seen = true;
      else if (o.seen) { o.observer?.disconnect(); orbs.delete(o); }
    }
    for (const r of ribbons) if (!r.canvas.isConnected) ribbons.delete(r);
    const shown = [...orbs].filter(visible);
    // A ribbon only costs frames while it is really on screen. The chat's
    // current is `height: 0` whenever no voice turn is running, so counting
    // its width alone kept the whole orb loop awake at 30 fps on Home and in
    // every chat. A collapsed or scrolled-away ribbon sleeps until it is shown
    // again; `.live` changes the level/mode, and those wake the loop.
    const viewport = window.innerHeight || 0;
    const flowing = [...ribbons].filter((r) => {
      if (!r.canvas.isConnected) return false;
      if (resolveLook(r) === "off") return false;
      const box = r.canvas.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && box.bottom > 0 && (!viewport || box.top < viewport);
    });
    if ((!shown.length && !flowing.length) || document.hidden) return; // woken again by add/mode/visibility
    raf = requestAnimationFrame(tick);
    // Resting: half the frames are plenty (and kinder to the battery).
    const steady = shown.some((o) => o.preview || isFace(o.preview ? o.preview.style : style));
    if (now - last < (reduced ? 150 : mode === "idle" && !steady ? 80 : 33)) return;
    frame += 1;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const pal = PALETTES[mode] || PALETTES.idle;
    const measured = audioTrack && !audioTrack.player.paused && !audioTrack.player.ended ? (audioTrack.envelope.levels[Math.floor(audioTrack.player.currentTime*audioTrack.envelope.rate)] || 0) : 0;
    const sound = soundFor(mode, measured, now);
    const goal = mode === "thinking" ? 0.22 + 0.08 * Math.sin(now / 380) : mode === "idle" ? 0.04 : sound;
    if(physics) motionModule.stepOrbMotion(physics,dt,reduced?0:mode==='thinking'?0:sound,reduced?'idle':mode,response);
    // The silent Orb Studio preview is not a microphone: it uses a calm
    // demonstration level, never a pretend syllable-by-syllable amplitude.
    for(const o of shown) if(o.preview && motionModule) {
      o.physics ||= motionModule.createOrbMotion();
      const m=o.preview.mode, demo=m==='speaking'?0.28:0;
      motionModule.stepOrbMotion(o.physics,dt,reduced?0:demo,reduced?'idle':m,response);
    }
    level = stepLevel(level, goal, dt);
    history[historyAt++ % history.length] = level;
    // The glowing screen edges swell with the same measured sound (edge-glow.js).
    if (mode !== "idle") window.IzukiEdge?.level(level);
    const pace = reduced ? 0.25 : 1;
    t += dt * pace * (mode === "thinking" ? 1.6 : 1 + level * 2.2);
    turn += dt * pace * (pal.spin + level * 1.2);
    const ease = (from, to) => from.map((v, i) => v + (Number(to.split(",")[i]) - v) * 0.06);
    mix = mix.map((col, i) => ease(col, pal.colors[i]));
    glowMix = ease(glowMix, pal.glow);
    for (const o of shown) paint(o, now);
    for (const r of flowing) paintWave(r, now);
  }

  /** Keep a ribbon canvas sharp without paying for a 3x buffer on a phone. */
  function fitRibbon(r) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.canvas.clientWidth || r.canvas.width || 1));
    const h = Math.max(1, Math.round(r.canvas.clientHeight || r.canvas.height || 1));
    if (w === r.w && h === r.h && dpr === r.dpr) return;
    r.w = w; r.h = h; r.dpr = dpr;
    r.canvas.width = Math.round(w * dpr); r.canvas.height = Math.round(h * dpr);
    r.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * The IZUKI pillars: rounded vertical bars that rise and fall with the
   * measured level. The newest sound is at the middle and each step outward
   * reads a little further back in the same history, so the row looks like
   * sound spreading from the speaker. Real band energy (when the capture
   * gives it) tilts the outer, middle and centre bars; with no bands the
   * measured level alone still drives every bar. Nothing here is random.
   */
  function paintBars(r, now) {
    fitRibbon(r);
    const { ctx, w, h } = r;
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const mid = h / 2;
    if (muted && mode === "speaking") {
      // Muted replies are their own state: a dim, still rule, never a pretend
      // voice. Listening while muted still shows the person's real microphone.
      ctx.globalAlpha = 0.34;
      ctx.fillStyle = "rgba(220,228,245,0.75)";
      ctx.beginPath(); ctx.roundRect(0, mid - 1, w, 2, 1); ctx.fill();
      ctx.globalAlpha = 1;
      return;
    }
    const live = mode === "listening" || mode === "speaking";
    const count = Math.max(11, Math.min(44, Math.round(w / 8)));
    if (!r.env || r.env.length !== count) r.env = new Float32Array(count);
    const pitch = w / count;
    const barW = Math.max(2, Math.min(4.4, pitch * 0.44));
    const floor = Math.max(2, h * 0.05);
    const maxH = h - floor - 2;
    const center = (count - 1) / 2;
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    [mix[1], mix[0], mix[3], mix[2]].forEach((col, i) => grad.addColorStop(i / 3, rgba(col, 0.93)));
    const clock = reduced ? 0 : t;
    for (let i = 0; i < count; i++) {
      const fromCenter = Math.abs(i - center) / Math.max(1, center);
      const taper = 0.58 + 0.42 * Math.cos(fromCenter * Math.PI * 0.5);
      // Each bar reads its own moment in the same measured history; the pair
      // keeps neighbouring bars from moving as one uniform fence.
      const at = (historyAt - 1 - Math.round(fromCenter * 30) + history.length * 2) % history.length;
      const earlier = (at - 3 + history.length) % history.length;
      const measured = live ? Math.max(history[at], history[earlier] * 0.85) : 0;
      const energy = fromCenter < 0.34 ? bandNow("high", now) : fromCenter < 0.68 ? bandNow("mid", now) : bandNow("low", now);
      const spectral = 0.82 + 0.36 * energy;
      const ripple = 0.05 * Math.sin(i * 1.7 + clock * 2.2) + 0.03 * Math.sin(i * 0.9 - clock * 1.4);
      let target;
      if (mode === "thinking") target = 0.16 + 0.1 * Math.sin(i * 0.55 - clock * 2.6);
      else if (live) target = Math.max(0.05, Math.pow(measured, 0.62) * taper * spectral * (0.95 + ripple));
      else target = 0.07 + 0.04 * Math.sin(i * 0.4 + clock * 0.8);
      target = Math.max(0.03, target);
      const prev = r.env[i];
      const ease = reduced ? 1 : target > prev ? 0.58 : 0.2;
      r.env[i] = prev + (target - prev) * ease;
      const bh = Math.max(floor, r.env[i] * maxH);
      const x = i * pitch + (pitch - barW) / 2;
      const y = mid - bh / 2;
      const rad = barW / 2;
      const calm = live ? 1 : 0.72;
      // One wider, transparent copy is the bloom: cheaper than a shadow per bar.
      ctx.globalAlpha = calm * 0.18;
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.roundRect(x - 1, y - 1, barW + 2, bh + 2, rad + 1); ctx.fill();
      ctx.globalAlpha = calm;
      ctx.beginPath(); ctx.roundRect(x, y, barW, bh, rad); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /** Minimal: one measured line, no bloom. For people who want the calmest option. */
  function paintMinimal(r) {
    fitRibbon(r);
    const { ctx, w, h } = r;
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const mid = h / 2;
    const live = mode === "listening" || mode === "speaking";
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    [mix[1], mix[0], mix[2]].forEach((col, i) => grad.addColorStop(i / 2, rgba(col, 0.9)));
    ctx.strokeStyle = grad;
    ctx.lineWidth = Math.max(1.6, Math.min(2.4, h * 0.05));
    ctx.lineCap = "round";
    ctx.globalAlpha = muted && mode === "speaking" ? 0.32 : live ? 0.95 : 0.6;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const p = x / w;
      const at = (historyAt - 1 - Math.round(p * 30) + history.length * 2) % history.length;
      const lvl = live ? history[at] : 0.035;
      const sway = reduced ? 0 : Math.sin(p * Math.PI * 2.4 + t * 1.4) * 0.28;
      const y = mid + (Math.pow(lvl, 0.7) * (0.55 + sway) - 0.03) * h * 0.82 * Math.sin(p * Math.PI);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function paintWave(r, now) {
    const kind = resolveLook(r);
    if (kind === "bars") paintBars(r, now);
    else if (kind === "minimal") paintMinimal(r);
    else paintRibbon(r, now);
  }

  /**
   * Izuki's current: a few translucent strands of the state's own colours
   * flowing through the history of the measured level. The shape comes from
   * the voice, the travel comes from time; there is no random sample in it.
   */
  function paintRibbon(r, now) {
    fitRibbon(r);
    const { ctx, w, h } = r;
    if (!w || !h) return;
    const colors = mix.map((rgb) => `rgb(${rgb.map(Math.round).join(",")})`);
    const mid = h * 0.52;
    const still = reduced;
    const span = Math.max(1, w);
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    for (let i = 0; i < colors.length; i++) grad.addColorStop(i / Math.max(1, colors.length - 1), colors[i]);
    // One measured strand: the lagging level history is the shape, the slow
    // sine is the river's travel. Reduced motion stops the travel but keeps
    // the shape, so a quiet moment is a calm curve, not a dead straight line.
    const strand = (x, layer) => {
      const p = x / span;
      const lag = layer * 5;
      const at = (historyAt - 1 - Math.floor(p * 34) - lag + history.length * 2) % history.length;
      const taper = Math.sin(p * Math.PI);
      const travel = still ? Math.sin(p * Math.PI * 2.2 + layer * 1.8) : Math.sin(p * Math.PI * 2.2 + t * (0.9 + layer * .22) + layer * 1.8);
      return mid + (h * 0.09 * travel + history[at] * h * 0.56 * Math.sin(p * Math.PI * 1.15 + layer)) * taper + (layer - 1) * h * 0.055;
    };
    // The body of the current: a filled band between the outer strands, so a
    // voice reads as a wave with weight rather than a few thin lines.
    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) ctx.lineTo(x, strand(x, 0) - h * 0.03);
    for (let x = w; x >= 0; x -= 3) ctx.lineTo(x, strand(x, 2) + h * 0.03);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.58;
    ctx.shadowColor = colors[0];
    ctx.shadowBlur = 14;
    ctx.fill();
    ctx.shadowBlur = 0;
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const y = strand(x, layer);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = layer === 0 ? grad : colors[(layer + mode.length) % colors.length];
      ctx.globalAlpha = 0.9 - layer * 0.2;
      ctx.lineWidth = layer === 0 ? 3 : 1.6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowColor = colors[layer % colors.length];
      ctx.shadowBlur = layer === 0 ? 6 : 0;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    // The bright thread is the measured centre, so the eye can see the voice
    // in the middle of the current rather than a decorative loop.
    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const p = x / span;
      const at = (historyAt - 1 - Math.floor(p * 34) + history.length * 2) % history.length;
      const taper = Math.sin(p * Math.PI);
      const travel = still ? Math.sin(p * Math.PI * 2.2) : Math.sin(p * Math.PI * 2.2 + t * 1.1);
      const y = mid + (h * 0.05 * travel + history[at] * h * 0.38) * taper;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "rgba(255,255,255,.4)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function wake() {
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function kick() { wake(); }

  document.addEventListener("visibilitychange", wake);
  addEventListener("resize", wake);
  document.addEventListener('scroll', wake, { capture:true, passive:true });

  window.IzukiOrb = {
    response(value) { response=Number.isFinite(value)?Math.max(.5,Math.min(1.5,value)):1; try{localStorage.setItem('izuki.orbResponse',String(response));}catch{} wake(); },
    preview(canvas, selectedStyle, selectedMode) { const o=[...orbs].find(o=>o.canvas===canvas); if(o) o.preview={style:selectedStyle,mode:selectedMode}; wake(); },
    trackAudio(player,url) {
      const generation=++audioGeneration; audioTrack=null;
      // Only the local WAV already generated for this reply; no extra API call.
      if(!String(url).startsWith('blob:'))return;
      fetch(url).then(r=>r.arrayBuffer()).then(buffer=>{const envelope=motionModule?.waveEnvelope(buffer);if(generation===audioGeneration&&envelope)audioTrack={player,envelope};}).catch(()=>{});
    },
    /** The person's own orb colour ("#rrggbb", or "" for Izuki's own), applied to every orb and every state. */
    tint(value) {
      const v = String(value || "");
      tint = /^#[0-9a-f]{6}$/i.test(v) ? hexRgb(v) : null;
      try { tint ? localStorage.setItem("izuki.orbTint", v) : localStorage.removeItem("izuki.orbTint"); } catch {}
      wake();
    },
    /** The 3D face's look changed (setup saved it): show it now. */
    face() { faceCache = {}; wake(); },
    /** The words being said now (each piece of a reply as it starts). */
    say(text) { sayNow = text ? { text: String(text) } : null; wake(); },
    style(value) {
      style = known(value);
      try { localStorage.setItem("izuki.orbStyle", style); } catch {}
      wake();
    },
    /** Attach a sound surface. `look` may pin bars/current/minimal/off for this canvas. */
    wave(canvas, lookAt) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return canvas;
      ribbons.add({ canvas, ctx, w: 0, h: 0, dpr: 0, look: LOOKS.includes(lookAt) ? lookAt : "auto" });
      wake();
      return canvas;
    },
    /** Every attached surface follows one look: auto, bars, current, minimal or off. */
    look(value) {
      const v = String(value || "");
      waveLook = LOOKS.includes(v) ? v : "auto";
      try { localStorage.setItem("izuki.waveLook", waveLook); } catch {}
      for (const r of ribbons) {
        r.env = null; // a look change starts from a clean bar envelope
        if (resolveLook(r) === "off") { fitRibbon(r); r.ctx.clearRect(0, 0, r.w, r.h); }
      }
      wake();
    },
    /** Muted is a state, not silence: the picture says so instead of pretending. */
    mute(on) { muted = !!on; wake(); },
    /** Real band energy (0..1 each), from the capture that is already running. */
    bands(next) {
      if (!next) return;
      const now = performance.now();
      for (const k of ["low", "mid", "high"]) {
        const v = Number(next[k]);
        if (Number.isFinite(v)) { band[k] = Math.max(0, Math.min(1, v)); band.at[k] = now; }
      }
      wake();
    },
    add(canvas) {
      const scratch = document.createElement("canvas");
      const o = { canvas, scratch, ctx: canvas.getContext("2d"), lx: scratch.getContext("2d"), size: 0, dpr: 0 };
      orbs.add(o);
      wake();
      // A quick tap (not a drag or a hold) pokes the 3D face: it reacts.
      let down = null;
      canvas.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY, at: performance.now() }; }, { passive: true });
      canvas.addEventListener("pointerup", (e) => {
        if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && performance.now() - down.at < 350) { o.poke = Date.now(); wake(); }
        down = null;
      }, { passive: true });
      // A canvas that just appeared (a screen opening) starts the loop too.
      if (window.ResizeObserver) { o.observer=new ResizeObserver(wake);o.observer.observe(canvas); }
      return canvas;
    },
    mode(m) {
      mode = PALETTES[m] ? m : "idle";
      window.IzukiEdge?.mode(mode);
      wake();
    },
    /** A measured level: source "mic" for the person, "voice" for Izuki. */
    level(v, source = "mic") {
      const at = performance.now();
      if (source === "voice") { heard.voice = clampLevel(v); heard.voiceAt = at; voiceEvents += 1; }
      else { heard.mic = clampLevel(v); heard.micAt = at; micEvents += 1; }
      wake();
    },
    /** A word event: wake the loop; it never invents an amplitude. */
    kick() { wake(); },
    state() {
      const now = performance.now();
      return {
        mode,
        level,
        source: mode === "speaking" ? "voice" : mode === "listening" ? "mic" : "",
        mic: heard.mic, voice: heard.voice,
        // How live the picture is: frames drawn, loop running, page visible.
        frames: frame, raf: Boolean(raf), hidden: document.hidden,
        micAgeMs: heard.micAt ? Math.round(now - heard.micAt) : null,
        voiceAgeMs: heard.voiceAt ? Math.round(now - heard.voiceAt) : null,
        events: { mic: micEvents, voice: voiceEvents },
        look: waveLook,
        muted,
        bands: { low: band.low, mid: band.mid, high: band.high },
        ribbons: [...ribbons].map((r) => ({ connected: r.canvas.isConnected, w: r.w, h: r.h, dpr: r.dpr, look: resolveLook(r) })),
      };
    },
    wake,
  };

  // The shared component every screen can use. `attach` returns the canvas so
  // a caller can lay out around it; mode/level/bands are the same measured
  // pipeline the orb uses, not a second microphone or a second timer.
  window.IzukiWave = {
    attach: (canvas, look) => window.IzukiOrb.wave(canvas, look),
    detach(canvas) {
      for (const r of [...ribbons]) {
        if (r.canvas !== canvas) continue;
        ribbons.delete(r);
        try { r.ctx.clearRect(0, 0, r.w, r.h); } catch {}
      }
    },
    look: (value) => window.IzukiOrb.look(value),
    level: (value, source) => window.IzukiOrb.level(value, source),
    bands: (value) => window.IzukiOrb.bands(value),
    mode: (value) => window.IzukiOrb.mode(value),
    mute: (on) => window.IzukiOrb.mute(on),
    state: () => window.IzukiOrb.state(),
  };
})();
