// The "Forget everything Recall noted" button on the real Talk to Izuki card:
// it calls recall_forget once, is disabled while the call runs, then shows
// "Forgotten — nothing kept." beside it, clears that note after four seconds,
// and says "Couldn't forget — try again." if the call fails (a retry works).
// Runs in headless Chrome. Screenshots go to IZUKI_SHOTS.
//
// Usage: node tools/talk-forget-check.mjs
//        IZUKI_SHOTS=C:/tmp/shots node tools/talk-forget-check.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const chrome = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const shots = process.env.IZUKI_SHOTS || '';
let browser, ws, profile, cacheDir, server;

let seq = 0;
const pending = new Map();
const errors = [];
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
const waitFor = async (expression, ms = 30000) => {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    try { if (await evaluate(`Boolean(${expression})`)) return; } catch { /* still rendering */ }
    await pause(150);
  }
  throw Error(`Timed out: ${expression}\n${await evaluate('document.body.innerText')}`);
};
const shot = async (name) => {
  if (!shots) return;
  fs.mkdirSync(shots, { recursive: true });
  fs.writeFileSync(path.join(shots, name), Buffer.from((await call('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).data, 'base64'));
};

// The button and the note beside it inside the Recall row.
const row = `(() => {
  const btn = [...document.querySelectorAll('#talk-card button')].find((b) => (b.innerText || '').trim() === 'Forget everything Recall noted');
  if (!btn) return null;
  const note = [...btn.parentElement.querySelectorAll('[role="status"]')].map((n) => (n.innerText || '').trim()).filter(Boolean);
  return { disabled: btn.disabled, note: note.join(' '), shown: !!btn.parentElement.querySelector('[role="status"]') };
})()`;
const click = `(() => {
  const btn = [...document.querySelectorAll('#talk-card button')].find((b) => (b.innerText || '').trim() === 'Forget everything Recall noted');
  if (!btn) throw new Error('no Forget everything Recall noted button');
  btn.scrollIntoView({ block: 'center' });
  btn.click();
})()`;

(async () => {
  try {
    const { createServer } = await import('vite');
    fs.mkdirSync(path.join(root, '.work'), { recursive: true });
    cacheDir = fs.mkdtempSync(path.join(root, '.work', 'vite-talk-'));
    server = await createServer({
      configFile: path.join(root, 'vite.config.ts'),
      cacheDir,
      optimizeDeps: { force: true, entries: [path.join(root, 'tools/fixtures/talk-forget.html').split(path.sep).join('/')] },
      server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false },
    });
    await server.listen();
    const origin = server.resolvedUrls.local[0].replace(/\/$/, '');
    profile = fs.mkdtempSync(path.join(root, '.work', 'talk-browser-'));
    browser = spawn(chrome, ['--headless=new', '--disable-gpu', '--disable-extensions', '--disable-background-networking', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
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
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    };
    await call('Runtime.enable');
    await call('Page.enable');
    await call('Emulation.setDeviceMetricsOverride', { width: 1100, height: 760, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url: origin + '/tools/fixtures/talk-forget.html' }, 90000);
    await waitFor('window.talkFixtureReady && document.getElementById("talk-card")');

    // 1. The Recall row has its Forget button, enabled, with no note yet.
    const before = await evaluate(row);
    assert(before, 'the Talk to Izuki card shows the Forget everything Recall noted button');
    assert.equal(before.disabled, false, `the Forget button starts enabled: ${JSON.stringify(before)}`);
    assert.equal(before.shown, false, `no note shows before the click: ${JSON.stringify(before)}`);
    assert.equal(await evaluate(`(() => { const b = [...document.querySelectorAll('#talk-card button')].find((x) => (x.textContent || '').trim() === 'Forget everything Recall noted'); const r = b.getBoundingClientRect(); return r.width > 40 && r.height > 10; })()`), true, 'the Forget button has a real size');

    // 2. Clicking asks recall_forget once and disables the button while it runs.
    await evaluate(click);
    await waitFor('window.testCalls.forget === 1');
    const busy = await evaluate(row);
    assert.equal(busy.disabled, true, `the button is disabled while forgetting: ${JSON.stringify(busy)}`);
    assert.equal(busy.shown, false, `no note shows before the call answers: ${JSON.stringify(busy)}`);

    // 3. When recall_forget answers, the note shows beside the button for four seconds.
    await evaluate('window.pendingForget()');
    await waitFor(`(${row})?.note.includes('Forgotten')`);
    const done = await evaluate(row);
    assert.equal(done.note, 'Forgotten — nothing kept.', `the done note is shown beside the button: ${JSON.stringify(done)}`);
    assert.equal(done.disabled, false, `the button is usable again after forgetting: ${JSON.stringify(done)}`);
    assert.equal(await evaluate(`(() => { const b = [...document.querySelectorAll('#talk-card button')].find((x) => (x.textContent || '').trim() === 'Forget everything Recall noted'); const r = b.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight; })()`), true, 'the Forget button is on screen');
    await pause(300);
    await shot('talk-forget-done.jpg');
    await waitFor(`!(${row})?.shown`, 7000);
    const cleared = await evaluate(row);
    assert.equal(cleared.shown, false, `the note clears by itself after four seconds: ${JSON.stringify(cleared)}`);

    // 4. A failed call says so plainly, and pressing again after it works.
    await evaluate(`window.forgetMode = 'fail'`);
    await evaluate(click);
    await waitFor('window.testCalls.forget === 2');
    await evaluate('window.pendingForget()');
    await waitFor(`(${row})?.note.includes('try again')`);
    const failed = await evaluate(row);
    assert.equal(failed.note, "Couldn't forget — try again.", `a failed call shows the try-again note: ${JSON.stringify(failed)}`);
    assert.equal(failed.disabled, false, `the button is usable again after a failure: ${JSON.stringify(failed)}`);
    await pause(200);
    await shot('talk-forget-failed.jpg');
    await evaluate(`window.forgetMode = 'ok'`);
    await evaluate(click);
    await waitFor('window.testCalls.forget === 3');
    await evaluate('window.pendingForget()');
    await waitFor(`(${row})?.note === 'Forgotten — nothing kept.'`);
    const retried = await evaluate(row);
    assert.equal(retried.note, 'Forgotten — nothing kept.', `a retry after a failure forgets for real: ${JSON.stringify(retried)}`);
    assert.deepEqual(errors, [], `no script errors on the Talk to Izuki card: ${errors.join(' | ')}`);
    console.log('Talk to Izuki forget check passed: disabled while busy, Forgotten note for four seconds, failure note, retry works.');
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    try { ws?.close(); } catch { /* closed */ }
    try { browser?.kill(); } catch { /* gone */ }
    await pause(600);
    for (const dir of [profile, cacheDir]) {
      if (!dir) continue;
      try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 12, retryDelay: 250 }); } catch { /* temp */ }
    }
    if (server) { try { await server.close(); } catch { /* closed */ } }
  }
})();
