// While a screen recording runs, the Island shows it (live timer) and its
// quick grid gets a Stop recording tile; when it stops both go away.
// Runs the real Island in headless Chrome. Screenshots go to IZUKI_SHOTS.
//
// Usage: node tools/screen-recording-check.mjs
//        IZUKI_SHOTS=C:/tmp/shots node tools/screen-recording-check.mjs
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
const wait = async (expression, ms = 30000) => {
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

(async () => {
  try {
    const { createServer } = await import('vite');
    fs.mkdirSync(path.join(root, '.work'), { recursive: true });
    cacheDir = fs.mkdtempSync(path.join(root, '.work', 'vite-rec-'));
    server = await createServer({
      configFile: path.join(root, 'vite.config.ts'),
      cacheDir,
      optimizeDeps: { force: true, entries: [path.join(root, 'tools/fixtures/island-recording.html').split(path.sep).join('/')] },
      server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false },
    });
    await server.listen();
    const origin = server.resolvedUrls.local[0].replace(/\/$/, '');

    profile = fs.mkdtempSync(path.join(root, '.work', 'rec-browser-'));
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
    await call('Emulation.setDeviceMetricsOverride', { width: 1100, height: 640, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url: origin + '/tools/fixtures/island-recording.html' }, 90000);
    await wait('window.islandFixtureReady && document.querySelector(".izk-notch-mini")');

    // 1. Notch look: the small live card names the recording and its timer.
    await wait(`/Recording your screen/.test(document.querySelector('.izk-notch-mini')?.innerText || '')`);
    const notch = await evaluate(`(() => { const m = document.querySelector('.izk-notch-mini'); return { ring: !!m.querySelector('.izk-notch-ring'), clock: !!m.querySelector('.izk-notch-mini-clock') }; })()`);
    assert.equal(notch.ring, false, `the notch card shows the recording, not a fake task progress ring: ${JSON.stringify(notch)}`);
    assert.equal(notch.clock, true, `the notch keeps the clock while recording: ${JSON.stringify(notch)}`);
    const mini = await evaluate(`({ text: document.querySelector('.izk-notch-mini').innerText, label: document.querySelector('.izk-notch-mini').getAttribute('aria-label') })`);
    assert.match(mini.text, /Recording your screen/, `the notch shows the recording: ${JSON.stringify(mini)}`);
    assert.match(mini.text, /Screen video · 42 s/, `the notch shows the timer: ${JSON.stringify(mini)}`);
    assert.match(mini.label, /Recording your screen\. Screen video · 42 s/, `screen readers hear it too: ${JSON.stringify(mini)}`);

    // 2. Default look: the compact pill.
    await evaluate(`window.mountIsland({ look: 'default', always: true })`);
    await wait(`[...document.querySelectorAll('.izk-island')].some((n) => /RECORDING YOUR SCREEN/.test(n.innerText))`);
    const pill = await evaluate(`(() => { const el = [...document.querySelectorAll('.izk-island')].find((n) => /RECORDING YOUR SCREEN/.test(n.innerText)); const r = el.getBoundingClientRect(); return { text: el.innerText, w: r.width, h: r.height }; })()`);
    assert.match(pill.text, /RECORDING YOUR SCREEN · 42 s/, `the pill shows the recording and timer: ${JSON.stringify(pill)}`);
    await pause(400);
    await shot('screen-recording-pill.jpg');

    // 2a. The timer follows shots.rs while the Island is closed (1 s looks, not 2 s).
    await evaluate(`window.mockRecording = 45`);
    await wait(`[...document.querySelectorAll('.izk-island')].some((n) => /RECORDING YOUR SCREEN · 45 s/.test(n.innerText || ''))`, 10000);

    // 2b. Fullscreen (a video, game or slideshow) keeps the recording pill on screen.
    await evaluate(`window.mockFullscreen = true`);
    await pause(3200);
    const full = await evaluate(`(() => { const el = [...document.querySelectorAll('.izk-island')].find((n) => /RECORDING YOUR SCREEN/.test(n.innerText || '')); if (!el) return null; const r = el.getBoundingClientRect(); return { text: el.innerText, inView: r.top >= 0 && r.bottom <= innerHeight && r.width > 0 }; })()`);
    assert(full && full.inView, `the recording pill stays visible and in view in fullscreen: ${JSON.stringify(full)}`);
    await shot('screen-recording-fullscreen.jpg');
    await evaluate(`window.mockFullscreen = false`);
    await pause(3200);

    // 3. Open the Island from the notch: Stop recording is the first quick tile.
    const quickLabels = `['Stop recording', 'Explain', 'Read this', '5 min', 'Focus', 'Brief me', 'Summarize', 'Translate', 'Later', 'Email', 'Screenshot', 'Boost', 'More', 'Less']`;
    const tileExpr = `[...document.querySelectorAll('.izk-island button')].map((b) => (b.innerText || '').split(String.fromCharCode(10)).join(' ').trim()).filter((s) => ${quickLabels}.some((l) => s === l || s.endsWith(' ' + l)))`;
    await evaluate(`window.mountIsland({ look: 'notch' })`);
    await wait(`document.querySelector('.izk-notch-mini')`);
    await evaluate(`document.querySelector('.izk-notch-mini').click()`);
    await wait(`[...document.querySelectorAll('.izk-island button')].some((b) => /Stop recording/.test(b.innerText || ''))`);
    await pause(500);
    const grid = await evaluate(`(() => {
      const stop = [...document.querySelectorAll('.izk-island button')].find((b) => /Stop recording/.test(b.innerText || ''));
      const r = stop ? stop.getBoundingClientRect() : null;
      return { tiles: ${tileExpr}, stopInView: !!r && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, stopW: r?.width ?? 0 };
    })()`);
    assert.match(grid.tiles[0] || '', /Stop recording$/, `Stop recording is the first tile while recording: ${JSON.stringify(grid)}`);
    assert.match(grid.tiles[1] || '', /Explain$/, `Explain follows it: ${JSON.stringify(grid)}`);
    assert(grid.stopInView && grid.stopW > 30, `the Stop recording tile is on screen: ${JSON.stringify(grid)}`);
    await shot('screen-recording-open.jpg');
    await evaluate(`(() => { const b = [...document.querySelectorAll('.izk-island button')].find((x) => /Stop recording/.test(x.innerText || '')); if (!b) throw new Error('no Stop recording tile'); b.click(); })()`);
    await wait(`window.testCalls.instant.includes('stop recording')`);
    assert.deepEqual(await evaluate(`window.testCalls.instant.slice()`), ['stop recording'], 'tapping Stop recording asks shots.rs to stop');
    await wait(`/Stopped the screen recording and saved the video/.test(document.body.innerText)`);
    await shot('screen-recording-stopped-note.jpg');

    // 4. When shots.rs reports no recording, the pill and the Stop tile go away.
    await evaluate(`window.mockRecording = null`);
    await wait(`![...document.querySelectorAll('.izk-island')].some((n) => /Stop recording|RECORDING YOUR SCREEN|Recording your screen/.test(n.innerText || ''))`, 15000);
    const after = await evaluate(`({ tiles: ${tileExpr} })`);
    assert.match(after.tiles[0] || '', /Explain$/, `after stopping, Explain is first again: ${JSON.stringify(after)}`);
    assert(!after.tiles.some((s) => /Stop recording/.test(s)), `the Stop tile is gone after stopping: ${JSON.stringify(after)}`);
    assert.deepEqual(errors, [], `no script errors while showing the recording: ${errors.join(' | ')}`);
    console.log('Screen recording check passed: notch card, pill timer, Stop recording tile, stop clears both.');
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
