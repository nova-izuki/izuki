const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "../../docs/app/index.html"), "utf8");
function slice(start, end) {
  const a = html.indexOf(start), b = html.indexOf(end, a + 1);
  assert.ok(a >= 0 && b > a, start);
  return html.slice(a, b);
}

function chat(key, starterResponse) {
  let requests = 0;
  const run = new Function("key", "fetch", [
    'const turnMeta = null, brain = "gemini", brainKeys = {}, BRAINS = {}; let requestEnd = "";',
    'const thinksOnPc = () => false, ownKey = () => !!key, usesGemini = () => true;',
    'const note = () => {}, stage = () => {}, who = () => "", systemPrompt = () => "";',
    'const stallGuard = () => ({ signal: undefined, done() {} });',
    'const gemini = async () => { if (key === "stop") requestEnd = "stop"; throw new Error("That Gemini key does not work."); };',
    slice("  const STARTER =", "  /** Words only"),
    slice("  async function think(", "  /** A provider"),
    "return think;"
  ].join("\n"));
  const think = run(key, async () => { requests++; return starterResponse(); });
  return { ask: () => think([{ role: "user", parts: [{ text: "Hello" }] }]), requests: () => requests };
}

(async () => {
  const ok = () => Response.json({ choices: [{ message: { content: "Hello" } }] });
  const keyed = chat("invalid", ok);
  assert.equal(await keyed.ask(), "Hello");
  await assert.rejects(keyed.ask(), /Gemini key does not work.*Ask again in \d+ seconds/);
  assert.equal(keyed.requests(), 1, "no extra request during cooldown");

  const noKey = chat("", ok);
  assert.equal(await noKey.ask(), "Hello");
  await assert.rejects(noKey.ask(), /Ask again in \d+ seconds/);

  const limited = chat("invalid", () => new Response("", { status: 429, headers: { "Retry-After": "17" } }));
  await assert.rejects(limited.ask(), /Ask again in 17 seconds/);
  const unreadable = chat("invalid", () => new Response("<html>"));
  await assert.rejects(unreadable.ask(), /free AI sent an unreadable reply/);
  const offline = chat("invalid", () => { throw new TypeError("offline"); });
  await assert.rejects(offline.ask(), /are you online/);
  const stopped = chat("stop", ok);
  await assert.rejects(stopped.ask(), /Gemini key does not work/);
  assert.equal(stopped.requests(), 0);

  const checkKey = new Function("state", [
    'let key = "previous"; const gemini = async () => { throw new Error("Invalid key."); };',
    'const store = { set() { state.saved = true; } };',
    slice("  async function tryKey(", "  /** Copy the key"),
    "return { tryKey, current: () => key };"
  ].join("\n"))({ saved: false });
  const status = {};
  assert.equal(await checkKey.tryKey("invalid", status), false);
  assert.equal(checkKey.current(), "previous", "a failed check restores the previous key");
  assert.match(status.textContent, /go back to chat without saving/);
  assert.match(html, /id="key-back-chat"[^>]*>Back to chat/);
  assert.match(html, /"key-back-chat"\)\.onclick = \(\) => \{ closeSettings\(\); text\.focus\(\); \}/);
  console.log("Quest recovery: invalid and missing keys, cooldown, Retry-After, malformed reply, offline, Stop, setup exit");
})().catch((e) => { console.error(e); process.exitCode = 1; });
