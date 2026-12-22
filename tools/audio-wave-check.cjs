// The audio-visual model is pure, so it can be run here without React, Edge,
// a microphone or a speaker. This also pins the two regressions the owner
// reported: a frozen compact waveform and a made-up speaking pulse.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const source = fs.readFileSync(path.join(root, "src/lib/audioVisual.ts"), "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  fileName: "audioVisual.ts",
}).outputText;
const loaded = { exports: {} };
new Function("exports", "module", js)(loaded.exports, loaded);
const { FRAME_MS, LevelHistory, levelForState, peakToLevel, smoothLevel, wavePhaseSpeed } = loaded.exports;

assert.equal(FRAME_MS, 33);
assert.equal(peakToLevel(0), 0);
assert.equal(peakToLevel(1), 1);
assert.ok(peakToLevel(0.02) > peakToLevel(0.01));
assert.equal(peakToLevel(-4), 0);
assert.equal(peakToLevel(4), 1);
assert.equal(peakToLevel(Number.NaN), 0);

const rise = smoothLevel(0, 1, FRAME_MS);
const fall = 1 - smoothLevel(1, 0, FRAME_MS);
assert.ok(rise > 0.2 && rise < 0.6, "a peak is heard within a few frames");
assert.ok(fall < rise, "release is gentler than attack");
assert.equal(smoothLevel(0, 1, 0), 0, "no time cannot move the level");
assert.equal(smoothLevel(Number.NaN, Number.NaN, 33), 0, "bad input settles to silence");

const history = new LevelHistory(4);
history.push(0.1);
history.push(0.2);
history.push(0.3);
history.push(0.4);
assert.equal(history.sample(0), 0.1);
assert.equal(history.sample(1), 0.4);
assert.equal(history.peak(), 0.4);
history.push(0.5);
assert.equal(history.sample(0), 0.2, "the ring forgets the oldest level first");
assert.equal(history.sample(1), 0.5);
history.clear();
assert.equal(history.peak(), 0);

assert.equal(levelForState("idle", 0.9), 0);
assert.equal(levelForState("paused", 0.9), 0);
assert.ok(levelForState("thinking", 0) > 0 && levelForState("thinking", 0) < 0.2);
assert.equal(levelForState("listening", 0.73), 0.73);
assert.equal(levelForState("speaking", 0.42), 0.42);

assert.equal(wavePhaseSpeed(0.8, false), 0, "paused is still");
assert.ok(wavePhaseSpeed(0.8, true) > wavePhaseSpeed(0.1, true));

const island = fs.readFileSync(path.join(root, "src/components/Island.tsx"), "utf8");
const waveform = fs.readFileSync(path.join(root, "src/components/AudioWaveform.tsx"), "utf8");
assert.match(island, /<Waveform[^>]+frozen=\{calm\}/, "the compact pill must not be permanently frozen");
assert.doesNotMatch(island, /style=\{waveFor\(wave, live\.m\.title\)\} frozen \/>/, "no always-frozen compact waveform");
assert.doesNotMatch(waveform, /Math\.random/, "speaking must never be a random pulse");
assert.match(waveform, /history\.current\.sample/, "the shape follows measured history");
assert.match(waveform, /holdSystemMeter/, "the meter is leased by the visible waveform");
assert.match(waveform, /if \(\(!playing && !listen\) \|\| frozen \|\| !visible\) return;/, "hidden and paused waveforms stop the meter");
assert.match(waveform, /export function useSystemMeter/, "a surface can lease the output meter without a media session");
assert.match(waveform, /smoothLevel\(shown\.current, wanted, dtMs\)/, "decay follows the real frame time");
assert.match(waveform, /ctx\.globalAlpha = 0\.17 \+ shown\.current \* 0\.1/, "the measured band gives the ribbon weight");
assert.match(waveform, /__izukiAudioDebug/, "development diagnostics are exposed");
assert.match(waveform, /localStorage\.getItem\("izukiAudioDebug"\) === "1"/, "diagnostics are opt-in");
assert.match(island, /useSystemMeter\(!!visualizing\)/, "visualisation on leases the meter even without media");
assert.equal((island.match(/listen=\{!!visualizing\}/g) || []).length, 2, "both Island waveforms follow the output mix");

