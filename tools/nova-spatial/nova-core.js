// NOVA Spatial: the signature particle reconstruction effect.
//
// One formation of points comes apart and rebuilds itself as the next
// formation when the app's real state changes. This is a creative prototype,
// not a design system: it carries no tokens, no components and no layout.
// Claude owns those. This file owns one reusable effect that any surface can
// host (website, home screen, startup, character materialisation later).
//
// The contract is the same as live-field.js:
//   - no dependencies, plain ES module;
//   - no frame loop of its own (the host owns the clock);
//   - no DOM until createNovaCore() is called;
//   - real state and measured audio only, never invented activity.
//
//   const core = createNovaCore(canvas);
//   core.setQuality("balanced");
//   core.resize(cssWidth, cssHeight, devicePixelRatio);
//   core.setState("thinking");
//   core.frame("thinking", micLevel, dt);   // dt in seconds
//   core.dispose();
//
// Shapes: orb (idle, listening, speaking, complete), infinity (thinking),
// mobius (working). Every shape keeps the thin NOVA ring, so the identity
// survives the morph instead of becoming a different product.

export const NOVA_STATE = Object.freeze({
  idle: 0,
  listening: 1,
  speaking: 2,
  thinking: 3,
  working: 4,
  complete: 5,
});

export const NOVA_SHAPE = Object.freeze(["orb", "infinity", "mobius"]);

/** How long one take-apart-and-rebuild takes, in milliseconds. */
export const MORPH_MS = 1500;

/**
 * Three quality levels. Counts are points, not DOM nodes; one draw call each.
 * `dpr` and `maxPixels` cap the fill rate, which is what actually costs on a
 * laptop panel.
 */
export const NOVA_QUALITY = Object.freeze({
  immersive: Object.freeze({ name: "Immersive", count: 26000, dpr: 2, maxPixels: 4200000, point: 2.8 }),
  balanced: Object.freeze({ name: "Balanced", count: 14000, dpr: 1.6, maxPixels: 3000000, point: 2.5 }),
  lightweight: Object.freeze({ name: "Lightweight", count: 6000, dpr: 1.25, maxPixels: 1800000, point: 2.2 }),
});

/** Unknown names fall back to Balanced, never to nothing. */
export function qualityPreset(name) {
  return NOVA_QUALITY[name] || NOVA_QUALITY.balanced;
}

/**
 * A first recommendation from what the browser will tell us. It is a hint:
 * the page may still ask, and a slow frame loop still drops a level.
 */
export function recommendQuality(device = {}) {
  const memory = Number(device.memory) || 8;
  const cores = Number(device.cores) || 8;
  // Balanced is the recommended default, as the brief asks. Immersive is a
  // deliberate choice, not something a fast machine is opted into silently.
  if (device.reducedMotion || memory <= 4 || cores <= 4) return "lightweight";
  return "balanced";
}

/** Which formation a real state rebuilds into. */
export function shapeForState(state) {
  if (state === "thinking") return "infinity";
  if (state === "working") return "mobius";
  return "orb";
}

const TAU = Math.PI * 2;
const clamp01 = (v) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0);

function smoothstep(edge0, edge1, x) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Deterministic 0..1 noise for a seed. Same seed, same point, every run. */
export function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** 0 -> 1 -> 0: the outward throw while a formation is taken apart. */
export function burstAt(progress) {
  const p = clamp01(progress);
  return smoothstep(0, 0.26, p) * (1 - smoothstep(0.3, 0.86, p));
}

/** 0 -> 1: the rebuild, a little after the burst begins. */
export function revealAt(progress) {
  return smoothstep(0.14, 0.98, clamp01(progress));
}

/** The gentle, one-off burst a completed task makes without changing shape. */
export function celebrationAt(progress) {
  const p = clamp01(progress);
  if (p >= 1) return 0;
  return Math.sin(Math.PI * p) * (1 - 0.25 * p);
}

function fibonacci(i, count) {
  const y = 1 - (2 * (i + 0.5)) / Math.max(1, count);
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const a = i * 2.399963229728653;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
}

function rotateX([x, y, z], a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [x, y * c - z * s, y * s + z * c];
}

