// How much page text each Izuki-browser step sends the AI, measured on a hidden
// Izuki TEST COPY (IZUKI_INSTANCE, own data, wiped) for one or more builds.
// The page is a made-up form on 127.0.0.1 (a long article, a name box, an Add
// button); no AI is called: the steps run as the chat runs them (test_browser_step).
// usage: node tools/page-read-cost-check.mjs <label=izuki.exe> [<label=izuki.exe> ...]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const article = Array.from({ length: 45 }, (_, i) => `<p>Paragraph ${i + 1} of a long made-up article about paper boats on a calm pond.</p>`).join('');
const site = http.createServer((_, res) => {
  res.writeHead(200, { 'content-type': 'text/html' });
  res.end(`<!doctype html><title>Made-up form</title><h1>Made-up names</h1>${article}
  <label>Name <input id="n"></label><button id="add">Add</button><p id="msg">Please enter a name.</p><ul id="list"></ul>
  <script>add.onclick = () => { if (!n.value) return; list.insertAdjacentHTML('beforeend', '<li>Added: ' + n.value + '</li>'); msg.textContent = ''; n.value = ''; };</script>`);
});
await new Promise((r) => site.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${site.address().port}/form`;

function connect(ws) {
  return new Promise((resolve, reject) => {
    const sock = new WebSocket(ws); let n = 0; const waiting = new Map();
    sock.onmessage = (e) => { const m = JSON.parse(e.data); if (waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } };
    sock.onerror = reject;
    sock.onopen = () => resolve((expression) => new Promise((ok, bad) => {
      const id = ++n; const t = setTimeout(() => { waiting.delete(id); bad(Error('no answer')); }, 60000);
      waiting.set(id, (m) => { clearTimeout(t); m.error || m.result?.exceptionDetails ? bad(Error(JSON.stringify(m.error || m.result.exceptionDetails).slice(0, 300))) : ok(m.result.result.value); });
      sock.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } }));
    }));
  });
}

let failed = 0;
const rows = [];
for (const arg of process.argv.slice(2)) {
  const [label, exe] = arg.split(/=(.*)/s);
  const name = 'readcost';
  const wipe = () => { for (const r of [process.env.APPDATA, process.env.LOCALAPPDATA]) for (const d of [`Izuki-${name}`, `com.novaizuki.izuki.${name}`]) fs.rmSync(path.join(r, d), { recursive: true, force: true }); };
  wipe();
  const port = 9300 + Math.floor(Math.random() * 600);
  const app = spawn(exe, [], { env: { ...process.env, IZUKI_INSTANCE: name, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}` }, stdio: 'ignore', windowsHide: true });
  try {
    let p;
    for (let i = 0; i < 120 && !p; i++) { p = (await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).catch(() => [])).find((x) => /tauri\.localhost\/(index\.html)?$/.test(x.url)); if (!p) await pause(500); }
    const panel = await connect(p.webSocketDebuggerUrl);
    await pause(3000);
    const step = async (tag) => { const t = Date.now(); const out = await panel(`window.__TAURI_INTERNALS__.invoke('test_browser_step', { tag: ${JSON.stringify(tag)} })`); return { tag, out, ms: Date.now() - t }; };
    const steps = [await step(`[BROWSE: ${url}]`)];
    const box = steps[0].out.match(/^(\d+)\. \[[^\]]*\] Name/m)?.[1];
    const add = steps[0].out.match(/^(\d+)\. \[button[^\]]*\] Add/m)?.[1];
    if (!box || !add) throw Error(`couldn't find the form's numbers in: ${steps[0].out.slice(-300)}`);
    for (const who of ['Ada', 'Grace', 'Alan']) {
      steps.push(await step(`[TYPE: ${box} | ${who}]`));
      steps.push(await step(`[CLICK: ${add}]`));
    }
    const last = steps.at(-1).out;
    // Whatever the format, the step after the last Add must show it, and still list the things to act on.
    const ok = /Added: Alan/.test(last) && last.includes(`${add}. [button`) && last.includes(`${box}. [`);
    if (!ok) { failed++; console.log(`FAIL ${label}: the last step's read lost the change or the numbered things\n${last}`); }
    const after = steps.slice(1);
    rows.push({ label, first: steps[0].out.length, perStep: Math.round(after.reduce((a, s) => a + s.out.length, 0) / after.length), total: steps.reduce((a, s) => a + s.out.length, 0), ms: Math.round(after.reduce((a, s) => a + s.ms, 0) / after.length), ok });
    if (process.env.SHOW) console.log(`---- ${label}: last step's read ----\n${last}\n`);
    await panel(`window.__TAURI_INTERNALS__.invoke('quit_app', {})`).catch(() => {});
  } catch (e) {
    failed++;
    console.log(`FAIL ${label}: ${e.message}`);
  } finally {
    await pause(1500);
    try { process.kill(app.pid); } catch {}
    await pause(1000);
    wipe();
  }
}
site.close();
console.log('build      | first read | per step after (avg) | 7 reads total | avg step ms | last read ok');
for (const r of rows) console.log(`${r.label.padEnd(10)} | ${String(r.first).padStart(10)} | ${String(r.perStep).padStart(20)} | ${String(r.total).padStart(13)} | ${String(r.ms).padStart(11)} | ${r.ok}`);
console.log('(characters of page text sent to the AI; roughly 4 characters per token)');
process.exit(failed ? 1 : 0);
