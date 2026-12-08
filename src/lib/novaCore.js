// NOVA Spatial core: Izuki's signature particle reconstruction, one GPU
// particle system that follows real states. Every particle carries both forms
// (the core sphere and the NOVA mark); the vertex shader does all the motion,
// so JS only eases a handful of uniforms per frame.
import {
  AdditiveBlending, NormalBlending, BufferGeometry, Color, Float32BufferAttribute, PerspectiveCamera, Points, Scene,
  ShaderMaterial, WebGLRenderer,
} from "three";

export const PALETTE = { obsidian: "#090D15", glass: "#202D40", mint: "#78E8D5", aurora: "#9D99F5", pearl: "#F1F5FF" };
export const QUALITY = {
  immersive: { count: 90000, dpr: 2, size: 1.5 },
  balanced: { count: 36000, dpr: 1.5, size: 1.9 },
  lightweight: { count: 9000, dpr: 1, size: 2.6 },
};

// What each state asks of the shader. Only "listening" moves with sound, and
// only with the level the microphone measured.
const STATES = {
  idle: { swirl: 0, flow: 0, glow: 0.55 },
  listening: { swirl: 0, flow: 0, glow: 0.75 },
  thinking: { swirl: 1, flow: 0, glow: 0.7 },
  working: { swirl: 0.35, flow: 1, glow: 0.85 },
  waiting: { swirl: 0, flow: 0, glow: 0.4 },
  error: { swirl: 0, flow: 0, glow: 0.45 },
};

const vertex = /* glsl */ `
  uniform float uTime, uSpin, uShape, uScatter, uLevel, uSwirl, uFlow, uSize, uPixel, uWarn;
  attribute vec3 aCore;
  attribute vec3 aMark;
  attribute vec4 aSeed;
  varying float vBright;
  varying float vTone;
  varying float vFade;
  varying float vDepth;
  varying float vSpark;

  vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }

  void main() {
    // Form: core <-> mark, each particle a little early or late so the change ripples.
    float t = clamp(uShape * 1.4 - aSeed.x * 0.4, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    // Only the sphere turns: the flat mark always faces you.
    vec3 p = mix(rotY(aCore, uSpin), aMark, t);

    // Breathing, always on and tiny: alive, not busy.
    p *= 1.0 + 0.012 * sin(uTime * 1.3 + aSeed.y * 6.283);

    // Listening: the surface lifts with the measured voice level, in waves.
    float lat = atan(p.y, length(p.xz));
    p *= 1.0 + uLevel * (0.10 + 0.12 * sin(lat * 7.0 + uTime * 5.0 + aSeed.z * 2.0)) * (1.0 - t);

    // Thinking: differential rotation, inner layers faster, so the particles reorganise.
    float r = length(p);
    // The sphere only: the flat mark keeps facing you.
    p = rotY(p, uSwirl * (1.0 - t) * (uTime * (0.9 - 0.5 * r) + aSeed.w * 0.6));

    // Disintegration: a sweep from left to right, each grain blown outwards and up.
    float d = clamp(uScatter * 1.8 - (p.x * 0.35 + 0.5) * 0.8 - aSeed.x * 0.2, 0.0, 1.0);
    vec3 dir = normalize(aSeed.yzw * 2.0 - 1.0 + vec3(0.6, 0.35, 0.0));
    // The dust stays in view: a drifting cloud that gathers again, never an empty screen.
    float drift = d * d * (0.45 + 0.9 * aSeed.w);
    p += dir * drift + vec3(sin(uTime * 0.9 + aSeed.y * 9.0), cos(uTime * 0.8 + aSeed.z * 9.0), sin(uTime * 0.7 + aSeed.x * 9.0)) * 0.12 * d;

    // Working: bands of energy climb through the core.
    float band = smoothstep(0.86, 1.0, sin(p.y * 9.0 - uTime * 4.0 + aSeed.x * 0.4));
    vBright = uFlow * band * (1.0 - d);
    vTone = aSeed.y;
    vFade = 1.0 - d * 0.35;
    // Glass shell: the rim is bright, the middle clear; the flat mark is lit evenly.
    vec3 n = normalize(normalMatrix * p);
    float rim = pow(1.0 - abs(n.z), 1.6);
    vDepth = mix(mix(0.22, 1.35, rim), 1.0, t);
    // A few grains catch the light and twinkle.
    vSpark = step(0.985, aSeed.z) * (0.55 + 0.45 * sin(uTime * 2.3 + aSeed.y * 40.0));

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixel * (1.0 + vBright * 0.5 + vSpark * 1.8) * (4.6 / -mv.z);
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uMint, uAurora, uPearl, uWarnColor;
  uniform float uGlow, uWarn, uLight;
  varying float vBright;
  varying float vTone;
  varying float vFade;
  varying float vDepth;
  varying float vSpark;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float a = 1.0 - smoothstep(0.0, 0.5, length(c));
    vec3 col = mix(uMint, uAurora, vTone);
    col = mix(col, uPearl, vBright);
    col = mix(col, uWarnColor, uWarn);
    col = mix(col, uPearl, vSpark * 0.7);
    // On a light theme grains are ink, not light: drawn over the page, a little denser.
    gl_FragColor = vec4(col, min(1.0, a * uGlow * vFade * vDepth * (0.6 + vBright * 0.45 + vSpark * 1.5) * mix(1.0, 1.7, uLight)));
  }
`;

