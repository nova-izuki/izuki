// The midnight glass home's one-tap starts, from the real page code
// (docs/app/index.html): the phone-only guides (screen, autopilot, wake
// word...) show only in the phone app. In a plain web browser they can't
// work, so only Talk and the PC.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.resolve(__dirname, "../../docs/app/index.html"), "utf8");
const start = html.indexOf('    const tiles = el("div", "fh-tiles");');
const end = html.indexOf("    w.appendChild(tiles);", start);
assert.ok(start > 0 && end > start, "the tiles block is where the test expects it");
const code = html.slice(start, end);

function labels(onAndroid, onIOS) {
  const made = [];
  const el = (_tag, cls, text) => {
    const n = { cls, text, kids: [], append(...k) { this.kids.push(...k); }, appendChild(k) { this.kids.push(k); }, set innerHTML(_) {} };
    return n;
  };
  const ctx = vm.createContext({ el, guideSvg: () => "", GUIDE_ICON: {}, talk() {}, openGuide() {}, $: () => null, onAndroid, onIOS, made });
  vm.runInContext(code + "\nmade.push(...tiles.kids.map((b) => b.kids[1].text));", ctx);
  return made;
}

assert.deepEqual(labels(false, false), ["Talk", "Use my PC"], "web: no phone-only starts");
assert.equal(labels(true, false).length, 6, "Android app: six starts");
assert.ok(labels(true, false).includes("Wake word"));
assert.deepEqual(labels(false, true), ["Talk", "Siri", "A screenshot", "Drive mode", "Your PC"], "iPhone: five starts");

// The midnight glass home: the app colour is one faint wash and one accent
// hue; the primary key is the PC's soft-white key (owner, 2026-12-22: nothing
// should look AI-made, so no violet → blue → teal neon); the old flat solid
// colours are gone.
const css = fs.readFileSync(path.resolve(__dirname, "../../docs/app/izuki-os.css"), "utf8");
assert.ok(/el\("div", "welcome midnight"\)/.test(html), "the phone home mounts the midnight glass layout");
assert.ok(!/welcome flat|#78e8d5|#111826/.test(html), "the old flat solid home is gone");
assert.ok(html.includes('title.append(el("span", "fh-hi", greeting() + "."), "What should we do?")'), "one heading: the greeting is part of it, not a line above it");
assert.ok(!html.includes('el("em", "", "do?")') && !html.includes('" 👋"'), "no gradient word and no emoji in the heading");
assert.match(html, /const \[a, b, c\] = ACCENTS\[name\] \|\| ACCENTS\.nova;/, "each app colour carries three colours");
assert.match(html, /h\.style\.setProperty\("--os-a", triple\(a\)\)/, "the chosen app colour sets the RGB triplets");
assert.ok(!html.includes('setProperty("--os-grad"'), "the app colour never repaints the primary key as a gradient");
// The recorder look (2026-12-23): it comes last, and it turns the glass,
// the aurora and the glows off rather than tinting them.
const rec = css.slice(css.indexOf("/* ===== Recorder"));
assert.ok(rec.length > 100, "the recorder section closes the skin");
assert.match(rec, /--os-glass-fill: none;/, "no frosted glass");
assert.match(rec, /--os-glass-shadow: none;/, "no glow shadows");
assert.match(rec, /html\.izos body \{[^}]*background-image: none;/, "the ground is flat, no aurora");
assert.ok(!/backdrop-filter: blur/.test(rec) && !/text-shadow: (?!none)/.test(rec) && !/drop-shadow\(/.test(rec), "nothing blurred or glowing");
assert.ok(css.includes("--os-grad: linear-gradient(#eef0f4, #eef0f4);"), "the phone primary key matches the PC's soft-white key");
// Drawn icons, not emoji: the Settings rows, the key steps, the remote.
const EMOJI = /\p{Extended_Pictographic}/u;
const look = html.slice(html.indexOf("const SETTINGS_LOOK = ["), html.indexOf("const SETTINGS_GROUPS"));
assert.ok(look.includes("ICON.") && !EMOJI.test(look), "Settings rows use drawn icons");
assert.ok(!/el\("span", "go", "/.test(html), "the key steps use drawn icons");
assert.ok(!/eyebrow">(COMMAND CENTRE|YOUR SPACE)/.test(html), "no small label above the sheet headings");
const remote = fs.readFileSync(path.resolve(__dirname, "../../docs/app/remote.js"), "utf8");
assert.ok(!/linear-gradient/.test(remote) && !EMOJI.test(remote.replace(/⌫/g, "")), "the remote: no gradient pad, no emoji");
assert.match(rec, /html\.izos\[data-os\] #live \{[^}]*background: var\(--rc-ground\)/, "a call sits on the plain ground");
// Contrast (WCAG): white on the stop red is small text ("Stop Izuki", 12px), so 4.5:1.
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const stop = rec.match(/--rc-stop: (#[0-9a-f]{6});/i)[1];
const stopRemote = remote.match(/\.izr \.ai \.stop\{background:(#[0-9a-f]{6});[^}]*color:#fff/i)[1];
assert.equal(stopRemote, stop, "the remote's Stop uses the same red as the app");
assert.ok(ratio("#ffffff", stop) >= 4.5, `white on the stop red is ${ratio("#ffffff", stop).toFixed(2)}:1, under 4.5:1`);
assert.ok(ratio(stop, rec.match(/--rc-ground: (#[0-9a-f]{6});/i)[1]) >= 3, "the stop key stands out from the ground (3:1)");
for (const [ink, bg, what] of [["--rc-ink", "--rc-ground", "text"], ["--rc-muted", "--rc-ground", "muted text"], ["--rc-muted", "--rc-body", "muted text on keys"], ["--rc-on-key", "--rc-key", "key labels"]]) {
  const v = (n) => rec.match(new RegExp(n + ": (#[0-9a-f]{6});", "i"))[1];
  assert.ok(ratio(v(ink), v(bg)) >= 4.5, `${what}: ${ratio(v(ink), v(bg)).toFixed(2)}:1`);
}
console.log("home tiles: web 2, Android 6, iPhone 5 ✓");
