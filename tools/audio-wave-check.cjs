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

// Pillars wear the gradient at every size. Short strips (the chat waveform,
// 24 px high) used to be painted in the canvas's default black because the
// fill style was only set inside the bloom branch.
const pillarsSource = fs.readFileSync(path.join(root, "docs/app/pillars.js"), "utf8");
const pillarsJs = ts.transpileModule(pillarsSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, allowJs: true },
  fileName: "pillars.js",
}).outputText;
const pillars = { exports: {} };
new Function("exports", "module", pillarsJs)(pillars.exports, pillars);
for (const size of [{ width: 44, height: 16 }, { width: 156, height: 24 }]) {
  const fills = [];
  const gradient = { addColorStop() {} };
  const fake = {
    globalAlpha: 1,
    fillStyle: "#000",
    clearRect() {},
    beginPath() {},
    roundRect() {},
    fill() { fills.push(fake.fillStyle); },
    createLinearGradient() { return gradient; },
  };
  pillars.exports.drawPillars(fake, {
    width: size.width,
    height: size.height,
    count: 9,
    barWidth: 2,
    live: true,
    sample: () => 0.5,
    colors: pillars.exports.PILLAR_COLORS,
    state: {},
  });
  assert.ok(fills.length >= 9, `pillars draw bars at ${size.width}×${size.height}`);
  assert.ok(fills.every((f) => f === gradient), `pillars wear their gradient at ${size.width}×${size.height}, not black`);
}


// The voice flow: strands and beads across the width, in the app colours,
// driven by measured levels only. Silent is dim and low; loud lifts the
// strands and brightens the beads; reduced motion holds every bead still.
function flowProbe() {
  const arcs = [];
  const strokes = [];
  const stops = [];
  let fills = 0;
  const gradient = { addColorStop(at, col) { stops.push(col); } };
  const fake = {
    globalAlpha: 1,
    fillStyle: "#000",
    strokeStyle: "#000",
    lineWidth: 1,
    lineCap: "",
    lineJoin: "",
    clearRect() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arc(x, y, r) { arcs.push({ x, y, r, alpha: fake.globalAlpha, fill: fake.fillStyle }); },
    fill() { fills += 1; },
    stroke() { strokes.push({ alpha: fake.globalAlpha, width: fake.lineWidth }); },
    createLinearGradient() { return gradient; },
    roundRect() {},
  };
  return { fake, arcs, strokes, stops, fills: () => fills };
}
assert.ok(!/Math\.random/.test(pillarsSource), "no random amplitude in the shared sound picture");
assert.equal(typeof pillars.exports.drawFlow, "function", "the shared flow drawing is exported");
const flowColors = pillars.exports.PILLAR_COLORS;
const runFlow = (opts) => {
  const probe = flowProbe();
  pillars.exports.drawFlow(probe.fake, { width: 420, height: 46, live: true, sample: () => 0.9, colors: flowColors, ...opts });
  return probe;
};
const spreadOf = (probe) => {
  const ys = probe.arcs.map((a) => a.y);
  return ys.length ? Math.max(...ys) - Math.min(...ys) : 0;
};
const loud = runFlow({ time: 2.5 });
const quiet = runFlow({ time: 2.5, sample: () => 0 });
assert.ok(loud.arcs.length >= 20, `beads are drawn across the flow (got ${loud.arcs.length})`);
assert.ok(loud.strokes.length >= 5, `strands are drawn across the flow (got ${loud.strokes.length})`);
assert.ok(loud.fills() >= 1, "the flow has a soft body behind the strands");
assert.ok(flowColors.every((c) => loud.stops.includes(c)), "the flow gradient wears the app colours");
assert.ok(loud.arcs.some((a) => flowColors.includes(a.fill)), "beads wear the app colours");
assert.ok(loud.arcs.some((a) => a.fill === "rgba(255,255,255,0.94)"), "beads have a bright core");
assert.ok(spreadOf(loud) > spreadOf(quiet) + 4, `a loud voice lifts the strands (${spreadOf(quiet).toFixed(1)} -> ${spreadOf(loud).toFixed(1)})`);
const bigBeads = (probe) => probe.arcs.filter((a) => a.r > 4 && flowColors.includes(a.fill)).length;
assert.ok(bigBeads(loud) > bigBeads(quiet), `the beads swell with the voice (${bigBeads(quiet)} -> ${bigBeads(loud)})`);
// Two frames on one canvas: motion is kept per canvas between frames.
const twoFrames = (a, b) => {
  const probe = flowProbe();
  const draw = (o) => {
    probe.arcs.length = 0;
    pillars.exports.drawFlow(probe.fake, { width: 420, height: 46, live: true, sample: () => 0.9, colors: flowColors, ...o });
    return probe.arcs.map((x) => x.x);
  };
  return [draw(a), draw(b)];
};
const [flowA, flowB] = twoFrames({ time: 1 }, { time: 1.05 });
assert.notDeepEqual(flowA.map(Math.round), flowB.map(Math.round), "beads travel over time");
const [hushA, hushB] = twoFrames({ time: 1, sample: () => 0 }, { time: 1.05, sample: () => 0 });
assert.deepEqual(hushA, hushB, "a silent mic holds the flow still (no fake motion)");
const [softA, softB] = twoFrames({ time: 100, sample: () => 0.1 }, { time: 100.033, sample: () => 0.11 });
const jump = Math.max(...softA.map((x, i) => { const d = Math.abs(x - softB[i]); return Math.min(d, 420 - d); }));
assert.ok(jump < 6, `a small level change moves beads a little, not across the flow (${jump.toFixed(1)}px)`);
const stillA = runFlow({ time: 1, reduced: true });
const stillB = runFlow({ time: 2, reduced: true });
assert.deepEqual(stillA.arcs.map((a) => [Math.round(a.x * 10), Math.round(a.y * 10)]), stillB.arcs.map((a) => [Math.round(a.x * 10), Math.round(a.y * 10)]), "reduced motion holds every bead still");
assert.ok(spreadOf(stillA) > spreadOf(runFlow({ time: 1, reduced: true, sample: () => 0 })) + 4, "reduced motion keeps the measured shape");
const mutedFlow = runFlow({ muted: true });
assert.equal(mutedFlow.arcs.length, 0, "muted is one calm rule, not beads");
assert.ok(mutedFlow.fills() >= 1, "muted still draws the rule");
for (const size of [{ width: 320, height: 42 }, { width: 520, height: 140 }]) {
  const probe = runFlow({ width: size.width, height: size.height });
  assert.ok(probe.arcs.length >= 20 && probe.arcs.every((a) => a.x >= 0 && a.x <= size.width && a.y >= -1 && a.y <= size.height + 1), `beads stay inside the ${size.width}x${size.height} strip`);
}

console.log("audio-wave: all checks passed");