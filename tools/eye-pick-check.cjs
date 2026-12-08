// Tests the real src/lib/eyePick.ts without a camera: one clear control is
// taken, several the look could mean become a choice (never a guess), the
// chips are far enough apart for a rough look, stay on screen, and a look
// picks the chip it's on, or none.
const fs = require("fs");
const path = require("path");
const ts = require("typescript");
const src = fs.readFileSync(path.join(__dirname, "..", "src", "lib", "eyePick.ts"), "utf8");
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const mod = { exports: {} };
new Function("exports", "require", "module", js)(mod.exports, require, mod);
const { lookError, reachFor, pickTarget, fanOut, chipUnder, CHIP } = mod.exports;

let failed = 0;
function check(what, cond) {
  if (cond) console.log(`  ok  ${what}`);
  else {
    console.error(`FAIL  ${what}`);
    failed++;
  }
}
const near = (name, d) => ({ nx: 0.4, ny: 0.1, nw: 0.1, nh: 0.03, name, field: false, d });
const aspect = 16 / 9;

check("an unmeasured look is a webcam's usual 4% off", lookError(undefined) === 0.04 && lookError(NaN) === 0.04);
check("a measured look is believed, within sense", lookError(0.02) === 0.02 && lookError(0.001) === 0.015 && lookError(0.5) === 0.08);
check("the look reaches twice as far, at most 12%", reachFor(0.03) === 0.06 && reachFor(0.08) === 0.12);

check("nothing near: nothing", pickTarget([], 0.04).kind === "none");
let p = pickTarget([near("Close", 0.07), near("Inbox", 0)], 0.04);
check("one clearly meant: taken", p.kind === "one" && p.target.name === "Inbox");
p = pickTarget([near("Tab 2", 0.01), near("Tab 1", 0), near("Tab 3", 0.03), near("New tab", 0.06)], 0.04);
check("several it could mean: a choice, nearest first", p.kind === "choose" && p.targets.map((t) => t.name).join() === "Tab 1,Tab 2,Tab 3");
p = pickTarget([near("a", 0), near("b", 0.001), near("c", 0.002), near("d", 0.003), near("e", 0.004)], 0.04);
check("at most four choices", p.kind === "choose" && p.targets.length === 4);
p = pickTarget([near("Tab 2", 0.01), near("Tab 1", 0)], lookError(0.005));
check("an accurate look still asks when two are under 1.5% apart", p.kind === "choose");

for (const n of [2, 3, 4]) {
  const chips = fanOut({ x: 0.5, y: 0.5 }, n, aspect);
  let apart = Infinity;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) apart = Math.min(apart, Math.hypot(chips[i].x - chips[j].x, (chips[i].y - chips[j].y) / aspect));
  check(`${n} chips are well apart (${apart.toFixed(3)} of the screen's width, a chip is ${CHIP * 2})`, chips.length === n && apart > CHIP * 2.5);
  check(`${n} chips: a look on each picks it`, chips.every((c, i) => chipUnder(c, chips, aspect) === i));
}
const corner = fanOut({ x: 0.01, y: 0.01 }, 4, aspect);
const inside = (c) => c.x >= 0.05 - 1e-9 && c.x <= 0.95 + 1e-9 && c.y >= 0.05 - 1e-9 && c.y <= 0.95 + 1e-9;
check("chips in a corner stay on screen", corner.every(inside));
for (const at of [{ x: 0.01, y: 0.01 }, { x: 0.99, y: 0.99 }, { x: 0.99, y: 0.02 }, { x: 0.02, y: 0.98 }]) {
  const cs = fanOut(at, 4, aspect);
  check(`by a corner (${at.x}, ${at.y}) each chip keeps its own place`, cs.every(inside) && cs.every((c, i) => chipUnder(c, cs, aspect) === i));
}
const chips = fanOut({ x: 0.5, y: 0.5 }, 4, aspect);
check("a look between chips picks none", chipUnder({ x: 0.5, y: 0.5 }, chips, aspect) === -1);
check("a look a little off a chip still picks it", chipUnder({ x: chips[1].x - 0.03, y: chips[1].y + 0.02 }, chips, aspect) === 1);

if (failed) {
  console.error(`${failed} eye pick check(s) failed`);
  process.exit(1);
}
console.log("Eye pick: clear looks taken, unclear ones offered as well-spaced choices, never guessed.");
