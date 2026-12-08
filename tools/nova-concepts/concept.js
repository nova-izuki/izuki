// Shared controller for the three NOVA layout concepts.
// The layouts are deliberately different; the behaviour contract is one:
// modes, a real composer, an honest local sample reply, working settings,
// and the particle core following the selected mode.
import { createNovaCore, recommendQuality } from "../../tools/nova-spatial/nova-core.js";

const MODES = {
  talk: {
    index: "01", label: "Talk", kicker: "Conversation",
    line: "Say it your way.",
    copy: "Type, speak or point at the screen. The thread keeps what you asked and what IZUKI saw together.",
    core: "idle",
  },
  think: {
    index: "02", label: "Think", kicker: "Deep work",
    line: "Work it through.",
    copy: "A quiet space for long questions, plans and documents. The loop moves only while IZUKI is actually thinking.",
    core: "thinking",
  },
  act: {
    index: "03", label: "Act", kicker: "On your PC",
    line: "Make it happen.",
    copy: "Open apps, move files, take the next step. Anything consequential still waits for your yes.",
    core: "working",
  },
  see: {
    index: "04", label: "See", kicker: "Screen and camera",
    line: "Look with me.",
    copy: "Share a window, a page or the room. IZUKI says what it sees before it touches anything.",
    core: "idle",
  },
  you: {
    index: "05", label: "You", kicker: "Your IZUKI",
    line: "Make it yours.",
    copy: "Voice, memory, privacy and the way it looks. Plain choices first; the technical detail stays folded away.",
    core: "idle",
  },
  atlas: {
    index: "00", label: "Atlas", kicker: "All places",
    line: "Every place, one breath.",
    copy: "Choose a place. The core stays with you.",
    core: "idle",
  },
};

const SAMPLES = [
  "I can do that. Want the short version or the full plan?",
  "Here is a first pass — tell me what to keep.",
  "Got it. I will keep the rest of the thread in view while I work.",
  "That is enough to start. I will ask before anything changes on your PC.",
];

const body = document.body;
const concept = body.dataset.concept || "orbit";
const allowed = concept === "atlas" ? Object.keys(MODES) : Object.keys(MODES).filter((m) => m !== "atlas");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const canvas = document.querySelector("[data-core]");
const thread = document.querySelector("[data-thread]");
const form = document.querySelector("[data-composer]");
const input = document.querySelector("[data-input]");
const settings = document.querySelector("[data-settings]");

let motionOn = !reduced;
let current = allowed.includes(body.dataset.mode) ? body.dataset.mode : "talk";
let sampleAt = 0;
let replyTimer = 0;
let raf = 0;
let lastFrame = 0;

const core = canvas
  ? createNovaCore(canvas, {
      quality: recommendQuality({
        memory: navigator.deviceMemory,
        cores: navigator.hardwareConcurrency,
        reducedMotion: reduced,
      }),
      // The host owns motion: a still frame is `still()`, never a disabled
      // canvas, so the Motion switch can turn the same core back on.
      motion: true,
      colors: {
        mint: "#9EE8FF",
        violet: "#A99BFF",
        pink: "#F0A6FF",
        pearl: "#F4F7FF",
      },
    })
  : null;
if (core) body.classList.add("has-core");

function coreState(mode) {
  return (MODES[mode] || MODES.talk).core;
}

function setMode(next, opts = {}) {
  if (!allowed.includes(next)) return;
  current = next;
  const mode = MODES[next];
  body.dataset.mode = next;

  for (const button of document.querySelectorAll("[data-mode]")) {
    const on = button.dataset.mode === next;
    button.classList.toggle("is-active", on);
    if (on) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }
  for (const el of document.querySelectorAll("[data-mode-label]")) el.textContent = mode.label;
  for (const el of document.querySelectorAll("[data-mode-kicker]")) el.textContent = mode.kicker;
  for (const el of document.querySelectorAll("[data-mode-line]")) el.textContent = mode.line;
  for (const el of document.querySelectorAll("[data-mode-copy]")) el.textContent = mode.copy;
  for (const el of document.querySelectorAll("[data-mode-index]")) el.textContent = mode.index;

  if (core) {
    core.setState(coreState(next));
    if (!motionOn) {
      stop();
      core.still(coreState(next), 0);
    }
  }
  if (!opts.silent) {
    try { history.replaceState(null, "", `#${next}`); } catch { /* a file preview */ }
  }
  if (opts.focusThread && thread) thread.scrollTop = 0;
}

