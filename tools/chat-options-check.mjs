// Talk reply options and composer choices: plain labels, clear feedback, no
// clipped buttons at 1280/760/460, and every choice does what it says.
// Runs the real built app (dist/) in headless Chrome; it serves dist/ itself,
// so no preview server is needed. IZUKI_HOME_ORIGIN points it at one instead.
//   npm run -s build && node tools/chat-options-check.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
let origin = process.env.IZUKI_HOME_ORIGIN || '';
let staticServer;
const chrome =
  process.env.IZUKI_TEST_BROWSER ||
  (fs.existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')
    ? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
    : 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe');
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
const wait = async (expression, timeout = 15000) => {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    try { if (await evaluate(`Boolean(${expression})`)) return; } catch { /* still drawing */ }
    await pause(120);
  }
  throw Error(`Timed out: ${expression}`);
};
const size = (w, h) => call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
const press = async (key, code, vk) => {
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  await pause(160);
};
const clickSel = async (selector, nth = 0) => {
  const ok = await evaluate(`(() => { const b = document.querySelectorAll(${JSON.stringify(selector)})[${nth}]; if (!b || b.disabled) return false; b.click(); return true; })()`);
  assert.ok(ok, `click ${selector}[${nth}]`);
  await pause(250);
};
const clickText = async (scope, text) => {
  const ok = await evaluate(`(() => { const b = [...document.querySelectorAll(${JSON.stringify(scope)})].find((x) => x.textContent.replace(/\\s+/g, ' ').trim() === ${JSON.stringify(text)}); if (!b || b.disabled) return false; b.click(); return true; })()`);
  assert.ok(ok, `click "${text}" in ${scope}`);
  await pause(250);
};
const setDraft = (text) => evaluate(`(() => { const el = document.querySelector('.izk-chat-composer textarea'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(el, ${JSON.stringify(text)}); el.dispatchEvent(new Event('input', { bubbles: true })); })()`);

const EMAIL = [
  { role: 'user', content: 'Write a short email asking my boss for Friday off' },
  { role: 'assistant', content: 'Subject: Request for Friday off\n\nHi Sam,\n\nCould I take Friday off? I will make sure my work is covered and hand over anything urgent on Thursday.\n\nThanks,\nAlex' },
];
const USER_TEXT = EMAIL[0].content;
const REPLY_TEXT = EMAIL[1].content;

const seed = async (messages, ready) => {
  await evaluate(`sessionStorage.setItem('__probeSeed', ${JSON.stringify(JSON.stringify(messages))})`);
  await call('Page.navigate', { url: origin + '/index.html' }, 60000);
  await wait('document.body.innerText.length > 0');
  await pause(800);
  for (let i = 0; i < 6; i++) {
    const state = await evaluate(`(() => ({ close: document.querySelectorAll('button[aria-label="Close"]').length, setup: document.body.innerText.includes('How should Izuki think?') }))()`);
    if (!state.close && !state.setup) break;
    await evaluate(`document.querySelectorAll('button[aria-label="Close"]').forEach((b) => b.click())`);
    await press('Escape', 'Escape', 27);
    await pause(400);
  }
  await evaluate(`[...document.querySelectorAll('.nova-dock-btn')].find((b) => b.title === 'Talk')?.click()`);
  await wait(`document.querySelector('.izk-chat-composer textarea')`);
  await pause(550);
  if (ready) await wait(ready);
  await pause(200);
};

const rowInfo = () => evaluate(`(() => {
  const tools = document.querySelector('.izk-reply-tools');
  const row = tools?.querySelector('.izk-reply-row');
  if (!row) return null;
  const btns = [...row.querySelectorAll(':scope > button, :scope > span > button')];
  const rr = row.getBoundingClientRect();
  const composer = document.querySelector('.izk-chat-composer')?.getBoundingClientRect();
  return {
    labels: btns.map((b) => b.textContent.replace(/\\s+/g, ' ').trim()),
    titles: btns.map((b) => b.title),
    heights: btns.map((b) => Math.round(b.getBoundingClientRect().height)),
    rights: btns.map((b) => b.getBoundingClientRect().right),
    rowW: Math.round(rr.width),
    rowH: Math.round(rr.height),
    clipped: row.scrollWidth > row.clientWidth + 1,
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
    composerW: composer ? Math.round(composer.width) : 0,
    chips: [...document.querySelectorAll('.izk-mode-chip')].map((b) => ({ t: b.textContent.replace(/\\s+/g, ' ').trim(), title: b.title, pressed: b.getAttribute('aria-pressed'), right: Math.round(b.getBoundingClientRect().right) })),
  };
})()`);

