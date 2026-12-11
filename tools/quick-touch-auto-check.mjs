// Quick Touch must offer the recommended setup in one tap, say what it chose,
// keep the microphone off, and undo cleanly. Runs the real card in a browser.
//
// Usage: node tools/quick-touch-auto-check.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const edge = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let browser, ws, profile, server, seq = 0;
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
  const until = Date.now() + 120000;
  while (Date.now() < until) {
    try { if (await evaluate(`Boolean(${expression})`)) return; } catch { /* still loading */ }
    await pause(150);
  }
  throw Error(`Timed out: ${expression}\n${await evaluate('document.body.innerText')}`);
};
const state = () => evaluate(`(() => {
  const s = window.__izuki.getState().settings;
  return { activation: s.quick_touch_activation, gesture: s.quick_touch_gesture, recording: s.quick_touch_recording, wake: !!s.voice_wake_enabled };
})()`);

(async () => {
  try {
    const { createServer } = await import('vite');
    fs.mkdirSync(path.join(root, '.work'), { recursive: true });
    const cacheDir = fs.mkdtempSync(path.join(root, '.work', 'vite-quicktouch-'));
    server = await createServer({
      configFile: path.join(root, 'vite.config.ts'),
      cacheDir,
      optimizeDeps: { force: true, entries: [path.join(root, 'tools/fixtures/quick-touch.html').split(path.sep).join('/')] },
      server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false },
    });
    await server.listen();
    const origin = server.resolvedUrls.local[0].replace(/\/$/, '');

    profile = fs.mkdtempSync(path.join(root, '.work', 'quicktouch-browser-'));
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
    await call('Emulation.setDeviceMetricsOverride', { width: 900, height: 760, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url: origin + '/tools/fixtures/quick-touch.html' }, 90000);
    await wait('window.testReady');
    await wait('document.querySelector("[aria-label=\\"Set the recommended Quick Touch setup\\"]")');

    const before = await state();
    assert.deepEqual(before, { activation: 'hey', gesture: 'middle_hold', recording: 'hold', wake: true }, `the fixture did not start from its chosen setup: ${JSON.stringify(before)}`);
    assert.equal(await evaluate(`[...document.querySelectorAll('#settings-quick-touch option')].filter((o) => o.textContent.includes('recommended')).length`), 3, 'each choice group needs one recommended option');

    await evaluate(`document.querySelector('[aria-label="Set the recommended Quick Touch setup"]').click()`);
    await wait('document.querySelector("[role=status]")');
    await pause(250);
    const after = await state();
    assert.deepEqual(after, { activation: 'manual', gesture: 'ctrl_right', recording: 'click', wake: true }, `Auto set the wrong values: ${JSON.stringify(after)}`);
    const said = await evaluate(`document.querySelector('[role=status]').textContent`);
    assert(said.includes('Manual only') && !said.includes('Hey Nova'), `Auto did not say what it chose: ${said}`);

    await evaluate(`document.querySelector('[aria-label="Undo the Quick Touch change"]').click()`);
    await pause(250);
    const undone = await state();
    assert.deepEqual(undone, before, `Undo did not restore the old setup: ${JSON.stringify(undone)}`);
    assert.equal(await evaluate(`!!document.querySelector('[role=status]')`), false, 'the notice stays after Undo');

    console.log('OK: Quick Touch marks one recommended option per group; Auto sets them, leaves Hey Nova as it was, and Undo restores the old setup.');
    console.log(JSON.stringify({ before, after, undone }, null, 2));
  } finally {
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    try { await server?.close(); } catch { }
    for (const dir of [profile]) if (dir) { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { } }
  }
})().catch((e) => { console.error(e); process.exit(1); });
