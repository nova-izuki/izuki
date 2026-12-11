// The phone's approval card says "not sure" when Izuki couldn't confirm a send,
// never "didn't go through" (it may have been sent).
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const src = fs.readFileSync(path.join(__dirname, "../../docs/app/touchgrass.js"), "utf8");
const lines = src.split(/\r?\n/).filter((l) => /^\s*const (APPROVAL|approvalLabel) =/.test(l)).join("\n");
const approvalLabel = new Function(`${lines}\nreturn approvalLabel;`)();
assert.strictEqual(approvalLabel({ state: "failed", result: "I couldn't confirm it went through (n8n didn't answer). Check Gmail before trying again: it may have been sent." }), "❔ Not sure it went through");
assert.strictEqual(approvalLabel({ state: "failed", result: "It didn't go through: bad request" }), "⚠️ Didn't go through");
assert.strictEqual(approvalLabel({ state: "sent", result: "Done" }), "✅ Sent");
console.log("approval label: ok");
