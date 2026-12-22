// The phone's orb and live ribbon must follow measured sound, not a loop.
// Run with: node tools/phone-check/audio-visual.test.cjs
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = path.resolve(__dirname, "../..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const orb = read("docs/app/orb.js");
const pillars = read("docs/app/pillars.js");
const index = read("docs/app/index.html");
const native = read("docs/app/native.js");
const edge = read("docs/app/edge-glow.js");
const voice = read("android/app/src/main/java/com/novaizuki/mobile/IzukiVoice.java");
const service = read("android/app/src/main/java/com/novaizuki/mobile/IzukiAccessibilityService.java");
const plugin = read("android/app/src/main/java/com/novaizuki/mobile/IzukiControlPlugin.java");

let checks = 0;
const check = (ok, what) => {
  checks++;
  assert.ok(ok, what);
};

// ---- real level rules, executed from the shipped source ----------------
const from = orb.indexOf("  const heard =");
const to = orb.indexOf("  const parse =");
assert.ok(from > 0 && to > from, "the level rules are in orb.js");
const rules = orb.slice(from, to);
const Audio = new Function("window", rules + "\nreturn window.IzukiAudio;")({});
check(typeof Audio.stepLevel === "function", "the level smoother is shipped");
check(typeof Audio.soundFor === "function", "the source chooser is shipped");
check(Audio.clampLevel(NaN) === 0 && Audio.clampLevel(-1) === 0 && Audio.clampLevel(2) === 1, "levels are clamped");
const rise = Audio.stepLevel(0, 1, 0.05);
const fall = Audio.stepLevel(1, 0, 0.05);
check(rise > fall && rise < 1 && fall > 0, "attack is quicker than release and neither jumps");
check(Audio.stepLevel(0.4, 0.4, 0.05) === 0.4, "a steady level stays steady");
check(/heard\.mic/.test(rules) && /heard\.voice/.test(rules), "microphone and Izuki voice are separate sources");
check(/if \(m === "listening"\) return fresh\(heard\.mic/.test(rules), "listening prefers the microphone");
check(/if \(m === "speaking"\) return Math\.max\(clampLevel\(measured\), fresh\(heard\.voice/.test(rules), "speaking prefers the measured reply, then TTS");

// ---- no invented speech amplitude -------------------------------------
check(!/Math\.random/.test(orb), "the orb has no random amplitude");
check(!/Math\.sin\(now \/ 150\)|if \(mode === "speaking".*kick/s.test(orb), "there is no sine/random speaking fallback");
check(!/Math\.random/.test(voice), "Android TTS has no random word pulse");
check(!/Math\.sin\(t \* 6\.6\)|Math\.sin\(t \* 2\.1\)/.test(service), "the native talk orb has no sine fallback");
check(/waveEnvelope\(buffer\)/.test(orb) && /measured/.test(orb), "the decoded WAV envelope drives the orb");
check(/trackAudio\(player,url\)/.test(orb) && /audioTrack/.test(orb), "the local reply WAV is the speaking source");

// ---- Android real levels ----------------------------------------------
check(/onRmsChanged\(float db\).*voiceLevel\([^;]+, "mic"\)/s.test(voice), "Android microphone RMS is tagged as mic");
check(/startTtsMeter/.test(voice) && /Visualizer/.test(voice), "Android TTS output is measured with a Visualizer");
check(/generateAudioSessionId/.test(voice) && /KEY_PARAM_SESSION_ID/.test(voice), "TTS is given an explicit session for the output meter");
check(/ttsSession <= 0/.test(voice) && /if \(clip == null\) startTtsMeter/.test(voice), "session 0 and recorded clips never borrow the TTS meter");
check(/stopTtsMeter\(\)/.test(voice.slice(voice.indexOf("private static void ended"), voice.indexOf("private static void ended") + 900)), "the TTS meter is released when the line ends");
check(/voiceWatch/.test(plugin) && /levelEvent/.test(plugin) && /"level"/.test(plugin), "the native plugin exposes a gated level event");
check(/voiceLevel\(float level, String source\)/.test(service) && /levelEvent\(source, shownLevel\)/.test(service), "native levels keep their source");
check(/\"talk\"\.equals\(orbState\) \? \"voice\"/.test(service) && /wants\.equals\(source\)/.test(service), "a barge-in microphone cannot drive the talking native orb");
check(/watchVoiceLevel/.test(native) && /onVoiceLevel/.test(native), "native.js forwards the gated meter");

// ---- the page uses it, with a dedicated ribbon ------------------------
check(/id="live-wave"/.test(index) && /class="live-wave"/.test(index), "the live call has a dedicated ribbon");
check(/IzukiOrb\.wave\(\$\("live-wave"\), "flow"\)/.test(index), "the live call draws the voice flow");
check(/IzukiOrb\.wave\(\$\("chat-wave-canvas"\), "flow"\)/.test(index), "the chat composer draws the voice flow");
check(/function paintFlow\(r, now\)/.test(orb) && /pillarsLib\.drawVoice/.test(orb), "the phone paints the shared voice bars");
check(/if \(r\?\.look === "flow"\) return waveLook === "auto" \? "flow" : waveLook/.test(orb), "the voice flow is the automatic look for composers, and the person's own look still wins");
check(/#live\[data-orb="listening"\] #live-orb canvas \{ display: none; \}/.test(index), "the round orb steps aside while the call listens");
check(/#live\[data-orb="listening"\] \.live-wave \{[^}]*height: clamp\(72px, 24vh, 140px\)/.test(index), "the voice flow grows across the call while listening");
check(/#live\[data-orb="listening"\] \.live-wave \{ height: 38px; \}/.test(index), "the listening flow shrinks with the short-screen rule");
check(/#live\[data-orb="listening"\] \.live-wave \{ width: min\(58vw, 320px\); height: 22px; margin: 0; \}/.test(index), "the listening flow fits a landscape or keyboard-up screen");
check(/#live\[data-orb="listening"\] #live-orb \{ width: 46px; height: 46px; \}/.test(index), "the listening stop key shrinks on a very short screen");
check(/live-wave"\)\.onclick = \(\) => \{ if \(orbState === "listening"\) tapTalk\(\); \};/.test(index), "tapping the flow finishes the listen like the orb, and never starts the mic");
check(/syncNativeLevelWatch/.test(index) && /!document\.hidden/.test(index), "the native meter is off while the page is hidden");
check(/source === "mic" && orbState === "listening"/.test(index) && /source === "voice" && orbState === "speaking"/.test(index), "the page routes each source only to its state");
check(/min\(84vw, 440px\)/.test(index) && /max-height: 680px/.test(index) && /max-width: 360px/.test(index), "the ribbon is responsive at narrow and short sizes");
check(/devicePixelRatio/.test(orb) && /Math\.min\(2,/.test(orb), "the ribbon caps its pixel buffer at 2x");
check(/document\.hidden/.test(orb) && /!shown\.length && !flowing\.length/.test(orb), "the animation loop stops with nothing visible");
check(/window\.IzukiEdge\?\.level\(level\)/.test(orb), "the edge glow uses the same smoothed level");
check(/level\(v\)/.test(edge) || /level\(v\) \{/.test(edge), "the edge glow exposes a level input");

// ---- states and reduced motion ----------------------------------------
for (const state of ["idle", "listening", "thinking", "speaking"]) {
  check(new RegExp(`\\b${state}:\\s*\\{`).test(orb), `the ${state} palette still exists`);
}
check(/prefers-reduced-motion/.test(orb) && /const still = reduced/.test(orb), "reduced motion has a still rendering");
check(/mode = PALETTES\[m\] \? m : "idle"/.test(orb), "unknown modes fall back to idle");
check(/stepLevel\(level, goal, dt\)/.test(orb), "state transitions use the same smoother");

// ---- the shipped loop and ribbon really run --------------------------
// The page can't be mounted on a phone here, but the orb's own drawing loop is
// exercised with a tiny canvas. The next frame is driven by hand so the test
// proves the measured level reaches the ribbon rather than only checking text.
const gradient = () => ({ addColorStop() {} });
const ctx = new Proxy({}, {
  get(_t, key) {
    if (key === "createLinearGradient" || key === "createRadialGradient" || key === "createConicGradient") return gradient;
    return () => {};
  },
  set() { return true; },
});
const canvas = {
  width: 320, height: 46, clientWidth: 320, clientHeight: 46, isConnected: true,
  getContext: () => ctx,
  getBoundingClientRect: () => ({ width: 320, height: 46, top: 0, bottom: 46 }),
  addEventListener() {},
};
const frames = [];
const win = { devicePixelRatio: 2, IzukiEdge: { level() {}, mode() {} } };
const doc = {
  hidden: false, createElement: () => ({ ...canvas, getContext: () => ctx }),
  addEventListener() {},
};
const store = { getItem: () => null, setItem() {}, removeItem() {} };
const now = { t: 1000 };
const perf = { now: () => now.t };
const raf = (fn) => { frames.push(fn); return frames.length; };
const source = orb.replace(
  /Promise\.all\(\[import\('\.\/water-orb\.js'\),[\s\S]*?\.catch\(\(\) => \{\}\);/,
  "",
);
new Function("window", "document", "performance", "requestAnimationFrame", "addEventListener", "localStorage", "matchMedia", source)(
  win, doc, perf, raf, () => {}, store, () => ({ matches: false }),
);
win.IzukiOrb.wave(canvas);
win.IzukiOrb.mode("listening");
win.IzukiOrb.level(0.8, "mic");
now.t = 1033;
const frame = frames.shift();
check(typeof frame === "function", "the ribbon schedules an animation frame");
frame(1033);
check(win.IzukiOrb.state().level > 0, "the measured microphone level moves the rendered orb");
check(win.IzukiOrb.state().source === "mic", "a listening frame reports the microphone source");
win.IzukiOrb.mode("speaking");
win.IzukiOrb.level(0.9, "voice");
now.t = 1066;
const next = frames.shift();
check(typeof next === "function", "the loop keeps a frame scheduled while visible");
next(1066);
check(win.IzukiOrb.state().source === "voice", "a speaking frame reports Izuki's own source");

// A chat current collapsed by CSS (height 0) must not keep the shared animation
// loop awake. Its width is still the full composer width, so the old width-only
// test animated a one-pixel ribbon at 30 fps for the whole time the page was open.
check(/box\.height > 0/.test(orb), "the loop ignores a ribbon collapsed to zero height");
const pending = frames.shift();
check(typeof pending === "function", "a frame is pending while the ribbon is visible");
canvas.isConnected = false;
const collapsed = {
  ...canvas,
  clientHeight: 0,
  getBoundingClientRect: () => ({ width: 320, height: 0, top: 0, bottom: 0 }),
};
win.IzukiOrb.wave(collapsed);
win.IzukiOrb.kick();
pending(1100);
check(frames.length === 0, "a collapsed ribbon does not schedule another frame");

// ---- one shared pillar engine, not a per-screen copy --------------------
check(/function paintBars\(r, now\)/.test(orb), "the rounded pillars are part of the shared engine");
check(/import\('\.\/pillars\.js'\)/.test(orb) && /pillarsLib\.drawPillars/.test(orb), "the phone draws the one shared pillar module");
check(/export function drawPillars/.test(pillars), "the pillar renderer is one shared implementation");
check(/export function drawVoice/.test(pillars) && !/export function drawFlow/.test(pillars), "the voice bars are one shared drawing too");
check(/ctx\.roundRect\(x, y, barW, bh, rad\)/.test(pillars), "every bar has a rounded cap");
check(!/createLinearGradient|PILLAR_COLORS|bloom/.test(pillars.slice(0, pillars.indexOf("export function drawVoice"))), "the pillars are one quiet ink: no gradient, no bloom");
check(/if \(o\.muted\)/.test(pillars) && /roundRect\(0, mid - 1, w, 2, 1\)/.test(pillars), "muted is a still rule in the same renderer");
check(/const LOOKS = \["auto", "bars", "current", "minimal", "off"\]/.test(orb), "one setting covers every surface");
check(/function paintMinimal/.test(orb), "the minimal line is a real choice");
check(/window\.IzukiWave = \{/.test(orb), "the shared component is exposed for future screens");
check(/if \(resolveLook\(r\) === "off"\) return false/.test(orb), "a surface set to Off gets no animation frames");
check(/IzukiOrb\.level\(Math\.min\(1, v \* 9\), "mic"\);[\s\S]{0,160}IzukiOrb\.bands\(bands\)/.test(index), "the call meter feeds real bands to the same engine");
check(/id="wave-look"[\s\S]{0,1000}<option value="auto"[\s\S]{0,240}<option value="bars"[\s\S]{0,240}<option value="current"[\s\S]{0,240}<option value="minimal"[\s\S]{0,240}<option value="off"/.test(index), "Settings offers Automatic, Vertical waveform, Orb, Minimal and Off");
check(typeof win.IzukiWave?.look === "function" && win.IzukiOrb.state().look === "auto", "the shared engine starts on Automatic");
win.IzukiWave.look("off");
check(win.IzukiOrb.state().look === "off", "the chosen look is global");
win.IzukiWave.mute(true);
check(win.IzukiOrb.state().muted === true, "muted is its own reported state");
win.IzukiWave.bands({ low: 0.2, mid: 0.5, high: 0.8 });
check(win.IzukiOrb.state().bands.high === 0.8, "measured bands reach the engine");

console.log(`audio-visual: ${checks} checks passed`);