const media = fs.readFileSync(path.join(root, "src-tauri/src/media.rs"), "utf8");
assert.match(media, /fn meter_needs_reopen/);
assert.match(media, /reopen_if_changed/);
assert.match(media, /CoUninitialize/);
assert.match(media, /island-audio-level/);

// The live mic reading used by the chat orb and waveform: fresh readings are
// live, stale ones fall back, and bad input is silence.
const { readMicLevel, setMicLevel } = loaded.exports;
setMicLevel(0.6, 1000);
assert.deepEqual(readMicLevel(1100), { level: 0.6, live: true });
assert.deepEqual(readMicLevel(1400), { level: 0.6, live: false }, "a stale reading is no longer live");
setMicLevel(Number.NaN, 2000);
assert.equal(readMicLevel(2000).level, 0, "a bad reading settles to silence");
setMicLevel(4, 3000);
assert.equal(readMicLevel(3000).level, 1, "a loud reading is clamped");

// Pillars are one quiet ink at every size (never the canvas's default black,
// never a neon gradient), and with no sound they stand still.
const pillarsSource = fs.readFileSync(path.join(root, "docs/app/pillars.js"), "utf8");
const pillarsJs = ts.transpileModule(pillarsSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, allowJs: true },
  fileName: "pillars.js",
}).outputText;
const pillars = { exports: {} };
new Function("exports", "module", pillarsJs)(pillars.exports, pillars);
for (const size of [{ width: 44, height: 16 }, { width: 156, height: 24 }]) {
  const fills = [];
  const fake = {
    globalAlpha: 1,
    fillStyle: "#000",
    clearRect() {},
    beginPath() {},
    roundRect() {},
    fill() { fills.push(fake.fillStyle); },
    createLinearGradient() { throw new Error("the pillars use one ink, no gradient"); },
  };
  pillars.exports.drawPillars(fake, {
    width: size.width,
    height: size.height,
    count: 9,
    barWidth: 2,
    live: true,
    sample: () => 0.5,
    ink: "rgb(10, 20, 30)",
    state: {},
  });
  assert.equal(fills.length, 9, `one bar each, no bloom copies, at ${size.width}×${size.height}`);
  assert.ok(fills.every((f) => f === "rgb(10, 20, 30)"), `pillars wear the one ink at ${size.width}×${size.height}`);
}
{
  const frame = (time) => {
    const rects = [];
    const fake = { globalAlpha: 1, fillStyle: "", clearRect() {}, beginPath() {}, fill() {}, roundRect(...a) { rects.push(a.join(",")); } };
    const state = {};
    for (let k = 0; k < 20; k++) pillars.exports.drawPillars(fake, { width: 156, height: 24, live: false, time: time + k, state });
    return rects.slice(-20).join("|");
  };
  assert.equal(frame(0), frame(37.3), "silent pillars do not wiggle on a timer");
  assert.equal(pillars.exports.PILLAR_COLORS, undefined, "the neon pillar gradient is gone");
}


