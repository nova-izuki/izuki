// Chat and Settings on the stage layout: the compact stage readout, and the
// Talk composer's Send on the same row as its box at 760. Also writes the
// shots used in the PR. Usage:
//   npx vite preview --port 8139
//   node tools/pages-check.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const origin = process.env.IZUKI_HOME_ORIGIN || 'http://127.0.0.1:8139';
const out = process.env.IZUKI_SHOTS || path.join(root, '.work', 'page-shots');
const chrome = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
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
  const until = Date.now() + 30000;
  while (Date.now() < until) {
    try { if (await evaluate(`Boolean(${expression})`)) return; } catch { /* loading */ }
    await pause(150);
  }
  throw Error(`Timed out: ${expression}`);
};
const size = (w, h) => call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
const shot = async (name) => {
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, name), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
};
const clickDock = async (label) => {
  await evaluate(`[...document.querySelectorAll('.nova-dock-btn')].find((b) => b.title === ${JSON.stringify(label)})?.click()`);
  await pause(900);
};
const box = (selector) => evaluate(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; })()`);
const liveWordSize = () => evaluate(`(() => { const e = document.querySelector('.nova-live-word'); return e ? parseFloat(getComputedStyle(e).fontSize) : 0; })()`);
const noSideways = async (width) => {
  const scrollW = await evaluate('document.documentElement.scrollWidth');
  assert.ok(scrollW <= width, `no sideways scroll at ${width} (got ${scrollW})`);
};

(async () => {
  try {
    profile = fs.mkdtempSync(path.join(root, '.work', 'pages-check-browser-'));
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
    };
    await call('Runtime.enable');
    await call('Page.enable');
    await size(1280, 900);
    await call('Page.navigate', { url: origin + '/index.html' }, 90000);
    await wait('document.body.innerText.length > 0');
    await pause(1200);
    for (let i = 0; i < 4; i++) {
      const closed = await evaluate(`(() => { const b = document.querySelector('[aria-label="Close"]'); if (b) { b.click(); return true; } return false; })()`);
      if (!closed) break;
      await pause(700);
    }
    await pause(700);

    // Home keeps the big statement in the stage.
    const homeSize = await liveWordSize();
    assert.ok(homeSize >= 28, `Home keeps the big live word (got ${homeSize})`);

    // --- Talk ---
    await clickDock('Talk');
    assert.equal(await evaluate(`document.querySelectorAll('.izk-chat-card').length`), 1, 'Talk shows the chat');
    const chatSize = await liveWordSize();
    assert.ok(chatSize > 0 && chatSize <= 20, `Talk gets the compact live word (got ${chatSize})`);
    assert.ok((await box('.nova-live')).h <= 100, 'Talk gets the compact live header');
    await shot('chat-1280.png');
    await noSideways(1280);

    await size(760, 620);
    await pause(900);
    await shot('chat-760.png');
    await noSideways(760);
    const field = await box('.izk-chat-composer textarea');
    const send = await box('.izk-chat-composer button[aria-label="Send"]');
    assert(field && send, 'Talk has its box and Send');
    assert.ok(Math.abs(send.y - field.y) <= 10, `Send sits on the box's row (field ${Math.round(field.y)}, send ${Math.round(send.y)})`);
    assert.ok(send.bottom <= 620, `Send is inside the 620-high window (bottom ${Math.round(send.bottom)})`);
    assert.equal(await evaluate(`document.querySelector('.nova-live') === null`), true, 'no stage column at 760');
    await evaluate(`(() => { const c = document.querySelector('.nova-content'); c.scrollTop = c.scrollHeight; })()`);
    await pause(400);
    await shot('chat-760-bottom.png');

    // The smallest panel: the tools wrap above the box, but Send must stay on
    // the box's row, not drift to a line of its own.
    await size(460, 560);
    await pause(900);
    await shot('chat-460.png');
    await noSideways(460);
    const narrowField = await box('.izk-chat-composer textarea');
    const narrowSend = await box('.izk-chat-composer button[aria-label="Send"]');
    assert(narrowField && narrowSend, 'Talk has its box and Send at 460');
    assert.ok(Math.abs(narrowSend.y - narrowField.y) <= 10, `460: Send sits on the box's row (field ${Math.round(narrowField.y)}, send ${Math.round(narrowSend.y)})`);
    await evaluate(`(() => { const c = document.querySelector('.nova-content'); c.scrollTop = c.scrollHeight; })()`);
    await pause(400);
    const sendAt460 = await box('.izk-chat-composer button[aria-label="Send"]');
    assert.ok(sendAt460.bottom <= 560, `460: Send is inside the window after scrolling (bottom ${Math.round(sendAt460.bottom)})`);
    await shot('chat-460-bottom.png');

    // --- Settings ---
    await size(1280, 900);
    await pause(900);
    await clickDock('Settings');
    assert.equal(await evaluate(`document.querySelectorAll('.nova-live').length`), 1, 'Settings keeps the stage');
    const settingsSize = await liveWordSize();
    assert.ok(settingsSize > 0 && settingsSize <= 20, `Settings gets the compact live word (got ${settingsSize})`);
    const submit = await evaluate(`(() => { const b = document.querySelector('.nova-ask button[type="submit"]'); if (!b) return null; const s = getComputedStyle(b); return { bg: s.backgroundColor, fg: s.color }; })()`);
    assert(submit && submit.bg === 'rgb(120, 232, 213)', 'the Settings command bar keeps the one mint action');
    assert(submit.fg === 'rgb(6, 42, 37)', 'dark glyph on mint in Settings');
    await shot('settings-1280.png');
    await noSideways(1280);

    await size(760, 620);
    await pause(900);
    await shot('settings-760.png');
    await noSideways(760);

    await size(460, 560);
    await pause(900);
    await shot('settings-460.png');
    await noSideways(460);
    const ask460 = await box('.nova-ask button[type="submit"]');
    assert(ask460 && ask460.right <= 460 && ask460.bottom <= 560, 'the Settings command bar fits the 460 window');

    console.log('pages-check: Talk and Settings pass at 1280, 760 and 460; the stage readout steps down off Home; Send stays on its row');
    console.log(`shots in ${out}`);
  } finally {
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    if (profile) { try { fs.rmSync(profile, { recursive: true, force: true }); } catch { } }
  }
})().catch((e) => { console.error(e); process.exit(1); });
