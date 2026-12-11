// Screenshots of the real PC window at 1280 and at the small size.
// Usage: node tools/app-shots.mjs   (with IZUKI_APP_ORIGIN, e.g. http://127.0.0.1:8139)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const origin = process.env.IZUKI_APP_ORIGIN || 'http://127.0.0.1:8139';
const out = process.env.IZUKI_SHOTS || path.join(root, '.work', 'app-shots');
const edge = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let browser, ws, profile, seq = 0;
const pending = new Map();
const call = (method, params = {}, timeout = 30000) => new Promise((resolve, reject) => {
  const id = ++seq;
  const timer = setTimeout(() => { pending.delete(id); reject(Error(`${method} timed out`)); }, timeout);
  pending.set(id, (m) => { clearTimeout(timer); m.error ? reject(Error(m.error.message)) : resolve(m.result); });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const wait = async (expression) => {
  const until = Date.now() + 60000;
  while (Date.now() < until) {
    try { if (await evaluate(`Boolean(${expression})`)) return; } catch { /* loading */ }
    await pause(150);
  }
  throw Error(`Timed out: ${expression}`);
};
const shot = async (name) => {
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, name), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
};

(async () => {
  try {
    profile = fs.mkdtempSync(path.join(root, '.work', 'app-shots-browser-'));
    browser = spawn(edge, ['--headless=new', '--disable-gpu', '--disable-extensions', '--disable-background-networking', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
    const portFile = path.join(profile, 'DevToolsActivePort');
    for (let i = 0; i < 240 && !fs.existsSync(portFile); i++) await pause(250);
    assert(fs.existsSync(portFile), 'Chrome did not start');
    const port = fs.readFileSync(portFile, 'utf8').split('\n')[0].trim();
    const page = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
    ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    ws.onmessage = (event) => {
      const m = JSON.parse(String(event.data));
      const done = pending.get(m.id);
      if (done) { pending.delete(m.id); done(m); }
    };
    await call('Runtime.enable');
    await call('Page.enable');
    await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url: origin + '/index.html' }, 90000);
    await wait('document.body.innerText.length > 0');
    await pause(1200);
    // The first run shows the setup guide, then What's new, over everything.
    for (let i = 0; i < 4; i++) {
      const closed = await evaluate(`(() => { const b = document.querySelector('[aria-label="Close"]'); if (b) { b.click(); return true; } return false; })()`);
      if (!closed) break;
      await pause(700);
    }
    await pause(700);
    await shot('app-1280.png');
    await call('Emulation.setDeviceMetricsOverride', { width: 760, height: 620, deviceScaleFactor: 1, mobile: false });
    await pause(900);
    await shot('app-760.png');
    console.log('shots in ' + out);
  } finally {
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    for (const dir of [profile]) if (dir) { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { } }
  }
})().catch((e) => { console.error(e); process.exit(1); });
