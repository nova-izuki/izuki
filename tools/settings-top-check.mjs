// The Settings jump bar must be fully visible when it sticks, and a jump must
// land the section below it, not underneath it. Runs the real SettingsTab in a
// browser; screenshots go to IZUKI_SHOTS when set.
//
// Usage: node tools/settings-top-check.mjs
//        IZUKI_SHOTS=C:/tmp/shots node tools/settings-top-check.mjs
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

(async () => {
  try {
    const { createServer } = await import('vite');
    fs.mkdirSync(path.join(root, '.work'), { recursive: true });
    const cacheDir = fs.mkdtempSync(path.join(root, '.work', 'vite-settings-'));
    server = await createServer({
      configFile: path.join(root, 'vite.config.ts'),
      cacheDir,
      optimizeDeps: { force: true, entries: [path.join(root, 'tools/fixtures/settings-panel.html').split(path.sep).join('/')] },
      server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false },
    });
    await server.listen();
    const origin = server.resolvedUrls.local[0].replace(/\/$/, '');

    profile = fs.mkdtempSync(path.join(root, '.work', 'settings-browser-'));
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
    await call('Page.navigate', { url: origin + '/tools/fixtures/settings-panel.html' }, 90000);
    await wait('window.testReady');
    await wait('document.querySelector(".izk-jumpbar")');
    await wait('document.querySelector("#settings-shortcuts")');
    await wait('document.querySelector("[role=status]")');
    await pause(600);
    await shot('settings-top-before.png');

    const atRest = await evaluate(`(() => {
      const main = document.querySelector('#settings-main').getBoundingClientRect();
      const bar = document.querySelector('.izk-jumpbar').getBoundingClientRect();
      return { mainTop: main.top, barTop: bar.top, barBottom: bar.bottom, scrollTop: document.querySelector('#settings-main').scrollTop };
    })()`);
    // A moved status card must not sit over Settings: it goes back into the page.
    const card = await evaluate(`(() => {
      const el = document.querySelector('[role=status]');
      const box = el.parentElement;
      const main = document.querySelector('#settings-main').getBoundingClientRect();
      const bar = document.querySelector('.izk-jumpbar').getBoundingClientRect();
      const cr = el.getBoundingClientRect();
      return { position: getComputedStyle(box).position, cursor: getComputedStyle(el).cursor, cardTop: cr.top, cardBottom: cr.bottom, mainTop: main.top, barTop: bar.top };
    })()`);
    assert.notEqual(card.position, 'fixed', `the moved status card is still floating: ${JSON.stringify(card)}`);
    assert(!['grab', 'grabbing'].includes(card.cursor), `a docked card still shows a grab cursor: ${JSON.stringify(card)}`);
    assert(card.cardBottom <= card.mainTop + 0.5, `the status card covers the top of Settings: ${JSON.stringify(card)}`);
    assert(atRest.scrollTop === 0, 'the page starts at the top');
    assert(atRest.barTop >= atRest.mainTop - 0.5, `the jump bar starts above the scroll area: ${JSON.stringify(atRest)}`);

    // Click "Shortcuts" and check that the heading lands below the bar.
    await evaluate(`(() => {
      const b = [...document.querySelectorAll('.izk-jumpbar button')].find((x) => x.textContent.includes('Shortcuts'));
      if (!b) throw new Error('no Shortcuts chip');
      b.click();
    })()`);
    await pause(900);
    const landed = await evaluate(`(() => {
      const main = document.querySelector('#settings-main');
      const bar = document.querySelector('.izk-jumpbar').getBoundingClientRect();
      const sec = document.querySelector('#settings-shortcuts').getBoundingClientRect();
      return { barTop: bar.top, barBottom: bar.bottom, sectionTop: sec.top, scrollTop: main.scrollTop, mainTop: main.getBoundingClientRect().top };
    })()`);
    await shot('settings-top-after-jump.png');
    await shot('settings-top-status.png');
    assert(landed.scrollTop > 0, 'the jump did not scroll');
    assert(landed.sectionTop >= landed.barBottom + 4, `the Shortcuts heading is under the jump bar: ${JSON.stringify(landed)}`);

    // Scroll down: the bar follows, fully inside the scroll area.
    await evaluate(`document.querySelector('#settings-main').scrollTo({ top: 700, behavior: 'instant' })`);
    await pause(400);
    const stuck = await evaluate(`(() => {
      const main = document.querySelector('#settings-main').getBoundingClientRect();
      const bar = document.querySelector('.izk-jumpbar').getBoundingClientRect();
      return { mainTop: main.top, barTop: bar.top, barBottom: bar.bottom };
    })()`);
    await shot('settings-top-stuck.png');
    assert(stuck.barTop >= stuck.mainTop - 0.5, `the stuck bar is clipped at the top: ${JSON.stringify(stuck)}`);
    assert(stuck.barBottom <= stuck.mainTop + 120, `the stuck bar is too tall: ${JSON.stringify(stuck)}`);

    console.log('OK: the Settings jump bar is fully visible at rest and stuck, and a jump lands below it.');
    console.log(JSON.stringify({ atRest, landed, stuck }, null, 2));
  } finally {
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    try { await server?.close(); } catch { }
    for (const dir of [profile]) if (dir) { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { } }
  }
})().catch((e) => { console.error(e); process.exit(1); });
