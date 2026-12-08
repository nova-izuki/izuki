// Tests the real src/lib/airAim.ts without a camera: a quick move follows the
// hand exactly, a hand slowing on a target gets fine aim (its shake and its
// nudges shrunk), a quick move away ends it without a jump, Fast mode never
// slows, and a hand that was gone starts fresh.
const fs = require("fs");
const path = require("path");
const ts = require("typescript");
const src = fs.readFileSync(path.join(__dirname, "..", "src", "lib", "airAim.ts"), "utf8");
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const mod = { exports: {} };
new Function("exports", "require", "module", js)(mod.exports, require, mod);
const { newAim, aimStep, aimHold } = mod.exports;

let failed = 0;
function check(what, cond) {
  if (cond) console.log(`  ok  ${what}`);
  else {
    console.error(`FAIL  ${what}`);
    failed++;
  }
}

/** Looks ~30 a second along `path(t in s)`; returns the rings. */
function play(s, ring, from, ms, path, gain) {
  const rings = [];
  for (let t = from + 33; t <= from + ms; t += 33) {
    ring = aimStep(s, path((t - from) / 1000), ring, t, gain);
    rings.push(ring);
  }
  return rings;
}
const spread = (rs, k) => Math.max(...rs.map((r) => r[k])) - Math.min(...rs.map((r) => r[k]));

// 1. A quick sweep across the screen: the ring is exactly where the hand points.
let s = newAim();
let rs = play(s, { x: 0.1, y: 0.5 }, 0, 400, (t) => ({ x: 0.1 + 2 * t, y: 0.5 }), 0.4);
check("a quick move follows the hand exactly", rs.every((r, i) => Math.abs(r.x - (0.1 + 2 * ((i + 1) * 33) / 1000)) < 1e-9) && !s.fine);

// 2. Then the hand stops on a tab and shakes (±0.004 at 9 a second).
let ring = rs[rs.length - 1];
const at = ring.x;
rs = play(s, ring, 400, 1500, (t) => ({ x: at + 0.004 * Math.sin(2 * Math.PI * 9 * t), y: 0.5 + 0.004 * Math.cos(2 * Math.PI * 9 * t) }), 0.4);
check("a hand slowing on a target gets fine aim", s.fine);
const settled = rs.slice(10);
check(`its shake is shrunk to under half (${spread(settled, "x").toFixed(4)} of 0.008)`, spread(settled, "x") < 0.0045 && spread(settled, "y") < 0.0045);

// 3. A slow nudge of 0.03 moves the ring 0.4 of it.
ring = rs[rs.length - 1];
const startX = ring.x;
const hx = s.hand.x;
rs = play(s, ring, 1900, 300, (t) => ({ x: hx + 0.1 * t, y: 0.5 }), 0.4);
const moved = rs[rs.length - 1].x - startX;
check(`a slow nudge of 0.03 moves the ring ${moved.toFixed(4)}`, s.fine && Math.abs(moved - 0.012) < 0.003);

// 4. A quick move away: fine aim ends, the ring glides to the hand (no jump) and then follows exactly.
ring = rs[rs.length - 1];
const goFrom = s.hand.x;
const away = (t) => ({ x: Math.max(0.2, goFrom - 3 * t), y: 0.5 });
const first = play(s, ring, 2200, 33, away, 0.4);
check("a quick move ends fine aim", !s.fine);
rs = first.concat(play(s, first[0], 2233, 600, (t) => away(t + 0.033), 0.4));
const steps = rs.map((r, i) => Math.abs(r.x - (i ? rs[i - 1].x : ring.x)));
check(`no jump on the way back (largest step ${Math.max(...steps).toFixed(3)})`, Math.max(...steps) < 0.12);
check("then the ring is where the hand points", Math.abs(rs[rs.length - 1].x - 0.2) < 1e-9);

// 5. Fast mode (gain 1): never fine aim, the ring is always the hand.
s = newAim();
rs = play(s, { x: 0.5, y: 0.5 }, 0, 1000, (t) => ({ x: 0.5 + 0.004 * Math.sin(2 * Math.PI * 9 * t), y: 0.5 }), 1);
check("Fast mode never slows the ring", !s.fine && Math.abs(rs[rs.length - 1].x - s.hand.x) < 1e-9);

// 6. A long, slow move: fine aim lets go once the ring is far from the hand, so far targets are reachable.
s = newAim();
rs = play(s, { x: 0.2, y: 0.5 }, 0, 3000, (t) => ({ x: 0.2 + 0.2 * t, y: 0.5 }), 0.4);
check(`a slow hand still crosses the screen (ring at ${rs[rs.length - 1].x.toFixed(2)}, hand at 0.80)`, rs[rs.length - 1].x > 0.65);

// 7. The hand was gone half a second: straight to where it points now.
const back = aimStep(s, { x: 0.1, y: 0.1 }, rs[rs.length - 1], 3600, 0.4);
check("a hand that comes back starts fresh", back.x === 0.1 && back.y === 0.1 && !s.fine);

// 8. A pinch settling holds the ring; the hand is followed, so letting go doesn't jump.
s = newAim();
ring = play(s, { x: 0.5, y: 0.5 }, 0, 600, () => ({ x: 0.5, y: 0.5 }), 0.4).pop();
for (let t = 633; t < 900; t += 33) aimHold(s, { x: 0.51, y: 0.5 }, t);
const after = aimStep(s, { x: 0.51, y: 0.5 }, ring, 900, 0.4);
check("after a pinch the ring stays put", Math.abs(after.x - 0.5) < 1e-9);

// 9. Fine aim near the edge, then a slow push to it: the ring still reaches the edge.
s = newAim();
ring = play(s, { x: 0.9, y: 0.5 }, 0, 600, () => ({ x: 0.9, y: 0.5 }), 0.4).pop();
check("fine aim near the edge", s.fine);
rs = play(s, ring, 600, 2000, (t) => ({ x: Math.min(1, 0.9 + 0.08 * t), y: 0.5 }), 0.4);
check(`a slow push reaches the edge (ring at ${rs[rs.length - 1].x.toFixed(3)})`, rs[rs.length - 1].x > 0.995);

// 10. Fine aim in Balanced, then Fast is picked: the ring follows the hand at once.
s = newAim();
ring = play(s, { x: 0.5, y: 0.5 }, 0, 600, () => ({ x: 0.5, y: 0.5 }), 0.4).pop();
const fast = aimStep(s, { x: 0.52, y: 0.5 }, ring, 633, 1);
check("switching to Fast ends fine aim", !s.fine && fast.x === 0.52);

if (failed) {
  console.error(`${failed} air aim check(s) failed`);
  process.exit(1);
}
console.log("Air aim: fine aim on a slowing hand, shake shrunk, quick moves and Fast mode untouched.");
