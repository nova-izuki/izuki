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

console.log("audio-wave: all checks passed");