function start() {
  if (raf || !core) return;
  lastFrame = 0;
  raf = requestAnimationFrame(tick);
}
function stop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
}
function tick(now) {
  raf = requestAnimationFrame(tick);
  if (!core || document.hidden) return;
  const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0;
  lastFrame = now;
  core.frame(coreState(current), 0, dt);
}

function fit() {
  if (!core || !canvas) return;
  const host = canvas.parentElement;
  const rect = host.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2) return;
  core.resize(rect.width, rect.height, Math.min(2, window.devicePixelRatio || 1));
}

function setMotion(on) {
  motionOn = on;
  const toggle = document.querySelector("[data-toggle-motion]");
  if (toggle) toggle.checked = on;
  if (core) {
    if (on) start();
    else {
      stop();
      core.still(coreState(current), 0);
    }
  }
}

function addMessage(kind, text, sample = false) {
  if (!thread) return;
  const item = document.createElement("li");
  item.className = `msg msg-${kind}`;
  const copy = document.createElement("p");
  copy.textContent = text;
  const meta = document.createElement("span");
  meta.className = "msg-meta";
  meta.textContent = kind === "user" ? "You" : sample ? "IZUKI · sample" : "IZUKI";
  item.append(copy, meta);
  thread.append(item);
  thread.scrollTop = thread.scrollHeight;
}

function grow() {
  if (!input || input.tagName !== "TEXTAREA") return;
  input.style.height = "auto";
  input.style.height = `${Math.min(132, Math.max(24, input.scrollHeight))}px`;
}

function submit(event) {
  event.preventDefault();
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  if (body.dataset.mode === "atlas") setMode("talk");
  addMessage("user", text);
  input.value = "";
  grow();
  window.clearTimeout(replyTimer);
  replyTimer = window.setTimeout(() => {
    addMessage("izuki", SAMPLES[sampleAt++ % SAMPLES.length], true);
  }, 700);
}

// --- wiring ---------------------------------------------------------------
for (const button of document.querySelectorAll("[data-mode]")) {
  button.addEventListener("click", () => setMode(button.dataset.mode));
}
form?.addEventListener("submit", submit);
input?.addEventListener("input", grow);
input?.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && concept === "atlas") {
    event.preventDefault();
    setMode("atlas");
    input.blur();
    return;
  }
  if (event.key === "Enter" && !event.shiftKey && input.tagName !== "TEXTAREA") {
    event.preventDefault();
    form?.requestSubmit();
  }
  if (event.key === "Enter" && !event.shiftKey && input.tagName === "TEXTAREA") {
    event.preventDefault();
    form?.requestSubmit();
  }
});

for (const button of document.querySelectorAll("[data-open-settings]")) {
  button.addEventListener("click", () => {
    if (settings?.showModal) settings.showModal();
  });
}
for (const button of document.querySelectorAll("[data-close-settings]")) {
  button.addEventListener("click", () => settings?.close());
}
settings?.addEventListener("click", (event) => {
  if (event.target === settings) settings.close();
});
document.querySelector("[data-toggle-motion]")?.addEventListener("change", (event) => {
  setMotion(event.target.checked);
});
document.querySelector("[data-toggle-glass]")?.addEventListener("change", (event) => {
  body.classList.toggle("no-glass", !event.target.checked);
});

window.addEventListener("keydown", (event) => {
  if (settings?.open) return;
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.target instanceof HTMLElement && /^(INPUT|TEXTAREA)$/.test(event.target.tagName)) return;
  if (event.key === "Escape" && concept === "atlas") {
    event.preventDefault();
    setMode("atlas");
    return;
  }
  const number = Number(event.key);
  if (number >= 1 && number <= 5) {
    setMode(["talk", "think", "act", "see", "you"][number - 1]);
    return;
  }
  if (event.key === "/") {
    event.preventDefault();
    input?.focus();
  }
  if (event.key.toLowerCase() === "a" && concept === "atlas") setMode("atlas");
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
  else if (motionOn) start();
});

if (core && canvas) {
  if (typeof ResizeObserver === "function") new ResizeObserver(fit).observe(canvas.parentElement);
  window.addEventListener("resize", fit, { passive: true });
  fit();
  requestAnimationFrame(fit);
}

const hash = decodeURIComponent(location.hash.replace("#", ""));
setMode(allowed.includes(hash) ? hash : body.dataset.mode || "talk", { silent: true });
grow();
setMotion(motionOn);