// The voice bars: thin bars mirrored on a centre line, one quiet ink, the
// newest at the right flowing left, driven by measured levels only. Silence is
// a still row of dots; reduced motion never glides.
function voiceProbe() {
  const bars = [];
  const fake = {
    globalAlpha: 1,
    fillStyle: "#000",
    clearRect() { bars.length = 0; },
    beginPath() {},
    roundRect(x, y, w, h) { fake._last = { x, y, w, h, alpha: fake.globalAlpha, fill: fake.fillStyle }; },
    fill() { if (fake._last) bars.push(fake._last); fake._last = null; },
    createLinearGradient() { throw new Error("the voice bars use one ink, no gradient"); },
    arc() { throw new Error("no beads or dots of light"); },
    stroke() { throw new Error("no strands"); },
  };
  return { fake, bars };
}
assert.ok(!/Math\.random/.test(pillarsSource), "no random amplitude in the shared sound picture");
assert.equal(typeof pillars.exports.drawVoice, "function", "the shared voice bars are exported");
assert.equal(pillars.exports.drawFlow, undefined, "the strands-and-beads flow is gone");
const W = 420, H = 46;
const voice = (probe, opts) => {
  pillars.exports.drawVoice(probe.fake, { width: W, height: H, live: true, sample: () => 0, ...opts });
  return probe.bars.map((b) => ({ ...b }));
};
// Speak for half a second, then go quiet.
const talk = voiceProbe();
let frame = [];
for (let t = 0; t <= 0.5; t += 1 / 30) frame = voice(talk, { time: t, sample: () => 0.8 });
const loudBars = frame.filter((b) => b.h > 10);
assert.ok(loudBars.length >= 5, `speaking draws tall bars (got ${loudBars.length})`);
assert.ok(frame.every((b) => Math.abs(b.y + b.h / 2 - H / 2) < 0.01), "every bar is mirrored on the centre line");
assert.ok(frame.every((b) => b.fill === "rgba(242,244,248,0.92)"), "one quiet ink, no gradient");
assert.ok(frame.every((b) => b.w <= 3), "the bars are thin");
const newest = Math.max(...loudBars.map((b) => b.x));
assert.ok(newest > W * 0.9, "the newest sound is at the right edge");
// It keeps flowing left while sound is still in the row.
for (let t = 0.5 + 1 / 30; t <= 1.0; t += 1 / 30) frame = voice(talk, { time: t });
const movedTo = Math.max(...frame.filter((b) => b.h > 10).map((b) => b.x));
assert.ok(movedTo < newest - 20, `the spoken bars flow left (${newest.toFixed(0)} -> ${movedTo.toFixed(0)})`);
const oldest = frame.filter((b) => b.x < W * 0.1);
assert.ok(oldest.every((b) => b.alpha < 0.5), "older bars fade out at the left edge");
// A silent mic from the start: a still row of dots, frame after frame.
const hush = voiceProbe();
const h1 = voice(hush, { time: 1 });
const h2 = voice(hush, { time: 1.6 });
assert.ok(h1.length >= 50 && h1.every((b) => b.h === b.w), "silence is a row of dots");
assert.deepEqual(h1, h2, "a silent mic holds still (no fake motion)");
// Louder is taller.
const tallest = (lvl) => {
  const p = voiceProbe();
  let f = [];
  for (let t = 0; t <= 0.3; t += 1 / 30) f = voice(p, { time: t, sample: () => lvl });
  return Math.max(...f.map((b) => b.h));
};
assert.ok(tallest(0.9) > tallest(0.2) + 8, "a louder voice draws taller bars");
// Reduced motion: bars step, never glide between frames.
const calm = voiceProbe();
let c1 = [];
for (let t = 0; t <= 0.3; t += 1 / 30) c1 = voice(calm, { time: t, sample: () => 0.8, reduced: true });
const onGrid = c1.every((b) => { const k = (c1[0].x - b.x) / 5.5; return Math.abs(k - Math.round(k)) < 1e-6; });
assert.ok(onGrid, "reduced motion keeps the bars on the grid");
// Within one 70 ms step, with sound, the bars stay exactly where they were
// (absolute x, so a shared glide offset can't hide).
const sx = (o) => voice(o.p, { time: o.t, sample: () => 0.8, reduced: o.r }).map((b) => b.x);
const still = { p: voiceProbe(), r: true }, moving = { p: voiceProbe(), r: false };
for (const o of [still, moving]) for (let t = 0; t <= 0.3; t += 1 / 30) sx({ ...o, t });
assert.deepEqual(sx({ ...still, t: 0.31 }), sx({ ...still, t: 0.34 }), "reduced motion: no glide inside a step");
assert.notDeepEqual(sx({ ...moving, t: 0.31 }), sx({ ...moving, t: 0.34 }), "full motion glides (so the check above can fail)");
// Muted is one calm rule.
const mute = voiceProbe();
const m = voice(mute, { muted: true });
assert.equal(m.length, 1, "muted is one calm rule");
// Bars stay inside every strip size.
for (const size of [{ width: 320, height: 42 }, { width: 520, height: 140 }, { width: 120, height: 22 }]) {
  const p = voiceProbe();
  let f = [];
  for (let t = 0; t <= 0.4; t += 1 / 30) {
    pillars.exports.drawVoice(p.fake, { ...size, live: true, sample: () => 1, gain: 1.2, time: t });
    f = p.bars;
  }
  assert.ok(f.length >= 10 && f.every((b) => b.x >= -3 && b.x + b.w <= size.width + 0.01 && b.y >= 0 && b.y + b.h <= size.height), `bars stay inside the ${size.width}x${size.height} strip`);
}

console.log("audio-wave: all checks passed");