function rotateZ([x, y, z], a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [x * c - y * s, x * s + y * c, z];
}

function orbPoint(i, count, seed) {
  const [x, y, z] = fibonacci(i, count);
  // A shell with a little depth: reads as a volume, not a wireframe ball.
  const radius = 0.58 * (0.9 + 0.14 * hash(seed + 1.7));
  return [x * radius, y * radius * 0.94, z * radius];
}

function infinityPoint(i, count, seed) {
  const t = (i / Math.max(1, count)) * TAU;
  const d = 1 + Math.sin(t) * Math.sin(t);
  const scale = 0.9;
  const x = (Math.cos(t) / d) * scale;
  const y = ((Math.sin(t) * Math.cos(t)) / d) * scale * 1.35;
  // A thin tube around the curve, so it is a ribbon of points in 3D.
  const a = hash(seed + 3.1) * TAU;
  const r = Math.sqrt(hash(seed + 9.4)) * 0.055;
  return [x + Math.cos(a) * r, y + Math.sin(a) * r, (hash(seed + 5.2) - 0.5) * 0.18];
}

function mobiusPoint(i, count, seed) {
  const u = (i / Math.max(1, count)) * TAU;
  const v = (hash(seed + 2.3) - 0.5) * 0.42;
  const radius = 0.62;
  const x = (radius + v * Math.cos(u / 2)) * Math.cos(u);
  const y = (radius + v * Math.cos(u / 2)) * Math.sin(u);
  const z = v * Math.sin(u / 2) * 1.6;
  return rotateX([x * 0.78, y * 0.78, z], -0.42);
}

function ringPoint(i, count, seed) {
  const a = (i / Math.max(1, count)) * TAU;
  const radius = 0.93 + (hash(seed + 7.7) - 0.5) * 0.012;
  return rotateZ(rotateX([Math.cos(a) * radius, Math.sin(a) * radius, 0], 1.18), -0.3);
}

function motePoint(i, count, seed) {
  const [x, y, z] = fibonacci(i, count);
  const radius = 1.02 + hash(seed + 4.4) * 0.36;
  return [x * radius, y * radius, z * radius];
}

/**
 * Build one formation. The kind split (body / ring / motes) is fixed by the
 * index, so the same particle stays a ring particle through every morph.
 * Deterministic: the same count always gives byte-identical points.
 */
export function buildShape(name, count) {
  const total = Math.max(1, Math.floor(Number(count) || 1));
  const ring = Math.round(total * 0.16);
  const mote = Math.round(total * 0.05);
  const body = Math.max(0, total - ring - mote);
  const positions = new Float32Array(total * 3);
  const kinds = new Float32Array(total);

  const put = (at, p, kind) => {
    positions[at * 3] = p[0];
    positions[at * 3 + 1] = p[1];
    positions[at * 3 + 2] = p[2];
    kinds[at] = kind;
  };

  for (let i = 0; i < total; i++) {
    if (i < body) {
      const seed = i * 1.31 + 0.5;
      const p = name === "infinity" ? infinityPoint(i, body, seed)
        : name === "mobius" ? mobiusPoint(i, body, seed)
          : orbPoint(i, body, seed);
      put(i, p, 0);
    } else if (i < body + ring) {
      const j = i - body;
      put(i, ringPoint(j, ring, j * 2.17 + 11), 1);
    } else {
      const j = i - body - ring;
      put(i, motePoint(j, mote, j * 3.7 + 21), 2);
    }
  }
  return { positions, kinds, body, ring, mote };
}

/** Per-particle constants: stagger, throw, colour, size. */
export function buildSeeds(count) {
  const total = Math.max(1, Math.floor(Number(count) || 1));
  const seeds = new Float32Array(total * 4);
  for (let i = 0; i < total; i++) {
    seeds[i * 4] = hash(i * 1.13 + 0.2);
    seeds[i * 4 + 1] = hash(i * 2.71 + 4.4);
    seeds[i * 4 + 2] = hash(i * 4.19 + 8.8);
    seeds[i * 4 + 3] = hash(i * 6.07 + 13.2);
  }
  return seeds;
}