/** Points of the NOVA mark: a four-point star inside a broken ring, drawn on a canvas and sampled. */
function markPoints(n, rand) {
  const S = 256, cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const g = cv.getContext("2d");
  g.translate(S / 2, S / 2);
  g.fillStyle = g.strokeStyle = "#fff";
  // Star: four concave points (an original mark, not any company's logo).
  g.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 - Math.PI / 2;
    g.lineTo(Math.cos(a) * 92, Math.sin(a) * 92);
    g.quadraticCurveTo(0, 0, Math.cos(a + Math.PI / 2) * 92, Math.sin(a + Math.PI / 2) * 92);
  }
  g.fill();
  // Ring with two gaps, the orbit Izuki works in.
  g.lineWidth = 9;
  for (const [s, e] of [[0.15, 1.35], [1.6, 2.85]]) {
    g.beginPath();
    g.arc(0, 0, 112, s * Math.PI, e * Math.PI);
    g.stroke();
  }
  const px = g.getImageData(0, 0, S, S).data, lit = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (px[(y * S + x) * 4 + 3] > 128) lit.push(x, y);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const k = Math.floor(rand() * (lit.length / 2)) * 2;
    out[i * 3] = ((lit[k] + rand()) / S - 0.5) * 2.4;
    out[i * 3 + 1] = -((lit[k + 1] + rand()) / S - 0.5) * 2.4;
    out[i * 3 + 2] = (rand() - 0.5) * 0.08;
  }
  return out;
}

/** Evenly spread points on a sphere shell with a little depth (Fibonacci lattice). */
function corePoints(n, rand) {
  const out = new Float32Array(n * 3), golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * golden;
    const shell = 0.92 + rand() * 0.08;
    out[i * 3] = Math.cos(a) * r * shell;
    out[i * 3 + 1] = y * shell;
    out[i * 3 + 2] = Math.sin(a) * r * shell;
  }
  return out;
}

// Seeded, so two runs look the same and screenshots compare.
const seeded = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

/** Critically damped ease toward a target: no overshoot, frame-rate independent. */
const approach = (v, to, dt, speed) => to + (v - to) * Math.exp(-speed * dt);

