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
console.log("home tiles: web 2, Android 6, iPhone 5 ✓");
