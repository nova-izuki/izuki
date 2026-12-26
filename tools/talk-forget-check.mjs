// Offline actual Talk and Privacy component fixture. Only synthetic records; no real browser history.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import cleanup from './browser-cleanup.cjs';

const root = path.resolve(import.meta.dirname, '..');
const chrome = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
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
    browser = spawn(chrome, ['--headless=new', '--disable-gpu', '--disable-extensions', '--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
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

    // Confirmation is deliberate and only the scoped mock Recall record changes.
    assert(await evaluate(row), 'Talk forget button visible');
    await evaluate(click);
    await waitFor("document.querySelector('#talk-card button[aria-expanded=true]') && document.body.innerText.includes('Your chats, browser history and screen-time totals are not changed')");
    assert.equal(await evaluate('window.testCalls.forget'),0,'opening confirmation deleted something');
    await evaluate("[...document.querySelectorAll('#talk-card button')].find(b=>b.textContent==='Cancel').click()");
    await waitFor("![...document.querySelectorAll('#talk-card button')].some(b=>b.textContent==='Clear Recall history')");
    assert.equal(await evaluate('window.fixtureData.recall.length'),1);
    // Turning off tracking must not hide the control.
    await evaluate('window.setRecall(false)');
    await waitFor("document.querySelector('#talk-card [role=switch][aria-label=Recall]')?.getAttribute('aria-checked')==='false' && document.querySelector('#settings-access [role=switch][aria-label=Recall]')?.getAttribute('aria-checked')==='false'");
    await waitFor("!![...document.querySelectorAll('#settings-access button')].find(b=>b.textContent==='Forget what Recall noted')");
    assert(await evaluate(row), 'Talk forget remains visible when off');
    await evaluate(click);
    await waitFor("[...document.querySelectorAll('#talk-card button')].some(b=>b.textContent==='Clear Recall history')");
    await evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))");
    await waitFor("![...document.querySelectorAll('#talk-card button')].some(b=>b.textContent==='Clear Recall history')");
    assert.equal(await evaluate('window.testCalls.forget'),0);
    // Failure propagates, keeps record, and allows a new deliberate attempt.
    await evaluate("window.forgetMode='fail'");
    await evaluate(click);
    const clear = "[...document.querySelectorAll('#talk-card button')].find(b=>b.textContent==='Clear Recall history')";
    await waitFor(clear);
    await evaluate("(()=>{const b="+clear+"; b.click(); b.click();})()");
    await waitFor('window.testCalls.forget===1');
    const busy=await evaluate(row);
    assert(busy.disabled,'busy trigger must disable');
    assert.equal(await evaluate('window.testCalls.forget'),1,'double-click repeated the clear');
    await evaluate('window.pendingForget()');
    await waitFor("document.body.innerText.includes('it may still be stored')");
    assert.equal(await evaluate('window.fixtureData.recall.length'),1);
    assert.equal(await evaluate('window.testCalls.forget'),1);
    await evaluate("window.forgetMode='ok'");
    await evaluate(click);
    await waitFor(clear);
    await evaluate(clear+".click()");
    await waitFor('window.testCalls.forget===2');
    await evaluate('window.pendingForget()');
    await waitFor("document.body.innerText.includes('Recall history cleared.')");
    assert.deepEqual(await evaluate('window.fixtureData'),{recall:[],chats:['Mock chat'],browser:['Mock site'],screenTime:[17]});
    await shot('talk-forget-done.jpg');
    await waitFor("!document.body.innerText.includes('Recall history cleared.')",7000);
    // Privacy card uses the same control; still present and usable with tracking off.
    await evaluate("window.fixtureData.recall=['Another mock title'];[...document.querySelectorAll('#settings-access button')].find(b=>b.textContent==='Forget what Recall noted').click()");
    const privacyClear="[...document.querySelectorAll('#settings-access button')].find(b=>b.textContent==='Clear Recall history')";
    await waitFor(privacyClear);
    await evaluate(privacyClear+".click()");
    await waitFor('window.testCalls.forget===3');
    await evaluate('window.pendingForget()');
    await waitFor("document.querySelector('#settings-access').innerText.includes('Recall history cleared.')");
    assert.deepEqual(await evaluate('window.fixtureData'),{recall:[],chats:['Mock chat'],browser:['Mock site'],screenTime:[17]});
    assert.deepEqual(errors, [], 'no script errors on the fixture');
    console.log('Talk + Privacy Recall forget: confirmation, cancel/Escape, tracking-off visibility, duplicate guard, failed storage, retry, scoped mock records pass.');
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    try { ws?.close(); } catch { /* closed */ }
    await cleanup.closeTestBrowser(browser, profile);
    await pause(600);
    for (const dir of [profile, cacheDir]) {
      if (!dir || path.dirname(dir) !== path.join(root, ".work")) continue;
      try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 12, retryDelay: 250 }); } catch { /* temp */ }
    }
    if (server) { try { await server.close(); } catch { /* closed */ } }
  }
})();
