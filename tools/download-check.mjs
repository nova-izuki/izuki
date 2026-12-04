// Live: a TEST COPY of Izuki downloads a made-up report from a made-up page,
// then opens the file it got and reads a number from it (browser -> file).
// Never the installed app. Needs a build with the pages inside (npm run
// build, then cargo build --features tauri/custom-protocol). The download
// goes to this PC's Downloads folder under a random test name, and only that
// file is deleted afterwards. The AI is the copy's own: with no key, the free
// starter (made-up content only).
//   node tools/download-check.mjs <izuki.exe>
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const exe = process.argv[2];
const name = 'download';
assert(exe && fs.existsSync(exe));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

const served = [];
const stem = `izuki-test-report-${Math.random().toString(36).slice(2, 8)}`;
const report = `${stem}.txt`;
const page = `<!doctype html><meta charset=utf-8><title>Delivery reports</title><h1>Delivery reports</h1>
<p>The latest report is ready.</p><a href="/${report}" download>Download the report</a>`;
const server = http.createServer((req, res) => {
  if (req.url === '/' + report) {
    served.push(report);
    log('page: served the report');
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename="${report}"`);
    res.end('Delivery report\nReport number 4417: three boxes delivered on time.\n');
    return;
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(page);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
const downloads = path.join(os.homedir(), 'Downloads');
// Only this run's file: its random name.
const ours = () => fs.readdirSync(downloads).filter((f) => f.startsWith(stem));

for (const r of [process.env.APPDATA, process.env.LOCALAPPDATA]) {
  for (const d of [path.join(r, `Izuki-${name}`), path.join(r, `com.novaizuki.izuki.${name}`)]) fs.rmSync(d, { recursive: true, force: true });
}
const cdpPort = 9300 + Math.floor(Math.random() * 600);
const app = spawn(exe, [], { env: { ...process.env, IZUKI_INSTANCE: name, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${cdpPort}` }, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
const out = fs.createWriteStream(path.join(os.tmpdir(), `izuki-${name}-${Date.now()}.log`));
app.stdout.pipe(out); app.stderr.pipe(out);
app.exited = new Promise((r) => app.on('exit', r));
log('test copy started, log', out.path);

function connect(ws) {
  return new Promise((resolve, reject) => {
    const sock = new WebSocket(ws); let n = 0; const waiting = new Map();
    sock.onmessage = (e) => { const m = JSON.parse(e.data); if (waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } };
    sock.onerror = reject;
    sock.onclose = () => { for (const d of waiting.values()) d({ error: 'closed' }); waiting.clear(); };
    sock.onopen = () => resolve({
      eval: (expression) => new Promise((ok, bad) => {
        const id = ++n; const t = setTimeout(() => { waiting.delete(id); bad(Error('no answer')); }, 30000);
        waiting.set(id, (m) => { clearTimeout(t); m.error || m.result?.exceptionDetails ? bad(Error(JSON.stringify(m.error || m.result.exceptionDetails).slice(0, 300))) : ok(m.result.result.value); });
        sock.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } }));
      }),
    });
  });
}

let failed = false;
try {
  let c = null;
  for (let i = 0; i < 120 && !c; i++) {
    const pages = await fetch(`http://127.0.0.1:${cdpPort}/json/list`).then((r) => r.json()).catch(() => []);
    const panel = pages.find((p) => p.type === 'page' && /^http:\/\/tauri\.localhost\/(index\.html)?$/.test(p.url));
    c = panel ? await connect(panel.webSocketDebuggerUrl).catch(() => null) : null;
    if (!c) await pause(500);
  }
  assert(c, 'no panel');
  const box = `document.querySelector('textarea')`;
  for (let i = 0; i < 240 && !(await c.eval(`!!(${box})`).catch(() => false)); i++) { if (i % 8 === 0) await c.eval(`[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Chat')?.click()`).catch(() => {}); await pause(250); }
  const text = `In the Izuki browser, open ${url}, download the report with the "Download the report" link, then open the file you downloaded and tell me its report number.`;
  await c.eval(`(() => { const b = ${box}; Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(b, ${JSON.stringify(text)}); b.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await pause(300);
  await c.eval(`document.querySelector('button[aria-label="Send"]').click()`);
  log('said:', text);

  // Done when the reply has ended after the report was served (7 minutes at most).
  let reply = '';
  for (let i = 0; i < 840; i++) {
    await pause(500);
    reply = await c.eval(`(document.querySelector('main') || document.body).innerText.slice(-1500)`).catch(() => '');
    const busy = await c.eval(`!!document.querySelector('button[aria-label="Stop"]')`).catch(() => true);
    if (!busy && i > 10 && (served.length || /COULDN'T FINISH|didn't answer|Try again/i.test(reply))) break;
  }
  log('chat at the end:\n' + reply.slice(-700));
  log('in Downloads:', ours());
  assert.equal(served.length, 1, 'downloaded once');
  assert.equal(ours().length, 1, 'one file landed in Downloads');
  assert.match(reply.split('tell me its report number.').pop(), /4417/, 'the answer came from the downloaded file');
  console.log('Download: the file landed once, and the chat read it.');
  await Promise.race([c.eval(`window.__TAURI_INTERNALS__.invoke('quit_app')`).catch(() => {}), app.exited, pause(5000)]);
} catch (e) {
  failed = true;
  console.error(e.message || e);
} finally {
  await Promise.race([app.exited, pause(15000)]);
  if (app.exitCode === null) app.kill();
  server.close();
  for (const f of ours()) fs.rmSync(path.join(downloads, f), { force: true });
}
process.exit(failed ? 1 : 0);
