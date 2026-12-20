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

// The midnight glass home: three app colours feed one gradient, the headline
// has one gradient word, and the old flat solid colours are gone.
const css = fs.readFileSync(path.resolve(__dirname, "../../docs/app/izuki-os.css"), "utf8");
assert.ok(/el\("div", "welcome midnight"\)/.test(html), "the phone home mounts the midnight glass layout");
assert.ok(!/welcome flat|#78e8d5|#111826/.test(html), "the old flat solid home is gone");
assert.ok(html.includes('title.append(el("em", "", "do?"))') && html.includes(".fh-title em"), "the headline has one gradient word");
assert.ok(html.includes("--os-glass-fill") && html.includes("var(--os-grad-soft)"), "the home cards use the frosted glass layers");
assert.match(html, /const \[a, b, c\] = ACCENTS\[name\] \|\| ACCENTS\.nova;/, "each app colour carries three colours");
assert.match(html, /h\.style\.setProperty\("--os-a", triple\(a\)\)/, "the chosen app colour sets the RGB triplets");
assert.ok(html.includes("linear-gradient(125deg, ${a} 0%, ${c} 52%, ${b} 100%)"), "the phone gradient runs violet → blue → teal like the PC home");
const bodyAt = css.indexOf("html.izos body {");
const bodyCss = css.slice(bodyAt, css.indexOf("}", bodyAt));
assert.ok(bodyAt > 0 && bodyCss.includes("rgba(var(--os-a)") && bodyCss.includes("rgba(var(--os-b)"), "the phone ground uses the app colours as soft aurora light");
assert.ok(css.includes("--os-grad: linear-gradient(125deg, rgb(var(--os-a)) 0%, rgb(var(--os-c)) 52%, rgb(var(--os-b)) 100%)"), "the phone gradient token matches the PC one");
console.log("home tiles: web 2, Android 6, iPhone 5 ✓");
