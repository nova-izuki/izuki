// Controller for the NOVA Spatial prototype page.
// The engine is in docs/app/nova-core.js; this file only wires real inputs
// (buttons, pointer, optional microphone) to it and reports measured values.
import { createNovaCore, recommendQuality, qualityPreset } from "../../docs/app/nova-core.js";

const canvas = document.getElementById("core");
const stage = document.querySelector(".stage");
const stateButtons = [...document.querySelectorAll("[data-state]")];
const qualityButtons = [...document.querySelectorAll("[data-quality]")];
const motionButton = document.getElementById("motion");
const micButton = document.getElementById("mic");
const note = document.getElementById("note");
const readShape = document.getElementById("read-shape");
const readCount = document.getElementById("read-count");
const readFps = document.getElementById("read-fps");
const meter = document.getElementById("meter");

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const initialQuality = recommendQuality({
  memory: navigator.deviceMemory,
  cores: navigator.hardwareConcurrency,
  reducedMotion: reduced,
});

const core = createNovaCore(canvas, {
  quality: initialQuality,
  motion: !reduced,
  colors: { mint: "#78E8D5", violet: "#9D99F5", pink: "#F472B6", pearl: "#F1F5FF" },
});

let motionOn = !reduced;
let quality = initialQuality;
let currentState = "idle";
let level = 0;
let mic = null;
let raf = 0;
let lastFrame = 0;
let fpsWindow = 0;
let fpsFrames = 0;
let slowFrames = 0;
let adapted = false;
let completeTimer = 0;
let visible = true;

if (!core) {
  document.body.classList.add("no-webgl");
  note.textContent = "This browser could not start WebGL, so the static NOVA orb is shown instead.";
} else {
  document.body.classList.add("has-core");
}

function formatCount(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function updateReadout() {
  const preset = qualityPreset(quality);
  readShape.textContent = core ? core.state().shape.toUpperCase() : "STATIC";
  readCount.textContent = `${formatCount(preset.count)} POINTS`;
  readFps.textContent = motionOn ? `${Math.round(fpsWindow > 0 ? fpsFrames / fpsWindow : 60)} FPS` : "STILL";
  for (const button of qualityButtons) {
    const on = button.dataset.quality === quality;
    button.classList.toggle("on", on);
    button.setAttribute("aria-pressed", String(on));
  }
}

function chooseState(next) {
  currentState = next;
  for (const button of stateButtons) {
    const on = button.dataset.state === next;
    button.classList.toggle("on", on);
    button.setAttribute("aria-pressed", String(on));
  }
  window.clearTimeout(completeTimer);
  if (core) {
    core.setState(next);
    if (!motionOn) core.still(next, level);
  }
  if (next === "complete") {
    completeTimer = window.setTimeout(() => chooseState("idle"), 1700);
  }
  updateReadout();
}

function setQuality(next) {
  if (!core || !(next in { immersive: 1, balanced: 1, lightweight: 1 })) return;
  quality = next;
  core.setQuality(next);
  if (!motionOn) core.still(currentState, level);
  updateReadout();
}

function setMotion(on) {
  motionOn = on;
  motionButton.textContent = on ? "Motion on" : "Motion off";
  motionButton.setAttribute("aria-pressed", String(on));
  if (on) {
    lastFrame = 0;
    start();
  } else {
    stop();
    if (core) core.still(currentState, level);
  }
  updateReadout();
}

function start() {
  if (!raf && core) {
    lastFrame = 0;
    raf = requestAnimationFrame(tick);
  }
}

function stop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
}

function updateLevel(dt) {
  if (!mic) {
    level += (0 - level) * Math.min(1, dt * 6);
  } else {
    mic.analyser.getFloatTimeDomainData(mic.buffer);
    let sum = 0;
    for (const value of mic.buffer) sum += value * value;
    const rms = Math.sqrt(sum / mic.buffer.length);
    const target = Math.min(1, Math.pow(rms * 3.4, 0.6));
    level += (target - level) * Math.min(1, dt * (target > level ? 14 : 5));
  }
  if (meter) {
    meter.style.setProperty("--level", level.toFixed(3));
    meter.setAttribute("aria-valuenow", String(Math.round(level * 100)));
  }
}

