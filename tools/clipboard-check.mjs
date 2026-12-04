// Live: a TEST COPY of Izuki reads what was copied ([CLIPBOARD: read]) and
// copies text from a made-up page ([COPY:]), checked on the real clipboard.
// Never the installed app. The clipboard's text is kept in memory (never
// printed) and put back at the end; a picture on it would be lost. Needs a
// build with the pages inside (npm run build, then cargo build --features
// tauri/custom-protocol). The AI is the copy's own: with no key, the free
// starter (made-up content only).
//   node tools/clipboard-check.mjs <izuki.exe>
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const exe = process.argv[2];
const name = 'clipboard';
assert(exe && fs.existsSync(exe));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const ps = (script, input) => execFileSync('powershell', ['-NoProfile', '-Command', script], { input, encoding: 'utf8', windowsHide: true });
const getClip = () => ps('[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-Clipboard -Raw').replace(/\r?\n$/, '');
const setClip = (t) => ps('$t=[Console]::In.ReadToEnd(); Set-Clipboard -Value $t', t);

const page = `<!doctype html><meta charset=utf-8><title>Your parcel</title><h1>Your parcel</h1>
<p>Shipped with Northline Freight. Tracking number: NLF-58213-QX. Expected Friday.</p>`;
const server = http.createServer((req, res) => { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(page); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;

const before = (() => { try { return getClip(); } catch { return null; } })();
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
  // One message, then the reply once it has ended (5 minutes at most).
  const ask = async (text) => {
    await c.eval(`(() => { const b = ${box}; Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(b, ${JSON.stringify(text)}); b.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await pause(300);
    await c.eval(`document.querySelector('button[aria-label="Send"]').click()`);
    log('said:', text);
    let reply = '';
    for (let i = 0; i < 600; i++) {
      await pause(500);
      reply = await c.eval(`(document.querySelector('main') || document.body).innerText.slice(-1500)`).catch(() => '');
      const busy = await c.eval(`!!document.querySelector('button[aria-label="Stop"]')`).catch(() => true);
      if (!busy && i > 10) break;
    }
    return reply.split(text).pop();
  };

  // 1. Reading: made-up text the person "copied".
  setClip('Reminder from Dana: the team meeting moved to Thursday at 3pm, room 12.');
  const read = await ask('What did I just copy? Tell me in one short sentence.');
  log('reply 1:\n' + read.slice(-400));
  assert.match(read, /thursday/i, 'the answer came from the clipboard');

  // 2. Copying: from a page, onto the clipboard.
  const copied = await ask(`In the Izuki browser, open ${url} and copy the tracking number to my clipboard.`);
  log('reply 2:\n' + copied.slice(-400));
  const now = getClip();
  log('clipboard now holds the tracking number:', now.trim() === 'NLF-58213-QX' ? 'exactly' : now.includes('NLF-58213-QX') ? 'within other text' : 'no');
  assert(now.includes('NLF-58213-QX'), 'the tracking number is on the clipboard');
  console.log('Clipboard: read what was copied, and copied from a page.');
  await Promise.race([c.eval(`window.__TAURI_INTERNALS__.invoke('quit_app')`).catch(() => {}), app.exited, pause(5000)]);
} catch (e) {
  failed = true;
  console.error(e.message || e);
} finally {
  await Promise.race([app.exited, pause(15000)]);
  if (app.exitCode === null) app.kill();
  server.close();
  if (before !== null) { try { setClip(before); } catch { console.log('The clipboard could not be put back.'); } }
}
process.exit(failed ? 1 : 0);
