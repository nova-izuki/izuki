// Smart Connect on the phone (docs/app/connect.js) against the same cases as
// the PC's keys.rs: tools/connect-cases.json. Fake keys are made here.
const assert = require("assert/strict");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const window = {};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, "../../docs/app/connect.js"), "utf8"), { window, URL });
const C = window.IzukiConnect;
assert.ok(C, "IzukiConnect is exposed");

const fakes = [
  ["@NVIDIA@", "nvapi-" + "a1b2".repeat(12)],
  ["@GEMINI@", "AIza" + "a1".repeat(17) + "b"],
  ["@OPENROUTER@", "sk-or-v1-" + "0a".repeat(32)],
  ["@SK@", "sk-" + "a1".repeat(24)],
  ["@CSK@", "csk-" + "a1".repeat(20)],
  ["@HF@", "hf_" + "a1".repeat(17)],
];
const fill = (t) => fakes.reduce((t, [name, key]) => t.split(name).join(key), t);

const { cases } = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../connect-cases.json"), "utf8"));
for (const c of cases) {
  const got = C.read(fill(c.text));
  for (const [field, want] of Object.entries(c.expect)) {
    if (Array.isArray(want)) {
      if (!want.length) assert.equal(got[field].length, 0, `${c.name}: ${field} should be empty, got ${JSON.stringify(got[field])}`);
      for (const w of want) assert.ok(got[field].some((l) => l.includes(w)), `${c.name}: ${field} should mention ${w}, got ${JSON.stringify(got[field])}`);
    } else {
      assert.equal(got[field], typeof want === "string" ? fill(want) : want, `${c.name}: ${field}`);
    }
  }
  if (got.key) assert.ok(!got.key_shown.includes(got.key), `${c.name}: key shown whole`);
}
console.log(`connect: ${cases.length} pasted setups read like the PC reads them`);
