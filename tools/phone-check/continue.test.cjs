// A sentence sent in two parts is one request on the phone too (the same rule
// as the PC chat's src/lib/chatIntent.ts). From docs/app/index.html.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "../../docs/app/index.html"), "utf8");
const from = html.indexOf("  // ---- a sentence in two parts");
const to = html.indexOf("  // ---- end a sentence in two parts ----");
assert.ok(from > 0 && to > from, "the join rule is marked in index.html");
const ctx = {};
vm.runInNewContext(html.slice(from, to) + "\nthis.continuesPrevious = continuesPrevious; this.joinContinued = joinContinued;", ctx);
const { continuesPrevious, joinContinued } = ctx;

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log("  ✓ " + name); };

test("the second half of a sentence joins the first", () => {
  assert.equal(continuesPrevious("remind me to", "call mum at 6", 5000), true);
  assert.equal(continuesPrevious("send a text to Ada", "and say I'm running late", 8000), true);
  assert.equal(continuesPrevious("look up flights...", "to Lagos on Friday", 8000), true);
  assert.equal(joinContinued("remind me to", "call mum at 6"), "remind me to call mum at 6");
  assert.equal(joinContinued("look up flights...", "to Lagos"), "look up flights to Lagos");
});

test("two finished requests stay two, and an old one never joins", () => {
  assert.equal(continuesPrevious("what's the weather?", "set a timer", 5000), false);
  assert.equal(continuesPrevious("open youtube", "open whatsapp", 5000), false);
  assert.equal(continuesPrevious("remind me to", "call mum", 10 * 60000), false);
  assert.equal(continuesPrevious("", "hello", 1000), false);
});

console.log(`continue: ${passed} tests passed`);
// (appended) finished-looking endings and retries stay apart
for (const done of ["explain this", "turn it on", "where are you from", "please call her"]) assert.equal(continuesPrevious(done, "what is 2+2?", 5000), false, done);
assert.equal(continuesPrevious("remind me to", "remind me to call mum", 5000), false);
console.log("continue: finished-looking endings and retries stay apart");
