// The phone Settings → Answer for me "Auto: recommended" setup, in a real
// browser at phone size. It clicks the real button, reads the real stored
// values, then Undo, and makes before/after screenshots.
// Usage: node tools/answer-auto-check.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const chrome = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = process.env.IZUKI_SHOTS || path.join(os.tmpdir(), 'answer-auto-shots');
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

const server = http.createServer((req, res) => {
  let name = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (name.endsWith('/')) name += 'index.html';
  const file = path.normalize(path.join(root, name));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (err, body) => {
    if (err) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(body);
  });
});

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
const read = () => evaluate(`(() => ({
  answer: document.querySelector('#answer-for-me').value,
  source: document.querySelector('#screen-source').value,
  said: document.querySelector('#answer-auto-said').hidden ? '' : document.querySelector('#answer-auto-said').textContent,
  undo: !document.querySelector('#answer-auto-undo').hidden,
  answerNote: document.querySelector('#answer-for-me-note').textContent,
  storedAnswer: JSON.parse(localStorage.getItem('izuki.autoAnswer')),
  storedSource: JSON.parse(localStorage.getItem('izuki.screenSource')),
  screenOk: JSON.parse(localStorage.getItem('izuki.screenOk')),
  key: JSON.parse(localStorage.getItem('izuki.key')),
  others: Object.keys(localStorage).filter((k) => k.startsWith('izuki.') && ![
    'izuki.autoAnswer', 'izuki.screenSource', 'izuki.screenOk', 'izuki.key', 'izuki.answerAutoSeeded',
  ].includes(k)).sort(),
}))()`);
const openAnswerPanel = async () => {
  await wait(`document.querySelector('#open-settings')`);
  await evaluate(`document.querySelector('#open-settings').click()`);
  await wait(`document.querySelector('#sheet') && !document.querySelector('#sheet').hidden`);
  await wait(`document.querySelector('#answer-auto')`);
  // The browser has no Android bridge, so open the Android-only section the
  // same way an installed app would show it. Its code is the real page code.
  await evaluate(`document.querySelector('#native-controls').hidden = false`);
  await pause(400);
  // Settings folds every section; open this one the way a person does.
  await evaluate(`(() => {
    const sec = document.querySelector('#native-controls');
    if (sec && !sec.classList.contains('open')) sec.querySelector('h3')?.click();
  })()`);
  await pause(350);
  await evaluate(`document.querySelector('#answer-for-me').scrollIntoView({ block: 'center' })`);
  await pause(500);
  const box = await evaluate(`(() => {
    const r = document.querySelector('#answer-for-me').getBoundingClientRect();
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), view: innerHeight };
  })()`);
  assert.ok(box.top >= 0 && box.bottom <= box.view, 'the Answer for me field is on screen: ' + JSON.stringify(box));
};
const shot = async (name) => {
  fs.mkdirSync(out, { recursive: true });
  const r = await call('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
  fs.writeFileSync(path.join(out, name), Buffer.from(r.data, 'base64'));
};

(async () => {
  try {
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const origin = `http://127.0.0.1:${server.address().port}`;
    profile = fs.mkdtempSync(path.join(os.tmpdir(), 'izuki-answer-'));
    browser = spawn(chrome, [
      '--headless=new', '--disable-gpu', '--disable-extensions', '--disable-background-networking',
      '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0',
      '--user-data-dir=' + profile, 'about:blank',
    ], { windowsHide: true, stdio: 'ignore' });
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
    await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    // The Android-only controls need the native bridge; everything else is a
    // harmless promise so the page can boot without a phone.
    await call('Page.addScriptToEvaluateOnNewDocument', { source: `(() => {
      const impl = {
        installed: () => true,
        platform: () => 'android',
        wakeStatus: async () => ({ on: false }),
        voices: async () => [],
        haptic: async () => true,
        scheduleReminder: async () => true,
        turnState: () => {},
        setOrbTint: () => {},
      };
      window.IzukiNative = new Proxy(impl, {
        get(t, k) { if (k in t) return t[k]; return async () => null; },
      });
      try {
        // Seed once; later reloads keep the values the check sets.
        if (!localStorage.getItem('izuki.answerAutoSeeded')) {
          localStorage.setItem('izuki.key', JSON.stringify('keep-me'));
          localStorage.setItem('izuki.autoAnswer', JSON.stringify('off'));
          localStorage.setItem('izuki.screenSource', JSON.stringify('phone'));
          localStorage.setItem('izuki.screenOk', 'false');
          localStorage.setItem('izuki.micChoice', JSON.stringify('keep-my-mic'));
          localStorage.setItem('izuki.answerAutoSeeded', '1');
        }
      } catch {}
    })()` });

    await call('Page.navigate', { url: origin + '/docs/app/index.html' }, 90000);
    await wait(`document.readyState === 'complete' && document.querySelector('#open-settings')`);
    await pause(800);
    await openAnswerPanel();

    const before = await read();
    assert.equal(before.answer, 'off', 'starts off');
    assert.equal(before.source, 'phone', 'starts on this phone');
    assert.equal(before.said, '', 'no status before Auto');
    assert.equal(before.undo, false, 'no Undo before Auto');
    assert.equal(before.screenOk, false, 'screen permission starts off');
    assert.equal(before.key, 'keep-me', 'the key is the one the person set');
    const why = await evaluate(`(() => {
      const p = [...document.querySelectorAll('#answer-for-me ~ p.note')]
        .find((el) => el.textContent.startsWith('Recommended:'));
      return p ? { text: p.textContent, clamped: p.scrollHeight > p.clientHeight + 1 } : null;
    })()`);
    assert.ok(why, 'the recommended line is there');
    assert.match(why.text, /microphone/, 'it says the microphone stays off');
    assert.equal(why.clamped, false, 'the whole recommended line is shown');
    await shot('answer-auto-before.jpg');
    console.log('before ' + JSON.stringify(before));

    await evaluate(`document.querySelector('#answer-auto').click()`);
    await pause(250);
    const after = await read();
    assert.equal(after.answer, 'chat', 'Auto shows the answer here');
    assert.equal(after.source, 'ask', 'Auto asks which screen each time');
    assert.equal(after.storedAnswer, 'chat', 'stored answer setting');
    assert.equal(after.storedSource, 'ask', 'stored screen setting');
    assert.match(after.said, /Nothing is tapped or typed/, 'status says what it did');
    assert.equal(after.undo, true, 'Undo is offered');
    assert.equal(after.screenOk, false, 'Auto never turns on the screen permission');
    assert.equal(after.key, 'keep-me', 'Auto never changes the key');
    assert.ok(after.others.includes('izuki.micChoice'), 'Auto never changes the microphone choice');
    await shot('answer-auto-after.jpg');
    console.log('after  ' + JSON.stringify(after));

    await evaluate(`document.querySelector('#answer-auto-undo').click()`);
    await pause(250);
    const undone = await read();
    assert.equal(undone.answer, 'off', 'Undo restores the answer setting');
    assert.equal(undone.source, 'phone', 'Undo restores the screen setting');
    assert.equal(undone.storedAnswer, 'off', 'Undo stores the old answer setting');
    assert.equal(undone.storedSource, 'phone', 'Undo stores the old screen setting');
    assert.equal(undone.said, '', 'Undo clears the status');
    assert.equal(undone.undo, false, 'Undo clears itself');
    assert.equal(undone.screenOk, false, 'Undo leaves the screen permission alone');
    assert.equal(undone.key, 'keep-me', 'Undo leaves the key alone');
    console.log('undone ' + JSON.stringify(undone));

    // A person who had already picked the other screen, and said yes to the
    // screen once, gets exactly those back — permission included.
    await evaluate(`(() => {
      localStorage.setItem('izuki.autoAnswer', JSON.stringify('chat'));
      localStorage.setItem('izuki.screenSource', JSON.stringify('pc'));
      localStorage.setItem('izuki.screenOk', 'true');
    })()`);
    await call('Page.reload');
    await wait(`document.readyState === 'complete' && document.querySelector('#open-settings')`);
    await pause(800);
    await openAnswerPanel();
    const own = await read();
    assert.equal(own.answer, 'chat', 'keeps the answer choice the person set');
    assert.equal(own.source, 'pc', 'keeps the screen choice the person set');
    await evaluate(`document.querySelector('#answer-auto').click()`);
    await pause(250);
    await evaluate(`document.querySelector('#answer-auto-undo').click()`);
    await pause(250);
    const kept = await read();
    assert.equal(kept.answer, 'chat', 'Undo restores the answer choice the person set');
    assert.equal(kept.source, 'pc', 'Undo restores the screen choice the person set');
    assert.equal(kept.screenOk, true, 'Undo restores their screen permission as it was');
    assert.equal(kept.key, 'keep-me', 'their key is still theirs');
    console.log('kept   ' + JSON.stringify(kept));

    console.log('OK: Auto sets show-here + ask-each-time; Undo restores the old setup; no mic, key or screen permission changed.');
    console.log('shots in ' + out);
  } finally {
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    try { server.close(); } catch { }
    if (profile) { try { fs.rmSync(profile, { recursive: true, force: true }); } catch { } }
  }
})().catch((e) => { console.error(e); process.exit(1); });