const VERT = `
attribute vec3 aFrom;
attribute vec3 aTo;
attribute vec4 aSeed;
attribute float aKind;

uniform float uTime;
uniform float uMorph;
uniform float uBurst;
uniform float uLevel;
uniform float uYaw;
uniform float uPitch;
uniform float uPoint;
uniform float uDpr;
uniform float uAspect;
uniform vec2 uPointer;

varying float vShade;
varying float vKind;

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

void main() {
  float delay = aSeed.x * 0.38;
  float m = smoothstep(delay, 1.0, uMorph);
  vec3 p = mix(aFrom, aTo, m);

  // The throw: away from the old centre, with a little turbulence, and a
  // per-particle weight so the cloud does not move as one rigid shell.
  vec3 outDir = normalize(aFrom + vec3(0.0001));
  float kick = uBurst * (0.18 + aSeed.y * 0.82);
  p += outDir * kick * 0.72;
  p += vec3(
    sin(aSeed.z * 31.0 + uTime * 2.1),
    cos(aSeed.w * 27.0 + uTime * 1.7),
    sin((aSeed.x + aSeed.z) * 19.0 + uTime * 2.7)
  ) * kick * 0.12;

  // A measured voice breathes the formation outward; it is never an idle loop.
  p *= 1.0 + uLevel * (0.018 + 0.06 * aSeed.y);

  // A soft bubble around the pointer: the surface notices a hand.
  vec2 d = p.xy - uPointer;
  float pull = exp(-dot(d, d) * 4.5) * (0.1 + uLevel * 0.08);
  p.xy -= normalize(d + vec2(0.0001)) * pull * (0.35 + aSeed.w);

  p.xz = rot(uYaw) * p.xz;
  p.yz = rot(uPitch) * p.yz;

  float persp = 1.0 / (1.0 - p.z * 0.3);
  vec2 screen = p.xy * persp;
  if (uAspect > 1.0) screen.x /= uAspect; else screen.y *= uAspect;
  gl_Position = vec4(screen, 0.0, 1.0);

  float depth = clamp(p.z * 0.5 + 0.5, 0.0, 1.0);
  float ringKind = step(0.5, aKind) * (1.0 - step(1.5, aKind));
  gl_PointSize = uPoint * uDpr * (0.55 + depth * 0.9) * (0.75 + 0.5 * aSeed.w) * (1.0 + ringKind * 0.45);
  vShade = 0.24 + depth * 0.94;
  vKind = aKind;
}
`;

const FRAG = `
precision mediump float;

varying float vShade;
varying float vKind;

uniform vec3 uMint;
uniform vec3 uViolet;
uniform vec3 uPink;
uniform vec3 uPearl;

void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float d = dot(c, c);
  if (d > 1.0) discard;
  float glow = exp(-d * 3.1);
  float ringKind = step(0.5, vKind) * (1.0 - step(1.5, vKind));
  vec3 col = mix(uMint, uViolet, clamp(vKind * 1.1 + (1.0 - vShade) * 0.45, 0.0, 1.0));
  col = mix(col, uPearl, ringKind * 0.55);
  col = mix(col, uPink, step(1.5, vKind) * 0.85);
  float a = glow * vShade * (0.54 + ringKind * 0.12);
  gl_FragColor = vec4(col * a, a);
}
`;

function tint(hex) {
  const h = String(hex || "").replace("#", "");
  if (h.length !== 6) return [0.47, 0.91, 0.84];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("nova core: no shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error("nova core: " + log);
  }
  return shader;
}

/**
 * Create the renderer. Returns null when WebGL is unavailable, so the caller
 * can show its own non-3D fallback (a CSS orb is enough).
 *
 * opts.motion = false renders one still formation (reduced motion).
 * opts.colors = { mint, violet, pink, pearl } as hex strings.
 */
