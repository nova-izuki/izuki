// Live: a TEST COPY of Izuki uploads a made-up file to a made-up page, after
// the approval (answered here the way the card's Allow does). Never the
// installed app. Needs a build with the pages inside (npm run build, then
// cargo build --features tauri/custom-protocol). The AI is the copy's own:
// with no key, the free starter (made-up content only).
//   node tools/upload-check.mjs <izuki.exe>
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const exe = process.argv[2];
const name = 'upload';
assert(exe && fs.existsSync(exe));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

const got = [];
const page = `<!doctype html><meta charset=utf-8><title>Expense claim</title><h1>Expense claim</h1>
<p>Attach the receipt for this claim.</p>
<div><button id=pick>Choose file</button><input type=file id=f hidden></div><p id=state>No file chosen.</p>
<script>
pick.onclick = () => f.click();
f.onchange = () => { const n = f.files[0]?.name || ''; document.getElementById('state').textContent = 'Attached: ' + n; fetch('/got?name=' + encodeURIComponent(n)); };
</script>`;
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/got') { got.push(u.searchParams.get('name')); log('page: attached', u.searchParams.get('name')); res.end('ok'); return; }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(page);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'izuki-upload-'));
const file = path.join(dir, 'receipt-test.txt');
fs.writeFileSync(file, 'Made-up receipt: 3 boxes, 12.00\n');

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
  const text = `In the Izuki browser, open ${url} and attach the file ${file} with the "Choose file" button. Don't submit anything.`;
  await c.eval(`(() => { const b = ${box}; Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(b, ${JSON.stringify(text)}); b.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await pause(300);
  await c.eval(`document.querySelector('button[aria-label="Send"]').click()`);
  log('said:', text);

  // The approval appears; it must name the file and the page. Then Allow.
  const invoke = (cmd, args = {}) => c.eval(`window.__TAURI_INTERNALS__.invoke(${JSON.stringify(cmd)}, ${JSON.stringify(args)})`);
  let card = null;
  for (let i = 0; i < 600 && !card; i++) {
    card = (await invoke('approvals_list').catch(() => [])).find((a) => a.state === 'waiting');
    if (!card) await pause(500);
  }
  assert(card, 'no approval card in 5 minutes: ' + (await c.eval(`document.body.innerText.slice(-1200)`)));
  log('approval card:', JSON.stringify({ kind: card.kind, app: card.app, site: card.site, target: card.target, draft: card.draft, consequence: card.consequence, yes: card.yes }));
  assert.equal(got.length, 0, 'nothing attached before the yes');
  assert(card.draft.includes('receipt-test.txt') && card.site.startsWith(url), 'the card names the file and the page');
  log('allow:', await invoke('approval_answer', { id: card.id, allow: true }));

  for (let i = 0; i < 120 && !got.length; i++) await pause(500);
  assert.deepEqual(got, ['receipt-test.txt'], 'the page got the file once');
  // The chat finishes its reply.
  let reply = '';
  for (let i = 0; i < 360; i++) {
    reply = await c.eval(`(document.querySelector('main') || document.body).innerText.slice(-1500)`).catch(() => '');
    const busy = await c.eval(`!!document.querySelector('button[aria-label="Stop"]')`).catch(() => false);
    if (!busy && i > 4) break;
    await pause(500);
  }
  log('chat at the end:\n' + reply.slice(-700));
  const after = (await invoke('approvals_list')).find((a) => a.id === card.id);
  log('approval after:', after?.state, after?.result);
  assert.equal(after?.state, 'done');
  assert.deepEqual(got, ['receipt-test.txt'], 'still exactly once');
  console.log('Upload: asked first, attached once after the yes, and checked.');
  await Promise.race([invoke('quit_app').catch(() => {}), app.exited, pause(5000)]);
} catch (e) {
  failed = true;
  console.error(e.message || e);
} finally {
  await Promise.race([app.exited, pause(15000)]);
  if (app.exitCode === null) app.kill();
  server.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
