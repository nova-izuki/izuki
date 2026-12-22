// "Edit my question" on the phone gives back the last question only when the
// chat ends on that question and its answer. Pure rule from docs/app/index.html.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "../../docs/app/index.html"), "utf8");
const from = html.indexOf("  // ---- the question Edit gives back");
const to = html.indexOf("  // ---- end the question Edit gives back ----");
assert.ok(from > 0 && to > from, "lastQuestion() is marked in index.html");
const ctx = {};
vm.runInNewContext(html.slice(from, to) + "\nthis.lastQuestion = lastQuestion;", ctx);
const { lastQuestion } = ctx;

assert.equal(lastQuestion([{ role: "user", text: "hi" }, { role: "model", text: "hey" }, { role: "user", text: "what is 2+2" }, { role: "model", text: "4" }]), "what is 2+2");
assert.equal(lastQuestion([{ role: "user", text: "still waiting" }]), null, "no answer yet");
assert.equal(lastQuestion([{ role: "model", text: "a" }, { role: "model", text: "b" }]), null, "not a question and its answer");
assert.equal(lastQuestion([]), null);
console.log("editlast.test.cjs: 4 passed");