export function createNovaCore(canvas, opts = {}) {
  if (!canvas || typeof canvas.getContext !== "function") return null;

  const attrs = {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: false,
  };
  const gl = canvas.getContext("webgl2", attrs) || canvas.getContext("webgl", attrs);
  if (!gl) return null;

  let program;
  try {
    program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const shader = compile(gl, type, source);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error("nova core: " + gl.getProgramInfoLog(program));
    }
  } catch (err) {
    if (program) gl.deleteProgram(program);
    console.warn(err && err.message ? err.message : err);
    return null;
  }

  const u = {};
  for (const name of [
    "uTime", "uMorph", "uBurst", "uLevel", "uYaw", "uPitch", "uPoint",
    "uDpr", "uAspect", "uPointer", "uMint", "uViolet", "uPink", "uPearl",
  ]) u[name] = gl.getUniformLocation(program, name);

  const aFrom = gl.getAttribLocation(program, "aFrom");
  const aTo = gl.getAttribLocation(program, "aTo");
  const aSeed = gl.getAttribLocation(program, "aSeed");
  const aKind = gl.getAttribLocation(program, "aKind");

  gl.useProgram(program);
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);

  const palette = opts.colors || {};
  const mint = tint(palette.mint || "#78E8D5");
  const violet = tint(palette.violet || "#9D99F5");
  const pink = tint(palette.pink || "#F472B6");
  const pearl = tint(palette.pearl || "#F1F5FF");
  gl.uniform3f(u.uMint, mint[0], mint[1], mint[2]);
  gl.uniform3f(u.uViolet, violet[0], violet[1], violet[2]);
  gl.uniform3f(u.uPink, pink[0], pink[1], pink[2]);
  gl.uniform3f(u.uPearl, pearl[0], pearl[1], pearl[2]);

  let quality = opts.quality && NOVA_QUALITY[opts.quality] ? opts.quality : "balanced";
  let motion = opts.motion !== false;
  let count = 0;
  let targets = null;
  let seeds = null;
  let fromName = "orb";
  let toName = "orb";
  let stateName = "idle";
  let morphing = false;
  let morphStart = 0;
  let celebrateStart = -1;
  let time = 0;
  let yaw = -0.34;
  let pitch = 0.12;
  let pointerTarget = [0, 0];
  let pointer = [0, 0];
  let lastCss = [1, 1];
  let lost = false;

  let buffers = {};
  let seedBuffer = null;
  let kindBuffer = null;

  const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

  function dropBuffers() {
    for (const name of Object.keys(buffers)) {
      if (buffers[name]) gl.deleteBuffer(buffers[name]);
    }
    buffers = {};
    if (seedBuffer) gl.deleteBuffer(seedBuffer);
    if (kindBuffer) gl.deleteBuffer(kindBuffer);
    seedBuffer = null;
    kindBuffer = null;
  }

  function buildFor(name) {
    const preset = qualityPreset(name);
    count = preset.count;
    targets = {};
    for (const shape of NOVA_SHAPE) targets[shape] = buildShape(shape, count);
    seeds = buildSeeds(count);

    dropBuffers();
    for (const shape of NOVA_SHAPE) {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, targets[shape].positions, gl.STATIC_DRAW);
      buffers[shape] = buf;
    }
    seedBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, seedBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    kindBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, kindBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, targets.orb.kinds, gl.STATIC_DRAW);

    gl.useProgram(program);
    gl.uniform1f(u.uPoint, preset.point);
    if (lastCss[0] > 0) resize(lastCss[0], lastCss[1], lastDpr);
  }

  let lastDpr = 1;

  function resize(cssWidth, cssHeight, dpr = 1) {
    if (lost) return;
    const preset = qualityPreset(quality);
    lastCss = [Math.max(1, cssWidth), Math.max(1, cssHeight)];
    lastDpr = dpr;
    const scale = Math.min(preset.dpr, Math.max(0.75, dpr || 1));
    let w = Math.max(1, Math.round(cssWidth * scale));
    let h = Math.max(1, Math.round(cssHeight * scale));
    const px = w * h;
    if (px > preset.maxPixels) {
      const k = Math.sqrt(preset.maxPixels / px);
      w = Math.max(1, Math.round(w * k));
      h = Math.max(1, Math.round(h * k));
    }
    if (w === canvas.width && h === canvas.height) return;
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
  }

  function setState(state) {
    if (lost) return;
    const next = shapeForState(state);
    stateName = state;
    if (next !== toName) {
      fromName = toName;
      toName = next;
      morphStart = now();
      morphing = true;
    }
    if (state === "complete") {
      celebrateStart = now();
    }
  }

  function stateReadout() {
    return { state: stateName, shape: toName, morphing, quality, count, gpu: true };
  }

  function draw(level) {
    if (lost) return;
    if (!targets) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);

    const p = morphing ? clamp01((now() - morphStart) / MORPH_MS) : 1;
    if (p >= 1) morphing = false;
    const celebrate = celebrateStart >= 0
      ? celebrationAt((now() - celebrateStart) / 1100)
      : 0;
    if (celebrateStart >= 0 && celebrate === 0) celebrateStart = -1;
    const burst = Math.max(burstAt(morphing ? p : 0), celebrate);

    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[fromName] || buffers.orb);
    gl.enableVertexAttribArray(aFrom);
    gl.vertexAttribPointer(aFrom, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[toName] || buffers.orb);
    gl.enableVertexAttribArray(aTo);
    gl.vertexAttribPointer(aTo, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, seedBuffer);
    gl.enableVertexAttribArray(aSeed);
    gl.vertexAttribPointer(aSeed, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, kindBuffer);
    gl.enableVertexAttribArray(aKind);
    gl.vertexAttribPointer(aKind, 1, gl.FLOAT, false, 0, 0);

    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uMorph, morphing ? p : 1);
    gl.uniform1f(u.uBurst, burst);
    gl.uniform1f(u.uLevel, clamp01(level));
    gl.uniform1f(u.uYaw, yaw);
    gl.uniform1f(u.uPitch, pitch);
    gl.uniform1f(u.uDpr, canvas.width / Math.max(1, lastCss[0]));
    gl.uniform1f(u.uAspect, canvas.width / Math.max(1, canvas.height));
    gl.uniform2f(u.uPointer, pointer[0], pointer[1]);
    gl.drawArrays(gl.POINTS, 0, count);
  }

  function frame(state, level, dt = 0) {
    if (lost) return;
    if (state && state !== stateName) setState(state);
    const step = Math.min(0.1, Math.max(0, Number(dt) || 0));
    if (motion) {
      time += step;
      const spin = stateName === "thinking" ? 0.26 : stateName === "working" ? 0.36 : 0.1;
      yaw += step * spin;
      pitch = 0.12 + Math.sin(time * 0.12) * 0.14;
      pointer[0] += (pointerTarget[0] - pointer[0]) * Math.min(1, step * 4);
      pointer[1] += (pointerTarget[1] - pointer[1]) * Math.min(1, step * 4);
    }
    draw(level);
  }

  /** One settled frame: what reduced motion and a still shot show. */
  function still(state, level = 0) {
    if (state && state !== stateName) setState(state);
    morphing = false;
    draw(level);
  }

  function setQuality(name) {
    if (lost || (name !== quality && !NOVA_QUALITY[name])) return;
    quality = name;
    gl.useProgram(program);
    gl.uniform1f(u.uPoint, qualityPreset(name).point);
    buildFor(name);
    resize(lastCss[0], lastCss[1], lastDpr);
    draw(0);
  }

  function setPointer(x, y) {
    pointerTarget = [Number(x) || 0, Number(y) || 0];
  }

  function celebrate() {
    celebrateStart = now();
  }

  function onLost(event) {
    event.preventDefault();
    lost = true;
  }
  canvas.addEventListener("webglcontextlost", onLost, false);

  buildFor(quality);

  return {
    canvas,
    get gpu() { return true; },
    get lost() { return lost; },
    state: stateReadout,
    frame,
    still,
    celebrate,
    setState,
    setQuality,
    setPointer,
    resize,
    dispose() {
      if (lost) return;
      lost = true;
      canvas.removeEventListener("webglcontextlost", onLost, false);
      dropBuffers();
      gl.deleteProgram(program);
      // Never force the context lost: a remount on the same canvas would get
      // a dead context back. The browser reclaims it with the canvas.
    },
  };
}
