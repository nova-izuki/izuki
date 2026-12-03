// Real-browser check of "ask another AI site" (extension/background.js ask_ai).
//
// Edge runs the real extension against a stand-in for Izuki's bridge (jobs
// signed with a test key, the way ext.rs signs them) and a local chat site
// whose answer streams in, pauses, and carries on. Checks:
// - the whole answer comes back, only once it has finished (a pause while the
//   site still shows Stop isn't the end);
// - the same request again gets the same answer, never a second send;
// - a follow-up in the same task goes to the same tab;
// - Stop ends a wait, and other jobs keep working meanwhile;
// - an unknown site is a plain error.
//
// Run: node tools/ask-ai-check.mjs  (needs Microsoft Edge or Chrome)
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
].find((p) => fs.existsSync(p));
if (!browser) {
  console.log("SKIP: no Edge or Chrome on this PC");
  process.exit(0);
}

const key = crypto.randomBytes(32);
const mac = (text) => crypto.createHmac("sha256", key).update(text).digest("hex");
const listen = (server) => new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(server.address().port)));

// ---- a stand-in for Izuki's bridge ----------------------------------------
const queue = [];
const waiting = new Map();
let polled = 0;
let nextJob = 1;
const bridge = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  const nonce = req.headers["x-izuki-nonce"] || "";
  const send = (v) => res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(v));
  if (url.pathname === "/izuki/next") {
    polled++;
    const reply = () => {
      const signed = JSON.stringify(queue.shift() || { id: 0, op: "none" });
      send({ signed, mac: mac(`${nonce}\n${signed}`) });
    };
    if (queue.length) return reply();
    let tries = 0;
    const t = setInterval(() => {
      if (queue.length || ++tries > 20) {
        clearInterval(t);
        reply();
      }
    }, 100);
    return;
  }
  if (url.pathname === "/izuki/result") {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const r = JSON.parse(body);
      waiting.get(r.id)?.(r);
      waiting.delete(r.id);
      send({ ok: true });
    });
    return;
  }
  if (url.pathname === "/izuki/ping") return send({ ok: true, name: "Izuki", proof: mac(`${nonce}\nping`) });
  send({ ok: false });
});
/** One job, as ext.rs::request sends it; resolves with the extension's result. */
function job(op, args, ms = 60000) {
  const id = nextJob++;
  queue.push({ id, op, args });
  return new Promise((ok, fail) => {
    const t = setTimeout(() => fail(new Error(`${op} got no result in ${ms} ms`)), ms);
    waiting.set(id, (r) => {
      clearTimeout(t);
      ok(r);
    });
  });
}

// ---- a chat site: the answer streams, pauses with Stop showing, carries on --
let loads = 0;
const sent = [];
const answerTo = (q) => `Answer to ${q}: DNS turns names like example.com into the numbers computers use.`;
const page = `<!doctype html><title>Test AI</title><main id="log"></main>
<form id="f"><textarea id="box" placeholder="Ask anything"></textarea><button type="submit" aria-label="Send">Send</button></form>
<script>
f.onsubmit = (e) => {
  e.preventDefault();
  const q = box.value.trim();
  if (!q) return;
  box.value = "";
  fetch("/sent", { method: "POST", body: q });
  const u = document.createElement("div"); u.dataset.messageAuthorRole = "user"; u.textContent = q; log.append(u);
  const a = document.createElement("div"); a.dataset.messageAuthorRole = "assistant"; log.append(a);
  const stop = document.createElement("button"); stop.type = "button"; stop.dataset.testid = "stop-button"; stop.textContent = "Stop"; document.body.append(stop);
  const words = q.includes("slow") ? Array(400).fill("slow") : ${JSON.stringify(answerTo("QUESTION"))}.replace("QUESTION", q).split(" ");
  let i = 0;
  const step = () => {
    a.textContent += (i ? " " : "") + words[i++];
    if (i >= words.length) return stop.remove();
    // Halfway, a long think: still answering (Stop shows), nothing changes.
    setTimeout(step, i === 6 ? 4500 : 150);
  };
  step();
};
</script>`;
const chat = http.createServer((req, res) => {
  if (req.url === "/sent") {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      sent.push(body);
      res.end("ok");
    });
    return;
  }
  if (req.url !== "/chat") return res.writeHead(404).end();
  loads++;
  res.writeHead(200, { "Content-Type": "text/html" }).end(page);
});