function tick(now) {
  raf = requestAnimationFrame(tick);
  if (!core || !visible) return;
  const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0;
  lastFrame = now;
  updateLevel(dt);
  core.frame(currentState, level, dt);

  fpsWindow += dt;
  fpsFrames++;
  if (dt > 0.024) slowFrames++;
  else if (slowFrames > 0) slowFrames--;

  // One real adaptation, not a hidden downgrade loop: a device that cannot
  // hold the frame budget gets the lighter formation and is told so.
  if (!adapted && quality !== "lightweight" && slowFrames > 90) {
    adapted = true;
    setQuality("lightweight");
    note.textContent = "This device missed the frame budget, so the core adapted to Lightweight.";
  }

  if (fpsWindow >= 0.5) {
    const fps = fpsFrames / fpsWindow;
    readFps.textContent = `${Math.round(fps)} FPS`;
    fpsWindow = 0;
    fpsFrames = 0;
  }
}

async function toggleMic() {
  if (mic) {
    for (const track of mic.stream.getTracks()) track.stop();
    await mic.context.close().catch(() => {});
    mic = null;
    level = 0;
    micButton.textContent = "Use microphone";
    micButton.setAttribute("aria-pressed", "false");
    micButton.classList.remove("live");
    chooseState("idle");
    note.textContent = "Microphone released. The states above are still yours to try.";
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    const context = new (window.AudioContext || window.webkitAudioContext)();
    await context.resume();
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.5;
    source.connect(analyser);
    mic = { stream, context, analyser, buffer: new Float32Array(analyser.fftSize) };
    micButton.textContent = "Microphone live";
    micButton.setAttribute("aria-pressed", "true");
    micButton.classList.add("live");
    chooseState("listening");
    note.textContent = "Listening to the real microphone. Speak: the core follows the measured level.";
  } catch (err) {
    note.textContent = "The microphone was not available. Nothing is simulated; try again or use the states.";
  }
}

// --- wiring ---------------------------------------------------------------
for (const button of stateButtons) {
  button.addEventListener("click", () => chooseState(button.dataset.state));
}
for (const button of qualityButtons) {
  button.addEventListener("click", () => setQuality(button.dataset.quality));
}
motionButton.addEventListener("click", () => setMotion(!motionOn));
micButton.addEventListener("click", toggleMic);

if (core) {
  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    core.setPointer(x * 1.15, y * 1.15);
  });
  canvas.addEventListener("pointerleave", () => core.setPointer(0, 0));

  const fit = () => {
    const rect = stage.getBoundingClientRect();
    core.resize(rect.width, rect.height, Math.min(2, window.devicePixelRatio || 1));
  };
  if (typeof ResizeObserver === "function") new ResizeObserver(fit).observe(stage);
  window.addEventListener("resize", fit, { passive: true });
  fit();

  document.addEventListener("visibilitychange", () => {
    visible = !document.hidden;
    if (visible && motionOn) start();
    if (!visible) stop();
  });

  if (typeof IntersectionObserver === "function") {
    new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting) && !document.hidden;
      if (visible && motionOn) start();
      if (!visible) stop();
    }, { threshold: 0.05 }).observe(canvas);
  }
}

window.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const index = Number(event.key);
  if (index >= 1 && index <= stateButtons.length) {
    chooseState(stateButtons[index - 1].dataset.state);
    return;
  }
  if (event.key.toLowerCase() === "q") {
    const order = ["immersive", "balanced", "lightweight"];
    setQuality(order[(order.indexOf(quality) + 1) % order.length]);
  }
  if (event.key.toLowerCase() === "m") toggleMic();
});

setMotion(motionOn);
chooseState("idle");
updateReadout();