export function createCore(canvas, { quality = "balanced", reducedMotion = false, scale = 1 } = {}) {
  const q = QUALITY[quality];
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, q.dpr));
  const scene = new Scene(), camera = new PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(0, 0, 5.2);

  const rand = seeded(7), n = q.count, seed = new Float32Array(n * 4);
  for (let i = 0; i < seed.length; i++) seed[i] = rand();
  const geo = new BufferGeometry();
  const core = corePoints(n, rand);
  geo.setAttribute("position", new Float32BufferAttribute(core, 3));
  geo.setAttribute("aCore", new Float32BufferAttribute(core, 3));
  geo.setAttribute("aMark", new Float32BufferAttribute(markPoints(n, rand), 3));
  geo.setAttribute("aSeed", new Float32BufferAttribute(seed, 4));
  const u = {
    uTime: { value: 0 }, uSpin: { value: 0 }, uShape: { value: 0 }, uScatter: { value: reducedMotion ? 0 : 1 }, uLevel: { value: 0 },
    uSwirl: { value: 0 }, uFlow: { value: 0 }, uGlow: { value: 0.55 }, uWarn: { value: 0 }, uLight: { value: 0 },
    uSize: { value: q.size * scale }, uPixel: { value: renderer.getPixelRatio() },
    uMint: { value: new Color(PALETTE.mint) }, uAurora: { value: new Color(PALETTE.aurora) },
    uPearl: { value: new Color(PALETTE.pearl) }, uWarnColor: { value: new Color("#FF8A7A") },
  };
  const mat = new ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, blending: AdditiveBlending });
  const points = new Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  // Targets the uniforms ease toward. Startup: the core forms from scattered dust.
  const want = { shape: 0, scatter: 0, level: 0, ...STATES.idle, warn: 0 };
  let state = "idle", rebuild = null, last = performance.now(), running = false, frames = [];

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return; // not laid out yet (hidden or collapsed)
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function frame(now) {
    // Capped so a long stall doesn't jump, but high enough that a slow device still finishes on time.
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
    last = now;
    frames.push(dt);
    if (frames.length > 120) frames.shift();
    u.uTime.value += dt;
    // The signature move: dissolve, swap form at the peak, rebuild.
    if (rebuild) {
      rebuild.t += dt;
      if (rebuild.t < 0.9) want.scatter = 1;
      else {
        if (!rebuild.swapped) { want.shape = want.shape > 0.5 ? 0 : 1; rebuild.swapped = true; }
        want.scatter = 0;
        if (rebuild.t > 2.6) rebuild = null;
      }
    }
    // Dissolving runs at an even pace so the sweep is seen crossing the core; gathering eases in.
    if (rebuild && rebuild.t < 0.9 && !reducedMotion) u.uScatter.value = Math.max(u.uScatter.value, (rebuild.t / 0.9) * 0.8);
    else u.uScatter.value = approach(u.uScatter.value, reducedMotion ? Math.min(want.scatter, 0.12) : want.scatter, dt, want.scatter > u.uScatter.value ? 3.2 : 2.2);
    u.uShape.value = approach(u.uShape.value, want.shape, dt, 2.4);
    u.uLevel.value = approach(u.uLevel.value, want.level, dt, 14);
    u.uSwirl.value = approach(u.uSwirl.value, reducedMotion ? 0 : want.swirl, dt, 3);
    u.uFlow.value = approach(u.uFlow.value, want.flow, dt, 4);
    u.uGlow.value = approach(u.uGlow.value, want.glow, dt, 4);
    u.uWarn.value = approach(u.uWarn.value, want.warn, dt, 5);
    u.uSpin.value += dt * (reducedMotion ? 0 : 0.06);
    renderer.render(scene, camera);
  }

  // awake: the host says someone is looking (the app rests it while its window isn't in use).
  let awake = true;
  const start = () => { if (!running && awake && !document.hidden) { running = true; last = performance.now(); renderer.setAnimationLoop(frame); } };
  const stop = () => { running = false; renderer.setAnimationLoop(null); };
  // A hidden page renders nothing.
  const onVisible = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVisible);
  addEventListener("resize", resize);
  resize();
  start();

  return {
    /** Light theme: grains darken the page instead of adding light (additive light vanishes on white). */
    setTheme(theme) {
      const light = theme === "light";
      mat.blending = light ? NormalBlending : AdditiveBlending;
      mat.needsUpdate = true;
      u.uLight.value = light ? 1 : 0;
      u.uMint.value.set(light ? "#0C8F7C" : PALETTE.mint);
      u.uAurora.value.set(light ? "#5A52D9" : PALETTE.aurora);
      u.uPearl.value.set(light ? "#1B2A44" : PALETTE.pearl);
    },
    /** Match the canvas's current size (call when its box changes). */
    resize,
    /** Run or rest: false stops drawing entirely, true carries on. */
    setAwake(on) { awake = !!on; if (awake) start(); else stop(); },
    /** Set the real state Izuki is in. */
    setState(next) {
      if (!STATES[next]) return;
      state = next;
      Object.assign(want, STATES[next], { warn: next === "error" ? 1 : 0 });
      if (next !== "listening") want.level = 0;
    },
    get state() { return state; },
    /** The voice level the microphone measured, 0..1. Nothing else moves it. */
    setLevel(v) { want.level = state === "listening" ? Math.max(0, Math.min(1, v)) : 0; },
    /** Dissolve and rebuild as the other form: task done, mode change, summon. */
    reconstruct() { if (!rebuild) rebuild = { t: 0, swapped: false }; },
    /** Median frame time over the last two seconds, ms. */
    frameMs() { const s = [...frames].sort((a, b) => a - b); return s.length ? s[s.length >> 1] * 1000 : 0; },
    /** Step the animation through `sec` seconds of 60 Hz frames now: repeatable captures for review and visual tests. */
    advance(sec) { for (let i = 0; i < Math.round(sec * 60); i++) frame(last + 1000 / 60); last = performance.now(); },
    /** GPU cost of one frame, ms: draws `n` frames back to back, each waited for (not rAF, which a hidden or busy window throttles). */
    bench(n = 60) {
      // Reading a pixel back makes the browser wait for the GPU (gl.finish alone doesn't in Chrome).
      const gl = renderer.getContext(), px = new Uint8Array(4), t0 = performance.now();
      for (let i = 0; i < n; i++) { u.uTime.value += 1 / 60; renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
      return (performance.now() - t0) / n;
    },
    dispose() {
      stop();
      document.removeEventListener("visibilitychange", onVisible);
      removeEventListener("resize", resize);
      geo.dispose(); mat.dispose(); renderer.dispose();
      // Give the GPU context back now: browsers cap live contexts, and a remount makes a new one.
      renderer.forceContextLoss();
    },
  };
}