const bridgePort = await listen(bridge);
const chatPort = await listen(chat);
const site = `http://127.0.0.1:${chatPort}/chat`;

// ---- the real extension, pointed at the stand-in bridge ---------------------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "izuki-askai-"));
const ext = path.join(tmp, "ext");
fs.cpSync(path.join(here, "..", "extension"), ext, { recursive: true });
for (const f of fs.readdirSync(ext).filter((f) => f.endsWith(".js"))) {
  const p = path.join(ext, f);
  fs.writeFileSync(p, fs.readFileSync(p, "utf8").replaceAll("127.0.0.1:47615", `127.0.0.1:${bridgePort}`));
}
fs.writeFileSync(path.join(ext, "pairing.json"), JSON.stringify({ key: key.toString("hex") }));
const edge = spawn(browser, [
  "--headless=new",
  `--user-data-dir=${path.join(tmp, "profile")}`,
  `--load-extension=${ext}`,
  `--disable-extensions-except=${ext}`,
  "--disable-features=DisableLoadExtensionCommandLineSwitch",
  "--no-first-run",
  "--no-default-browser-check",
  "about:blank",
], { stdio: "ignore" });

let failed = false;
const pass = (what) => console.log(`  ok  ${what}`);
try {
  for (let i = 0; i < 150 && !polled; i++) await new Promise((r) => setTimeout(r, 100));
  assert.ok(polled, "the extension never reached the bridge (did the browser load it?)");
  pass("the real extension connects to the bridge");

  const q1 = "What is DNS?";
  const started = Date.now();
  const r1 = await job("ask_ai", { site, text: q1, task: 1, request: "ai-1-a" });
  assert.equal(r1.ok, true, r1.error);
  assert.equal(r1.data.text, answerTo(q1), "the whole answer, not the part before the pause");
  assert.ok(Date.now() - started > 4500, "it waited through the pause");
  assert.deepEqual(sent, [q1]);
  pass("the whole answer comes back once it's finished (a pause with Stop showing isn't the end)");

  const again = await job("ask_ai", { site, text: q1, task: 1, request: "ai-1-a" });
  assert.equal(again.data.text, answerTo(q1));
  assert.deepEqual(sent, [q1], "asked once");
  pass("the same request again gets the same answer, never a second send");

  const q2 = "And DHCP?";
  const r2 = await job("ask_ai", { site, text: q2, task: 1, request: "ai-1-b" });
  assert.equal(r2.data.text, answerTo(q2));
  assert.equal(loads, 1, "the task's own tab, not a new one");
  pass("a follow-up in the same task goes to the same tab and conversation");

  const slow = job("ask_ai", { site, text: "a slow one", task: 2, request: "ai-2-a" }, 30000);
  await new Promise((r) => setTimeout(r, 2500));
  const t = Date.now();
  const other = await job("lmstabs", {}, 5000);
  assert.equal(other.ok, true);
  assert.ok(Date.now() - t < 3000, "not stuck behind the long wait");
  pass("other jobs keep working while an AI is answering");
  await job("ask_ai_stop", { request: "ai-2-a" }, 5000);
  const stopped = await slow;
  assert.equal(stopped.ok, false);
  assert.match(stopped.error, /stop/i);
  pass("Stop ends the wait");

  const open = await job("ai_tabs", {}, 5000);
  assert.ok(open.ok && Array.isArray(open.data) && open.data.length === 0, "a local test site isn't a known AI site");
  pass("the open-AI-tabs list answers (none known here)");

  const unknown = await job("ask_ai", { site: "notasite", text: "hi", task: 3, request: "ai-3-a" });
  assert.equal(unknown.ok, false);
  assert.match(unknown.error, /don't know the AI site “notasite”/);
  pass("an unknown site is a plain error");
} catch (e) {
  failed = true;
  console.error(`FAIL: ${e.message}`);
} finally {
  edge.kill();
  bridge.close();
  chat.close();
  await new Promise((r) => setTimeout(r, 500));
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
console.log(failed ? "ask-ai check FAILED" : "ask-ai checks pass");
process.exit(failed ? 1 : 0);