const wantLabels = ['Copy', 'Read aloud', 'Type on my PC', 'Do on my PC', 'Try again', 'More'];

(async () => {
  try {
    if (!origin) {
      const dist = path.join(root, 'dist');
      const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.ico': 'image/x-icon' };
      staticServer = http.createServer((req, res) => {
        const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
        let file = path.resolve(dist, '.' + rel);
        if (file !== dist && !file.startsWith(dist + path.sep)) { res.writeHead(403); res.end(); return; }
        if (!fs.existsSync(file) || !fs.statSync(file).isFile()) file = path.join(dist, 'index.html');
        res.writeHead(200, { 'content-type': types[path.extname(file).toLowerCase()] || 'application/octet-stream' });
        fs.createReadStream(file).pipe(res);
      });
      await new Promise((resolve) => staticServer.listen(0, '127.0.0.1', resolve));
      origin = `http://127.0.0.1:${staticServer.address().port}`;
    }
    fs.mkdirSync(path.join(root, '.work'), { recursive: true });
    profile = fs.mkdtempSync(path.join(root, '.work', 'chat-options-browser-'));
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
    await call('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => {
        window.__copied = '';
        window.__copyMode = 'ok';
        window.__say = [];
        window.addEventListener('izuki-preview:izuki://say', (e) => window.__say.push(e.detail));
        try {
          Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => {
            if (window.__copyMode === 'fail') return Promise.reject(new Error('denied'));
            if (window.__copyMode === 'fallback') return Promise.reject(new Error('blocked'));
            window.__copied = t;
            return Promise.resolve();
          } } });
        } catch {}
        try { Object.defineProperty(navigator, 'share', { configurable: true, value: undefined }); } catch {}
        const origExec = document.execCommand ? document.execCommand.bind(document) : null;
        document.execCommand = (cmd) => {
          if (cmd !== 'copy') return origExec ? origExec(cmd) : false;
          if (window.__copyMode === 'fail') return false;
          const hold = document.querySelector('textarea[readonly]');
          if (hold) window.__copied = hold.value;
          return true;
        };
        const raw = sessionStorage.getItem('__probeSeed');
        if (raw) {
          const m = JSON.parse(raw);
          localStorage.setItem('izuki.chat.active.v1', 'probe-1');
          localStorage.setItem('izuki.chat.v1', JSON.stringify({ rev: 20, session: 'probe-1', messages: m }));
          localStorage.removeItem('izuki.chat.recent.v1');
          sessionStorage.removeItem('__probeSeed');
        }
        localStorage.removeItem('izk.chatDeep');
        localStorage.removeItem('izk.chatCode');
      })();`,
    });
    await call('Page.navigate', { url: origin + '/index.html' }, 60000);
    await wait('document.body.innerText.length > 0');
    await pause(900);
    for (let i = 0; i < 6; i++) {
      const close = await evaluate(`document.querySelectorAll('button[aria-label="Close"]').length`);
      if (!close) break;
      await evaluate(`document.querySelectorAll('button[aria-label="Close"]').forEach((b) => b.click())`);
      await press('Escape', 'Escape', 27);
      await pause(400);
    }

    // --- 1. Reply options read plainly, explain themselves, and fit at 1280/760/460.
    await seed(EMAIL, `document.querySelector('.izk-reply-tools')`);
    await size(1280, 900); await pause(400);
    const wide = await rowInfo();
    assert.deepEqual(wide.labels, wantLabels, 'reply buttons say what they do');
    assert.ok(wide.titles.every((t) => t && t.length >= 8), 'every reply option explains itself in its title');
    assert.ok(wide.heights.every((h) => h >= 26), `reply buttons are readable keys (got ${wide.heights})`);
    assert.ok(wide.rowH <= 30, `all reply buttons fit on one row at 1280 (got ${wide.rowH}px)`);
    assert.equal(wide.clipped, false, 'no reply button is cut off at 1280');
    assert.deepEqual(wide.chips.map((c) => c.t), ['Ask first', 'Research', 'Code'], 'composer chips use plain words');
    assert.ok(wide.chips.every((c) => c.title && c.title.length > 20), 'composer chips explain themselves');
    await size(760, 800); await pause(500);
    const mid = await rowInfo();
    assert.deepEqual(mid.labels, wantLabels, 'same reply labels at 760');
    assert.equal(mid.clipped, false, 'no reply button is cut off at 760');
    assert.ok(mid.heights.every((h) => h >= 26), 'reply keys keep their height at 760');
    await size(460, 760); await pause(500);
    const narrow = await rowInfo();
    assert.deepEqual(narrow.labels, wantLabels, 'same reply labels at 460');
    assert.equal(narrow.clipped, false, 'no reply button is cut off at 460');
    assert.ok(narrow.heights.every((h) => h >= 26), 'reply keys keep their height at 460');
    assert.ok(narrow.rowH >= 50, `reply buttons wrap onto tidy rows at 460 instead of squeezing (got ${narrow.rowH}px)`);
    assert.ok(narrow.rights.every((r) => r <= 460), 'every reply button stays inside the window at 460');
    assert.equal(narrow.overflowX, false, 'no sideways scroll at 460');
    assert.ok(narrow.chips.every((c) => c.right <= 460), 'the three mode chips stay inside the window at 460');
    // More stays whole and inside the window at 460 and 760 too.
    const menuBox = () => evaluate(`(() => { const m = document.querySelector('[role="menu"]'); if (!m) return null; const r = m.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), clipped: m.scrollWidth > m.clientWidth + 1 }; })()`);
    await clickText('.izk-reply-row button', 'More');
    await wait(`document.querySelector('[role="menu"]')`);
    await pause(200);
    const menu460 = await menuBox();
    assert.ok(menu460.l >= 0 && menu460.r <= 460, `More menu stays inside 460 (got ${menu460.l}..${menu460.r})`);
    assert.ok(menu460.t >= 0 && menu460.b <= 760, `More menu stays visible at 460 (got ${menu460.t}..${menu460.b})`);
    assert.equal(menu460.clipped, false, 'More menu is not cut off at 460');
    await press('Escape', 'Escape', 27);
    await size(760, 800); await pause(500);
    await clickText('.izk-reply-row button', 'More');
    await wait(`document.querySelector('[role="menu"]')`);
    await pause(200);
    const menu760 = await menuBox();
    assert.ok(menu760.l >= 0 && menu760.r <= 760, `More menu stays inside 760 (got ${menu760.l}..${menu760.r})`);
    assert.ok(menu760.t >= 0 && menu760.b <= 800, `More menu stays visible at 760 (got ${menu760.t}..${menu760.b})`);
    assert.equal(menu760.clipped, false, 'More menu is not cut off at 760');
    await press('Escape', 'Escape', 27);
    await size(1280, 900); await pause(400);

    // --- 2. Copy works, falls back when the clipboard API is blocked, and says so when both fail.
    await clickText('.izk-reply-row button', 'Copy');
    await wait(`window.__copied.length > 0`);
    assert.equal(await evaluate(`window.__copied`), REPLY_TEXT, 'Copy copies the reply words');
    assert.equal(await evaluate(`document.querySelector('.izk-reply-row button').textContent.trim()`), 'Copied', 'Copy says "Copied"');
    await pause(1900);
    assert.equal(await evaluate(`document.querySelector('.izk-reply-row button').textContent.trim()`), 'Copy', 'Copy returns to its resting label');
    await evaluate(`window.__copyMode = 'fallback'; window.__copied = ''`);
    await clickText('.izk-reply-row button', 'Copy');
    await wait(`document.querySelector('.izk-reply-row button').textContent.trim() === 'Copied'`);
    assert.equal(await evaluate(`window.__copied`), REPLY_TEXT, 'the fallback copy path copies the reply words');
    await pause(1900);
    await evaluate(`window.__copyMode = 'fail'; window.__copied = ''`);
    await clickText('.izk-reply-row button', 'Copy');
    await wait(`document.querySelector('.izk-reply-row button').textContent.trim() === "Couldn't copy"`);
    assert.equal(await evaluate(`window.__copied`), '', 'a failed copy does not pretend to copy');
    assert.ok(await evaluate(`document.querySelector('.izk-reply-row button').classList.contains('is-fail')`), 'a failed copy wears the warning tone');
    await pause(1900);
    await evaluate(`window.__copyMode = 'ok'`);

    // --- 3. Read aloud speaks the reply.
    await clickText('.izk-reply-row button', 'Read aloud');
    await wait(`window.__say.length > 0`);
    assert.deepEqual(await evaluate(`window.__say[0]`), { text: REPLY_TEXT, reply: true }, 'Read aloud asks Izuki to say this reply');

    // --- 4. The user's own message has a visible copy key that copies it.
    const userCopy = await evaluate(`(() => { const b = document.querySelector('.izk-copy-btn'); if (!b) return null; const r = b.getBoundingClientRect(); const s = getComputedStyle(b); return { label: b.getAttribute('aria-label'), title: b.title, op: s.opacity, parentOp: getComputedStyle(b.parentElement).opacity, color: s.color, w: r.width, h: r.height }; })()`);
    assert.ok(userCopy, 'the user message has a copy key');
    assert.equal(userCopy.label, 'Copy message', 'user copy key is named plainly');
    assert.ok(Number(userCopy.parentOp) >= 0.99 && Number(userCopy.op) >= 0.99, `user copy key is visible at rest (got ${userCopy.parentOp}/${userCopy.op})`);
    assert.ok(userCopy.w >= 24 && userCopy.h >= 24, `user copy key is a full-size target (got ${userCopy.w}x${userCopy.h})`);
    assert.ok(!/rgba\([^)]*,\s*0\.[0-5]\d*\)/.test(userCopy.color), `user copy key is readable, not faint (got ${userCopy.color})`);
    await evaluate(`window.__copied = ''`);
    await clickSel('.izk-copy-btn');
    await wait(`window.__copied.length > 0`);
    assert.equal(await evaluate(`window.__copied`), USER_TEXT, 'the user copy key copies their message');

    // --- 5. Type on my PC explains a miss in warning colour, never teal.
    await clickText('.izk-reply-row button', 'Type on my PC');
    await wait(`document.querySelector('.izk-chat-typed-note')`);
    const typedFail = await evaluate(`(() => { const n = document.querySelector('.izk-chat-typed-note'); return { text: n.textContent.trim(), tone: n.getAttribute('data-tone'), color: getComputedStyle(n).color }; })()`);
    assert.equal(typedFail.tone, 'warn', 'a failed type shows as a warning, not a success');
    assert.match(typedFail.text, /couldn't type/i, 'a failed type says plainly what went wrong');
    assert.ok(!/rgb\(78, 205, 196\)|rgb\(94, 234, 212\)/.test(typedFail.color), 'a failed type does not wear the teal success colour');
    const composerType = await evaluate(`(() => { const b = document.querySelector('.izk-chat-composer button[aria-label="Type on my PC"]'); return { disabled: b.disabled, title: b.title }; })()`);
    assert.equal(composerType.disabled, true, 'the composer Type key rests disabled with an empty box');
    assert.match(composerType.title, /nothing sent or submitted/i, 'the composer Type key explains itself');
    await setDraft('Hello there');
    await pause(200);
    assert.equal(await evaluate(`document.querySelector('.izk-chat-composer button[aria-label="Type on my PC"]').disabled`), false, 'typing readies the composer Type key');
    await clickSel('.izk-chat-composer button[aria-label="Type on my PC"]');
    await wait(`document.querySelector('.izk-chat-typed-note')?.getAttribute('data-tone') === 'warn'`);
    await setDraft('');

    // --- 6. Do on my PC replaces the reply with "On it" and leaves no second offer.
    await clickText('.izk-reply-row button', 'Do on my PC');
    await wait(`document.body.innerText.includes('On it — watch your screen.')`);
    const afterDo = await evaluate(`(() => ({ tools: document.querySelectorAll('.izk-reply-tools').length, text: document.body.innerText, stillOffered: [...document.querySelectorAll('button')].filter((b) => /Do on my PC|Yes, do it on my PC/.test(b.textContent)).length }))()`);
    assert.equal(afterDo.tools, 0, 'the reply options go away once Izuki is doing the task');
    assert.equal(afterDo.stillOffered, 0, 'no duplicate "Do it" offer appears after pressing Do on my PC');

    // --- 7. More menu: plain choices, keyboard moves, Escape returns to More, outside click closes.
    await seed(EMAIL, `document.querySelector('.izk-reply-tools')`);
    await size(1280, 900); await pause(300);
    await clickText('.izk-reply-row button', 'More');
    await wait(`document.querySelector('[role="menu"]')`);
    const menu = await evaluate(`(() => { const m = document.querySelector('[role="menu"]'); const r = m.getBoundingClientRect(); const host = m.closest('.izk-reply-tools').getBoundingClientRect(); const more = document.querySelector('.izk-mode-chip') && document.querySelector('.izk-reply-row button[aria-haspopup="menu"]'); return { items: [...m.querySelectorAll('[role="menuitem"]')].map((b) => b.textContent.replace(/\\s+/g, ' ').trim()), focused: document.activeElement?.textContent?.replace(/\\s+/g, ' ').trim(), expanded: more.getAttribute('aria-expanded'), below: Math.round(r.top - host.bottom), inView: r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth, clipped: m.scrollHeight > m.clientHeight }; })()`);
    assert.deepEqual(menu.items, ['Make it shorter', 'Explain it simpler', 'Tell me more', 'Translate reply…', 'Save to Notes', 'Share reply'], 'More lists plain, useful choices');
    assert.equal(menu.focused, 'Make it shorter', 'opening More lands on the first choice');
    assert.equal(menu.expanded, 'true', 'More says it is open');
    assert.ok(menu.below >= 4, 'the menu opens below More when there is room');
    assert.ok(menu.inView && !menu.clipped, 'the menu is whole and inside the window');
    await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
    await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
    await pause(160);
    assert.equal(await evaluate(`document.activeElement?.textContent?.trim()`), 'Explain it simpler', 'Arrow Down moves to the next choice');
    await press('End', 'End', 35);
    assert.equal(await evaluate(`document.activeElement?.textContent?.trim()`), 'Share reply', 'End jumps to the last choice');
    await press('Home', 'Home', 36);
    assert.equal(await evaluate(`document.activeElement?.textContent?.trim()`), 'Make it shorter', 'Home jumps to the first choice');
    await press('Escape', 'Escape', 27);
    assert.equal(await evaluate(`document.querySelectorAll('[role="menu"]').length`), 0, 'Escape closes the menu');
    assert.equal(await evaluate(`document.activeElement?.textContent?.replace(/\\s+/g, ' ').trim()`), 'More', 'Escape puts focus back on More');
    assert.equal(await evaluate(`document.querySelector('.izk-reply-row button[aria-haspopup="menu"]').getAttribute('aria-expanded')`), 'false', 'More says it is closed');
    await clickText('.izk-reply-row button', 'More');
    await wait(`document.querySelector('[role="menu"]')`);
    await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: 900, y: 200, button: 'left', buttons: 1, clickCount: 1 });
    await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 900, y: 200, button: 'left', buttons: 0, clickCount: 1 });
    await pause(200);
    assert.equal(await evaluate(`document.querySelectorAll('[role="menu"]').length`), 0, 'clicking away closes the menu');

    // --- 8. Translate: inline form with Cancel, Escape and a plain request.
    await clickText('.izk-reply-row button', 'More');
    await wait(`document.querySelector('[role="menu"]')`);
    await clickText('[role="menuitem"]', 'Translate reply…');
    await wait(`document.querySelector('.izk-reply-translate')`);
    const form = await evaluate(`(() => { const f = document.querySelector('.izk-reply-translate'); const i = f.querySelector('input'); return { placeholder: i.placeholder, label: i.getAttribute('aria-label'), disabled: f.querySelector('button[type="submit"]').disabled, buttons: [...f.querySelectorAll('button')].map((b) => b.textContent.trim()) }; })()`);
    assert.equal(form.placeholder, 'Language, e.g. Spanish', 'Translate asks for a language plainly');
    assert.match(form.label, /translate this reply/i, 'Translate input is named for screen readers');
    assert.deepEqual(form.buttons, ['Translate', 'Cancel'], 'Translate has Translate and Cancel buttons');
    assert.equal(form.disabled, true, 'Translate waits for a language');
    await clickText('.izk-reply-translate button', 'Cancel');
    assert.equal(await evaluate(`document.querySelectorAll('.izk-reply-translate').length`), 0, 'Cancel closes the Translate form');
    assert.equal(await evaluate(`document.activeElement?.textContent?.replace(/\\s+/g, ' ').trim()`), 'More', 'Cancel puts focus back on More');
    await clickText('.izk-reply-row button', 'More');
    await wait(`document.querySelector('[role="menu"]')`);
    await clickText('[role="menuitem"]', 'Translate reply…');
    await wait(`document.querySelector('.izk-reply-translate')`);
    await press('Escape', 'Escape', 27);
    assert.equal(await evaluate(`document.querySelectorAll('.izk-reply-translate').length`), 0, 'Escape closes the Translate form');
    assert.equal(await evaluate(`document.activeElement?.textContent?.replace(/\\s+/g, ' ').trim()`), 'More', 'Escape returns focus to More from Translate');
    await clickText('.izk-reply-row button', 'More');
    await wait(`document.querySelector('[role="menu"]')`);
    await clickText('[role="menuitem"]', 'Translate reply…');
    await wait(`document.querySelector('.izk-reply-translate')`);
    await evaluate(`(() => { const el = document.querySelector('.izk-reply-input'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, 'Spanish'); el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await pause(200);
    assert.equal(await evaluate(`document.querySelector('.izk-reply-translate button[type="submit"]').disabled`), false, 'typing a language readies Translate');
    await clickSel('.izk-reply-translate button[type="submit"]');
    await wait(`[...document.querySelectorAll('.nova-content *')].some((e) => e.children.length === 0 && e.textContent.trim() === 'Translate this reply into Spanish.')`);
    assert.equal(await evaluate(`document.querySelectorAll('.izk-reply-translate').length`), 0, 'sending closes the Translate form');

    // --- 9. Save to Notes and Share reply tell the truth when they fail or fall back.
    await seed(EMAIL, `document.querySelector('.izk-reply-tools')`);
    await clickText('.izk-reply-row button', 'More');
    await wait(`document.querySelector('[role="menu"]')`);
    await clickText('[role="menuitem"]', 'Save to Notes');
    await wait(`document.querySelector('.izk-reply-status')`);
    const saved = await evaluate(`(() => { const s = document.querySelector('.izk-reply-status'); return { text: s.textContent.trim(), bad: s.classList.contains('is-bad'), color: getComputedStyle(s).color }; })()`);
    assert.match(saved.text, /couldn't save to notes/i, 'a failed Notes save says plainly what happened');
    assert.equal(saved.bad, true, 'a failed Notes save wears the warning tone');
    await evaluate(`window.__copied = ''`);
    await clickText('.izk-reply-row button', 'More');
    await wait(`document.querySelector('[role="menu"]')`);
    await clickText('[role="menuitem"]', 'Share reply');
    await wait(`[...document.querySelectorAll('.izk-reply-status')].some((s) => s.textContent.includes('Copied to share'))`);
    assert.equal(await evaluate(`window.__copied`), REPLY_TEXT, 'Share reply copies the reply when there is no share sheet');
    const shared = await evaluate(`(() => { const s = [...document.querySelectorAll('.izk-reply-status')].pop(); return { text: s.textContent.trim(), bad: s.classList.contains('is-bad') }; })()`);
    assert.equal(shared.bad, false, 'a successful share/copy wears the calm tone');

    // --- 10. Follow-up questions from More are really sent.
    await seed(EMAIL, `document.querySelector('.izk-reply-tools')`);
    await clickText('.izk-reply-row button', 'More');
    await wait(`document.querySelector('[role="menu"]')`);
    await clickText('[role="menuitem"]', 'Tell me more');
    await wait(`[...document.querySelectorAll('.nova-content *')].some((e) => e.children.length === 0 && e.textContent.trim() === 'Tell me more about that.')`);
    assert.equal(await evaluate(`document.querySelectorAll('[role="menu"]').length`), 0, 'picking a More choice closes the menu');

    // --- 11. The "needs your PC" prompt shows only the one clear Yes button, and pressing it ends the offer.
    await seed([
      { role: 'user', content: 'Clean up my Downloads folder' },
      { role: 'assistant', content: 'That one needs your PC — want me to do it?', screen: true },
    ], `document.querySelector('.izk-btn-primary')`);
    const screen = await evaluate(`(() => { const p = [...document.querySelectorAll('.izk-btn-primary')].find((b) => /Yes, do it/.test(b.textContent)); return { yes: p ? { text: p.textContent.replace(/\\s+/g, ' ').trim(), title: p.title, disabled: p.disabled, h: Math.round(p.getBoundingClientRect().height) } : null, tools: document.querySelectorAll('.izk-reply-tools').length, extra: [...document.querySelectorAll('button')].filter((b) => /Do on my PC|Type on my PC|Copy this reply/.test(b.textContent + ' ' + b.title)).length }; })()`);
    assert.ok(screen.yes, 'the needs-your-PC reply offers one clear "Yes, do it on my PC" button');
    assert.equal(screen.yes.text, 'Yes, do it on my PC', 'the screen prompt button says what pressing it does');
    assert.ok(screen.yes.title.length > 15, 'the screen prompt explains what happens next');
    assert.ok(screen.yes.h >= 26, 'the screen prompt button is a readable key');
    assert.equal(screen.tools, 0, 'the needs-your-PC reply does not stack a second row of options');
    assert.equal(screen.extra, 0, 'no duplicate Do / Type / Copy offers sit under the screen prompt');
    await clickSel('.izk-btn-primary');
    await wait(`document.body.innerText.includes('On it — watch your screen.')`);
    const afterYes = await evaluate(`(() => ({ tools: document.querySelectorAll('.izk-reply-tools').length, yes: [...document.querySelectorAll('button')].filter((b) => /Yes, do it on my PC|Do on my PC/.test(b.textContent)).length, text: document.body.innerText.includes('On it — watch your screen.') }))()`);
    assert.equal(afterYes.yes, 0, 'pressing Yes removes the offer');
    assert.equal(afterYes.tools, 0, 'pressing Yes leaves no duplicate reply options');
    assert.equal(afterYes.text, true, 'pressing Yes replaces the reply with "On it — watch your screen."');
    await call('Page.reload', {}, 30000);
    await wait('document.body.innerText.length > 0'); await pause(900);
    for (let i = 0; i < 6; i++) {
      const close = await evaluate(`document.querySelectorAll('button[aria-label="Close"]').length`);
      if (!close) break;
      await evaluate(`document.querySelectorAll('button[aria-label="Close"]').forEach((b) => b.click())`);
      await press('Escape', 'Escape', 27);
      await pause(400);
    }
    await evaluate(`[...document.querySelectorAll('.nova-dock-btn')].find((b) => b.title === 'Talk')?.click()`);
    await wait(`document.querySelector('.izk-chat-composer textarea')`); await pause(600);
    const reloaded = await evaluate(`(() => ({ text: document.body.innerText.includes('On it — watch your screen.'), tools: document.querySelectorAll('.izk-reply-tools').length, offers: [...document.querySelectorAll('button')].filter((b) => /Yes, do it on my PC|Do on my PC/.test(b.textContent)).length }))()`);
    assert.equal(reloaded.text, true, 'the "On it" state survives a reload');
    assert.equal(reloaded.offers, 0, 'a reload does not bring the Yes offer back');
    assert.equal(reloaded.tools, 0, 'a reload does not bring duplicate reply options back');
    // An old "needs your PC" reply is closed once the chat moves on.
    await seed([
      { role: 'user', content: 'Clean up my Downloads folder' },
      { role: 'assistant', content: 'That one needs your PC — want me to do it?', screen: true },
      { role: 'user', content: 'Thanks, what else?' },
      { role: 'assistant', content: 'You could empty your Recycle Bin next.' },
    ], `document.querySelector('.izk-reply-tools')`);
    const stale = await evaluate(`(() => ({ yes: [...document.querySelectorAll('button')].filter((b) => b.textContent.includes('Yes, do it on my PC')).length, closed: document.body.innerText.includes('This offer is closed'), tools: document.querySelectorAll('.izk-reply-tools').length, labels: [...document.querySelectorAll('.izk-reply-row button')].map((b) => b.textContent.replace(/\\s+/g, ' ').trim()) }))()`);
    assert.equal(stale.yes, 0, 'an old needs-your-PC reply no longer offers a live Yes button');
    assert.equal(stale.closed, true, 'an old needs-your-PC reply says the offer is closed');
    assert.equal(stale.tools, 1, 'only the newest reply has reply options');
    assert.deepEqual(stale.labels, wantLabels, 'the newest reply keeps its full plain options');

    // --- 12. Composer chips work: Ask first ↔ Auto-run, Research, Code.
    await seed(EMAIL, `document.querySelector('.izk-reply-tools')`);
    const chip = (label) => `[...document.querySelectorAll('.izk-mode-chip')].find((b) => b.textContent.replace(/\\s+/g, ' ').trim() === ${JSON.stringify(label)})`;
    assert.equal(await evaluate(`${chip('Ask first')}?.getAttribute('aria-pressed')`), 'false', 'Ask first rests off (asking first is on)');
    await clickSel('.izk-mode-chip', 0);
    await wait(`${chip('Auto-run')}?.getAttribute('aria-pressed') === 'true'`);
    assert.ok(await evaluate(`${chip('Auto-run')}.title.includes('run straight away')`), 'Auto-run explains it runs straight away');
    await clickSel('.izk-mode-chip', 0);
    await wait(`${chip('Ask first')}?.getAttribute('aria-pressed') === 'false'`);
    await clickText('.izk-mode-chip', 'Research');
    await wait(`document.querySelector('.izk-chat-composer textarea').placeholder === 'What should I research?'`);
    assert.equal(await evaluate(`localStorage.getItem('izk.chatDeep')`), '1', 'Research remembers it is on');
    assert.equal(await evaluate(`${chip('Research')}.getAttribute('aria-pressed')`), 'true', 'Research shows it is on');
    await clickText('.izk-mode-chip', 'Research');
    await wait(`document.querySelector('.izk-chat-composer textarea').placeholder === 'Message Izuki'`);
    assert.equal(await evaluate(`localStorage.getItem('izk.chatDeep')`), '0', 'turning Research off is remembered');
    await clickText('.izk-mode-chip', 'Code');
    await wait(`document.querySelector('.izk-mode-chip.is-project')`);
    const projectChip = await evaluate(`(() => { const b = document.querySelector('.izk-mode-chip.is-project'); return { text: b.textContent.replace(/\\s+/g, ' ').trim(), title: b.title }; })()`);
    assert.match(projectChip.text, /Pick a project…/, 'Coding mode asks you to pick a project');
    assert.match(projectChip.title, /project folder/i, 'the project chip explains itself');
    assert.equal(await evaluate(`${chip('Code')}.getAttribute('aria-pressed')`), 'true', 'Code shows it is on');
    await clickText('.izk-mode-chip', 'Code');
    await wait(`!document.querySelector('.izk-mode-chip.is-project')`);
    assert.equal(await evaluate(`localStorage.getItem('izk.chatCode')`), '0', 'turning Code off is remembered');

    // --- 13. Near the bottom of a long chat, More opens upward and stays whole.
    const longChat = [];
    for (let i = 0; i < 7; i++) {
      longChat.push({ role: 'user', content: `Question ${i + 1}: tell me something useful` });
      longChat.push({ role: 'assistant', content: `Answer ${i + 1}: here is a few lines of helpful words so the chat fills the window.\n\nLine two of the answer.\nLine three of the answer.` });
    }
    await seed(longChat, `document.querySelectorAll('.izk-reply-tools').length > 0`);
    await size(1280, 640); await pause(400);
    const scrolled = await evaluate(`(() => { const t = [...document.querySelectorAll('.izk-reply-tools')].pop(); let el = t.parentElement; while (el) { const s = getComputedStyle(el); if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 8) break; el = el.parentElement; } if (!el) return null; el.scrollTop = el.scrollHeight; return { sh: el.scrollHeight, ch: el.clientHeight }; })()`);
    assert.ok(scrolled, 'a long chat scrolls');
    await pause(500);
    const gap = await evaluate(`(() => { const t = [...document.querySelectorAll('.izk-reply-tools')].pop(); const b = t.querySelector('button[aria-haspopup="menu"]'); const r = b.getBoundingClientRect(); return { gap: innerHeight - r.bottom, inView: r.top >= 0 && r.bottom <= innerHeight }; })()`);
    assert.ok(gap.inView, 'the last reply options are visible after scrolling to the bottom');
    assert.ok(gap.gap < 270, `the test window puts More near the bottom (gap ${Math.round(gap.gap)})`);
    await evaluate(`(() => { const t = [...document.querySelectorAll('.izk-reply-tools')].pop(); t.querySelector('button[aria-haspopup="menu"]').click(); })()`);
    await wait(`document.querySelector('[role="menu"]')`);
    await pause(250);
    const up = await evaluate(`(() => { const m = document.querySelector('[role="menu"]'); const t = [...document.querySelectorAll('.izk-reply-tools')].pop(); const b = t.querySelector('button[aria-haspopup="menu"]'); const mr = m.getBoundingClientRect(), br = b.getBoundingClientRect(), host = t.getBoundingClientRect(); return { menuBottom: Math.round(mr.bottom), hostTop: Math.round(host.top), btnTop: Math.round(br.top), top: Math.round(mr.top), left: Math.round(mr.left), right: Math.round(mr.right), inView: mr.top >= 0 && mr.bottom <= innerHeight && mr.left >= 0 && mr.right <= innerWidth, items: m.querySelectorAll('[role="menuitem"]').length }; })()`);
    assert.ok(up.menuBottom <= up.btnTop, `near the bottom More opens upward (menu bottom ${up.menuBottom}, More top ${up.btnTop})`);
    assert.ok(up.inView && up.items === 6, 'the upward menu is whole and inside the window');

    console.log('chat-options-check: reply labels, wrapping and menu fit at 1280/760/460, copy + fallback + failure, visible 24px user copy, read aloud, type note, do on PC + reload, More menu keyboard/translate focus/notes/share, closed stale screen offer, composer chips and upward menu pass.');
  } finally {
    try { ws?.close(); } catch {}
    try { browser?.kill(); } catch {}
    try { staticServer?.close(); } catch {}
    if (profile) { try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} }
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
