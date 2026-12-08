// Pure checks for the NOVA Spatial engine. The module is a browser ES module
// and the repo is CommonJS, so load its source through a data URL: the test
// exercises the real file, not a copy.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../../docs/app/nova-core.js", import.meta.url), "utf8");
const core = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);

test("three formations build at the requested count with finite points", () => {
  for (const name of core.NOVA_SHAPE) {
    const shape = core.buildShape(name, 1000);
    assert.equal(shape.positions.length, 3000);
    assert.equal(shape.kinds.length, 1000);
    assert.equal(shape.body + shape.ring + shape.mote, 1000);
    assert.ok(shape.ring > 0, `${name} keeps the NOVA ring`);
    assert.ok(shape.mote > 0, `${name} keeps the motes`);
    for (const value of shape.positions) assert.ok(Number.isFinite(value), `${name} has a finite point`);
    for (const kind of shape.kinds) assert.ok(kind === 0 || kind === 1 || kind === 2);
  }
});

test("the same count builds byte-identical points", () => {
  const a = core.buildShape("orb", 777);
  const b = core.buildShape("orb", 777);
  assert.deepEqual([...a.positions], [...b.positions]);
  assert.deepEqual([...a.kinds], [...b.kinds]);
});

test("the orb is a compact shell and the ring sits outside it", () => {
  const shape = core.buildShape("orb", 2000);
  let bodyMax = 0;
  let ringMin = Infinity;
  for (let i = 0; i < 2000; i++) {
    const x = shape.positions[i * 3];
    const y = shape.positions[i * 3 + 1];
    const z = shape.positions[i * 3 + 2];
    const r = Math.hypot(x, y, z);
    if (shape.kinds[i] === 0) bodyMax = Math.max(bodyMax, r);
    if (shape.kinds[i] === 1) ringMin = Math.min(ringMin, r);
  }
  assert.ok(bodyMax < 0.7, `body stays inside the orb (${bodyMax})`);
  assert.ok(ringMin > 0.85, `ring stays outside the orb (${ringMin})`);
});

test("buildSeeds is deterministic and stays in 0..1", () => {
  const seeds = core.buildSeeds(500);
  assert.equal(seeds.length, 2000);
  for (const value of seeds) assert.ok(value >= 0 && value <= 1);
  assert.deepEqual([...seeds], [...core.buildSeeds(500)]);
});

test("the burst leaves nothing behind and the rebuild completes", () => {
  assert.equal(core.burstAt(0), 0);
  assert.equal(core.burstAt(1), 0);
  assert.ok(core.burstAt(0.28) > 0.9);
  assert.equal(core.revealAt(0), 0);
  assert.equal(core.revealAt(1), 1);
  assert.equal(core.celebrationAt(0), 0);
  assert.equal(core.celebrationAt(1), 0);
  assert.ok(core.celebrationAt(0.5) > 0.3);
});

test("real states map to the three formations", () => {
  assert.equal(core.shapeForState("idle"), "orb");
  assert.equal(core.shapeForState("listening"), "orb");
  assert.equal(core.shapeForState("speaking"), "orb");
  assert.equal(core.shapeForState("complete"), "orb");
  assert.equal(core.shapeForState("thinking"), "infinity");
  assert.equal(core.shapeForState("working"), "mobius");
  assert.equal(core.shapeForState("anything else"), "orb");
});

test("quality presets get smaller and a slow or reduced-motion device is recommended a lighter one", () => {
  assert.ok(core.NOVA_QUALITY.immersive.count > core.NOVA_QUALITY.balanced.count);
  assert.ok(core.NOVA_QUALITY.balanced.count > core.NOVA_QUALITY.lightweight.count);
  assert.equal(core.qualityPreset("missing"), core.NOVA_QUALITY.balanced);
  assert.equal(core.qualityPreset("lightweight"), core.NOVA_QUALITY.lightweight);
  assert.equal(core.recommendQuality({ memory: 16, cores: 12 }), "balanced");
  assert.equal(core.recommendQuality({ memory: 8, cores: 8 }), "balanced");
  assert.equal(core.recommendQuality({ memory: 4, cores: 8 }), "lightweight");
  assert.equal(core.recommendQuality({ memory: 32, cores: 16, reducedMotion: true }), "lightweight");
});
