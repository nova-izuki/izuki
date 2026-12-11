// Execution is the densest part of Settings: nine rows decide how Izuki
// clicks. Three of them are one safety choice, so they get the same one-tap
// recommended setup as Quick Touch and Answer for me. This runs the real
// SettingsTab in Chrome and checks the values it writes, that it leaves the
// AI toggles alone, and that Undo puts the old setup back exactly.
//
// Usage: node tools/click-auto-check.mjs
//        IZUKI_SHOTS=C:/tmp/shots node tools/click-auto-check.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const edge = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const width = Number(process.env.IZUKI_W) || 1280;
const height = Number(process.env.IZUKI_H) || 900;
const shots = process.env.IZUKI_SHOTS || '';
let browser, ws, profile, server;

let seq = 0;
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
const shot = async (name) => {
  if (!shots) return;
  fs.mkdirSync(shots, { recursive: true });
  fs.writeFileSync(path.join(shots, name), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
};

// The three rows live in the real section; find each by its visible label.
const ROW = (label) => `(() => {
  const section = document.querySelector('#settings-execution');
  const leaf = [...section.querySelectorAll('div')].find((d) => d.children.length === 0 && d.textContent.trim() === ${JSON.stringify(label)});
  if (!leaf) throw new Error('no row: ' + ${JSON.stringify(label)});
  let row = leaf;
  while (row && row !== section && !row.querySelector('select, [role=switch]')) row = row.parentElement;
  if (!row || row === section) throw new Error('no control in row: ' + ${JSON.stringify(label)});
  return row;
})()`;

const SET_SELECT = (label, value) => `(() => {
  const row = ${ROW(label)};
  const el = row.querySelector('select');
  const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
  set.call(el, ${JSON.stringify(value)});
  el.dispatchEvent(new Event('change', { bubbles: true }));
})()`;

const GET = `(() => {
  const row = (label) => {
    const section = document.querySelector('#settings-execution');
    const leaf = [...section.querySelectorAll('div')].find((d) => d.children.length === 0 && d.textContent.trim() === label);
    let r = leaf;
    while (r && r !== section && !r.querySelector('select, [role=switch]')) r = r.parentElement;
    return r;
  };
  const sel = (label) => row(label).querySelector('select').value;
  const sw = (label) => row(label).querySelector('[role=switch]').getAttribute('aria-checked');
  const status = document.querySelector('#settings-execution [role=status]');
  return {
    style: sel('Control style'),
    highlight: sw("Show where I'll click"),
    confirm: sw('Confirm before acting'),
    sharp: sw('Sharp eye for clicks'),
    tars: sw('Use UI-TARS for that look'),
    economy: sw('Save AI credits'),
    ocr: sw('Local OCR'),
    status: status ? status.textContent.replace(/\\s+/g, ' ').trim() : '',
    undo: !!document.querySelector('#settings-execution button[aria-label="Undo the click-safety change"]'),
    auto: !!document.querySelector('#settings-execution button[aria-label="Set the recommended click-safety setup"]'),
  };
})()`;

(async () => {
  try {
    const { createServer } = await import('vite');
    fs.mkdirSync(path.join(root, '.work'), { recursive: true });
    const cacheDir = fs.mkdtempSync(path.join(root, '.work', 'vite-click-auto-'));
    server = await createServer({
      configFile: path.join(root, 'vite.config.ts'),
      cacheDir,
      optimizeDeps: { force: true, entries: [path.join(root, 'tools/fixtures/settings-click-auto.html').split(path.sep).join('/')] },
      server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false },
    });
    await server.listen();
    const origin = server.resolvedUrls.local[0].replace(/\/$/, '');

    profile = fs.mkdtempSync(path.join(root, '.work', 'click-auto-browser-'));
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
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url: origin + '/tools/fixtures/settings-click-auto.html' }, 90000);
    await wait('window.testReady');
    await wait('document.querySelector("#settings-execution select")');
    await pause(500);

    // A person who tried things: pointer mode, no click box, still confirming.
    await evaluate(SET_SELECT('Control style', 'mouse'));
    await evaluate(`(() => {
      const row = ${ROW("Show where I'll click")};
      const sw = row.querySelector('[role=switch]');
      if (sw.getAttribute('aria-checked') === 'true') sw.click();
    })()`);
    await pause(300);
    const before = await evaluate(GET);
    assert.equal(before.style, 'mouse');
    assert.equal(before.highlight, 'false', 'the check starts from a non-recommended setup');
    await shot('click-auto-before.png');

    // Auto: the three safety rows take the recommended setup.
    await evaluate(`document.querySelector('#settings-execution button[aria-label="Set the recommended click-safety setup"]').click()`);
    await wait('document.querySelector("#settings-execution [role=status]")');
    await pause(300);
    const after = await evaluate(GET);
    assert.equal(after.style, 'precision', 'Auto picks Jarvis mode, never a guessed spot');
    assert.equal(after.highlight, 'true', 'Auto shows the box before a click');
    assert.equal(after.confirm, 'true', 'Auto asks for the plan first');
    assert.match(after.status, /Jarvis mode/, 'the page says what changed');
    assert.equal(after.undo, true, 'one tap can put the old setup back');
    // Nothing else moved: keys, paid model, mic or the rest of the section.
    for (const key of ['sharp', 'tars', 'economy', 'ocr']) {
      assert.equal(after[key], before[key], `Auto changed ${key}`);
    }
    await shot('click-auto-after.png');

    // Undo puts the exact old values back.
    await evaluate(`document.querySelector('#settings-execution button[aria-label="Undo the click-safety change"]').click()`);
    await pause(300);
    const undone = await evaluate(GET);
    assert.equal(undone.style, before.style, 'Undo restores the old control style');
    assert.equal(undone.highlight, before.highlight, 'Undo restores the old click box choice');
    assert.equal(undone.confirm, before.confirm, 'Undo restores the old confirm choice');
    assert.equal(undone.status, '');
    assert.equal(undone.undo, false);

    // After a manual change, a stale Undo cannot overwrite the newer choice.
    await evaluate(`document.querySelector('#settings-execution button[aria-label="Set the recommended click-safety setup"]').click()`);
    await pause(200);
    await evaluate(SET_SELECT('Control style', 'mouse'));
    await pause(300);
    const manual = await evaluate(GET);
    assert.equal(manual.style, 'mouse');
    assert.equal(manual.status, '', 'a manual change clears the old status');
    assert.equal(manual.undo, false, 'a manual change clears the old Undo');

    console.log('OK: Auto sets Jarvis mode, the click box and confirm-before-acting; it leaves every other row alone; Undo restores the old setup.');
    console.log(JSON.stringify({ before, after, undone, manual }, null, 2));
  } finally {
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    try { await server?.close(); } catch { }
    for (const dir of [profile]) if (dir) { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { } }
  }
})().catch((e) => { console.error(e); process.exit(1); });
