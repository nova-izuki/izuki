// App colours and the hide/show key: "Auto" must never turn the app yellow,
// and Ctrl+Alt+H must tuck Izuki whenever it is on screen (not only when
// another app is in front). Runs the real TS helpers through esbuild.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";

const root = path.resolve(import.meta.dirname, "..");

async function load(entry, stubs) {
  const { outputFiles } = await build({
    entryPoints: [path.join(root, entry)],
    bundle: true,
    write: false,
    platform: "node",
    format: "cjs",
    external: ["@tauri-apps/api/window", "@tauri-apps/plugin-global-shortcut"],
    plugins: stubs
      ? [{
          name: "stubs",
          setup(b) {
            b.onResolve({ filter: /^(react|\.\/ipc|\.\/hotkeys|\.\/store)$/ }, (args) => ({ path: args.path, namespace: "stub" }));
            b.onLoad({ filter: /.*/, namespace: "stub" }, (args) => ({ contents: stubs[args.path] || "module.exports = {};" }));
          },
        }]
      : [],
  });
  const module = { exports: {} };
  new Function("module", "exports", outputFiles[0].text)(module, module.exports);
  return module.exports;
}

// --- App colours: Auto never picks a warm (yellow/orange) theme, at any hour.
const themes = await load("src/lib/themes.ts");
for (let hour = 0; hour < 24; hour++) {
  const key = themes.autoTheme(hour);
  assert.ok(key === "ocean" || key === "nova", "Auto at " + hour + ":00 must stay cool, got " + key);
}
assert.equal(themes.autoTheme(6), "nova", "early morning is violet Nova, not gold");
assert.equal(themes.autoTheme(9), "ocean", "morning is ocean blue");
assert.equal(themes.autoTheme(14), "ocean", "afternoon is ocean blue");
assert.equal(themes.autoTheme(18), "ocean", "early evening is ocean blue");
assert.equal(themes.autoTheme(21), "nova", "night is violet Nova");
const gold = themes.THEMES.gold;
assert.ok(gold, "Gold stays available as a manual choice");
assert.deepEqual(themes.themeColours("gold", "").a, gold.a, "choosing Gold still paints gold");
assert.deepEqual(themes.themeColours("auto", "", new Date(2026, 11, 20, 8, 0)).a, themes.THEMES.ocean.a, "Auto at 8:00 uses the ocean colours");
assert.deepEqual(themes.themeColours("auto", "", new Date(2026, 11, 20, 23, 0)).a, themes.THEMES.nova.a, "Auto at 23:00 uses Nova colours");
assert.deepEqual(themes.themeColours("custom", "#123456").a, [18, 52, 86], "a custom colour is still used");

// --- Ctrl+Alt+H: tuck whenever Izuki is on screen, bring it back when it isn't.
const toggle = await load("src/lib/windowToggle.ts", {
  react: "exports.useSyncExternalStore = (subscribe, get) => get();",
  "./ipc": "exports.EV = { settingsChanged: 'izuki://settings-changed' }; exports.IS_TAURI = false; exports.on = async () => () => {};",
  "./hotkeys": "exports.canonicalShortcut = (s) => s;",
  "./store": "exports.useIzuki = { getState: () => ({ settings: {} }) };",
});
assert.equal(toggle.DEFAULT_TUCK_KEY, "Ctrl+Alt+H", "the hide/show key is still Ctrl+Alt+H");
assert.equal(toggle.tuckOrBringBack(true, false), "tuck", "visible Izuki is tucked, even when another app is in front");
assert.equal(toggle.tuckOrBringBack(false, true), "back", "minimised Izuki comes back");
assert.equal(toggle.tuckOrBringBack(false, false), "back", "Izuki hidden in the tray comes back");
assert.equal(toggle.tuckOrBringBack(true, true), "back", "a still-minimised window comes back");
const cap = JSON.parse(fs.readFileSync(path.join(root, "src-tauri/capabilities/window-toggle.json"), "utf8"));
for (const perm of ["core:window:allow-is-minimized", "core:window:allow-is-visible"]) {
  assert.ok(cap.permissions.includes(perm), "window-toggle capability grants " + perm);
}
console.log("theme-check: Auto stays cool at every hour, Gold stays a manual pick, and the hide/show key tucks whenever Izuki is on screen.");
