// PC tabs: the sub-tab deck, the left dock and the one-row section rail.
// Runs the real built app (dist/) in headless Chrome. It serves dist/ itself,
// so no preview server is needed; IZUKI_HOME_ORIGIN points it at one instead.
//   npm run -s build && node tools/tabs-check.mjs
// Shots go to IZUKI_SHOTS when set.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
let origin = process.env.IZUKI_HOME_ORIGIN || '';
let staticServer;
const out = process.env.IZUKI_SHOTS || '';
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
const wait = async (expression, timeout = 12000) => {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    try { if (await evaluate(`Boolean(${expression})`)) return; } catch { /* still drawing */ }
    await pause(120);
  }
  throw Error(`Timed out: ${expression}`);
};
const size = (w, h) => call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
const shot = async (name) => {
  if (!out) return;
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
};
const press = async (key, code, vk) => {
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  await pause(160);
};
const pressAlt = async (key, code, vk) => {
  for (const type of ['keyDown', 'keyUp']) await call('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: 1 });
  await pause(420);
};
const waitTab = (label) =>
  wait(`document.querySelector('.nova-subnav button[aria-selected="true"] .nova-tab-text')?.textContent?.trim() === ${JSON.stringify(label)}`);
const clickDock = async (title) => {
  await evaluate(`[...document.querySelectorAll('.nova-dock-btn')].find((b) => b.title === ${JSON.stringify(title)})?.click()`);
  await pause(700);
};
const clickSub = async (label) => {
  await evaluate(`[...document.querySelectorAll('.nova-subnav button')].find((b) => b.querySelector('.nova-tab-text')?.textContent?.trim() === ${JSON.stringify(label)})?.click()`);
  await waitTab(label);
  await pause(450);
};
const noSideways = async (width) => {
  const scrollW = await evaluate('document.documentElement.scrollWidth');
  assert.ok(scrollW <= width, `no sideways page scroll at ${width} (got ${scrollW})`);
};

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
    profile = fs.mkdtempSync(path.join(root, '.work', 'tabs-check-browser-'));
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
    await pause(1300);
    for (let i = 0; i < 8; i++) {
      const state = await evaluate(`(() => ({ setup: document.body.innerText.includes('How should Izuki think?'), close: document.querySelectorAll('button[aria-label="Close"]').length }))()`);
      if (!state.setup && !state.close) break;
      await evaluate(`document.querySelectorAll('button[aria-label="Close"]').forEach((b) => b.click())`);
      await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await pause(450);
    }
    await pause(500);

    // --- home: the dock is clear, bigger and highlights the current place.
    assert.equal(await evaluate(`document.querySelectorAll('.nova-tabdeck').length`), 0, 'Draw has no sub-tab deck');
    assert.equal(await evaluate(`document.querySelectorAll('.nova-dock-btn').length`), 4, 'four places in the dock');
    const dockLook = await evaluate(`(() => {
      const active = document.querySelector('.nova-dock-btn[aria-current="page"]');
      const s = getComputedStyle(active);
      const r = active.getBoundingClientRect();
      return { title: active.title, bg: s.backgroundImage, color: s.color, w: r.width, h: r.height };
    })()`);
    assert.equal(dockLook.title, 'Draw', 'Draw is the current place on home');
    assert.match(dockLook.bg, /linear-gradient/, 'the current dock item wears the gradient');
    assert.ok(dockLook.w >= 44 && dockLook.h >= 44, `dock target is at least 44px (got ${dockLook.w}x${dockLook.h})`);
    const dockInfo = await evaluate(`(() => {
      const nav = document.querySelector('.nova-dock');
      const mark = nav.querySelector('.nova-dock-mark');
      const btn = nav.querySelector('.nova-dock-btn[aria-current="page"]');
      const mk = mark.getBoundingClientRect(), br = btn.getBoundingClientRect();
      return { aligned: Math.abs(mk.top - br.top) <= 1 && Math.abs(mk.height - br.height) <= 1 && mk.left < br.left, shortcut: btn.getAttribute('aria-keyshortcuts') };
    })()`);
    assert.ok(dockInfo.aligned, 'the dock marker sits beside the current place');
    assert.equal(dockInfo.shortcut, 'Alt+1', 'Draw names its keyboard shortcut');
    const dockBox = await evaluate(`(() => { const r = document.querySelector('.nova-dock').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + 40 }; })()`);
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: dockBox.x, y: dockBox.y });
    await pause(700);
    const hoverW = await evaluate(`document.querySelector('.nova-dock-btn').getBoundingClientRect().width`);
    assert.ok(hoverW >= 110, `reaching for the dock opens its labels (got ${hoverW})`);
    const dockHover = await evaluate(`(() => {
      const nav = document.querySelector('.nova-dock');
      const key = nav.querySelector('.nova-dock-key');
      const label = nav.querySelector('.nova-dock-label');
      return { keys: [...nav.querySelectorAll('.nova-dock-key')].map((x) => x.textContent.trim()), keyOpacity: getComputedStyle(key).opacity, labelOpacity: getComputedStyle(label).opacity };
    })()`);
    assert.deepEqual(dockHover.keys, ['Alt 1', 'Alt 2', 'Alt 3', 'Alt 4'], 'each dock item shows its shortcut key');
    assert.equal(dockHover.keyOpacity, '1', 'reaching for the dock shows the shortcut keys');
    assert.equal(dockHover.labelOpacity, '1', 'reaching for the dock shows its labels');
    await shot('tabs-dock-hover-1280');
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 900, y: 520 });
    await pause(650);
    await shot('tabs-home-1280');
    await noSideways(1280);

    // --- quick-start deck: five command keys in one glass rail, with a heading.
    const deck = await evaluate(`(() => {
      const cards = [...document.querySelectorAll('.nova-ask .izk-starters .izk-starter')];
      const shell = document.querySelector('.nova-ask .nova-starters');
      const head = document.querySelector('.nova-ask .nova-starters-title');
      const s = shell ? getComputedStyle(shell) : null;
      const iconBg = (i) => { const el = cards[i]?.querySelector('.izk-starter-icon'); return el ? getComputedStyle(el).backgroundImage : ''; };
      return {
        n: cards.length,
        labels: cards.map((b) => b.querySelector('b')?.textContent?.trim()),
        keys: cards.map((b) => b.getAttribute('data-starter')),
        head: head?.textContent?.trim(),
        shellRadius: s ? parseFloat(s.borderTopLeftRadius) : 0,
        shellBorder: s ? s.borderTopWidth : '',
        firstBg: iconBg(0),
        secondBg: iconBg(1),
        ideas: cards.filter((b) => b.getAttribute('aria-expanded') !== null).map((b) => b.getAttribute('data-starter')),
        go: cards.map((b) => !!b.querySelector('.izk-starter-go svg')),
        h: cards[0]?.getBoundingClientRect().height || 0,
        inside: cards.every((b) => { const r = b.getBoundingClientRect(); return r.left >= -0.5 && r.right <= innerWidth + 0.5; }),
      };
    })()`);
    assert.equal(deck.n, 5, 'five quick-start keys');
    assert.deepEqual(deck.labels, ['Use my PC', 'Create', 'Research', 'Build', 'Learn'], 'the keys keep their names in order');
    assert.deepEqual(deck.keys, ['use-my-pc', 'create', 'research', 'build', 'learn'], 'each key has its own style hook');
    assert.match(deck.head || '', /Quick start/i, 'the deck has a small heading');
    assert.ok(deck.shellRadius >= 14 && deck.shellBorder === '1px', 'the keys sit in one glass rail');
    assert.match(deck.firstBg, /linear-gradient\(125deg/, 'Use my PC wears the gradient icon badge first');
    assert.doesNotMatch(deck.secondBg, /linear-gradient\(125deg/, 'the other badges wait in glass until reached');
    assert.deepEqual(deck.ideas, ['create', 'learn'], 'Create and Learn show they open a list');
    assert.ok(deck.go.every(Boolean), 'every key shows a clear next arrow');
    assert.ok(deck.h >= 88, `each key is easy to hit (got ${deck.h}px)`);
    assert.ok(deck.inside, 'every key stays inside the window at 1280');
    await shot('tabs-home-starters-1280');

    // Create opens its ideas in a glass tray; Escape closes it and returns focus.
    await evaluate(`document.querySelector('.izk-starter[data-starter="create"]')?.click()`);
    await wait(`document.querySelector('[aria-label="Create: things to do now"]')`);
    await pause(300);
    const ideas = await evaluate(`(() => {
      const tray = document.querySelector('.nova-ideas');
      const card = document.querySelector('.izk-starter[data-starter="create"]');
      const btns = [...tray.querySelectorAll('button')];
      const s = getComputedStyle(tray);
      const arrow = card.querySelector('.izk-starter-go svg');
      return {
        label: tray.getAttribute('aria-label'),
        title: tray.querySelector('.nova-ideas-label')?.textContent?.trim(),
        expanded: card.getAttribute('aria-expanded'),
        count: btns.length,
        text: btns.map((b) => b.innerText.trim()),
        radius: parseFloat(s.borderTopLeftRadius),
        border: s.borderTopWidth,
        arrowTransform: arrow ? getComputedStyle(arrow).transform : '',
      };
    })()`);
    assert.equal(ideas.label, 'Create: things to do now');
    assert.match(ideas.title || '', /Create/i, 'the tray names what opened it');
    assert.equal(ideas.expanded, 'true', 'the open key says it is open');
    assert.ok(ideas.count >= 4 && ideas.text.some((t) => t.includes('Slides')), 'the tray lists real things to make');
    assert.ok(ideas.radius >= 12 && ideas.border === '1px', 'the ideas sit in a glass tray');
    assert.notEqual(ideas.arrowTransform, 'none', 'the open key turns its chevron');
    await shot('tabs-home-ideas-1280');
    await evaluate(`[...document.querySelectorAll('.nova-ideas button')].find((b) => b.innerText.includes('Slides'))?.focus()`);
    await press('Escape', 'Escape', 27);
    await wait(`!document.querySelector('.nova-ideas')`);
    await pause(250);
    assert.equal(await evaluate(`document.activeElement?.getAttribute('data-starter')`), 'create', 'Escape closes the tray and returns focus to Create');
    // An idea fills the sentence (no send) and the deck steps aside while there are words.
    await evaluate(`document.querySelector('.izk-starter[data-starter="create"]')?.click()`);
    await wait(`document.querySelector('[aria-label="Create: things to do now"]')`);
    await evaluate(`[...document.querySelectorAll('.nova-ideas button')].find((b) => b.innerText.includes('Slides'))?.click()`);
    await pause(250);
    assert.equal(await evaluate(`document.querySelector('#draw-command-input')?.value`), 'Make a PowerPoint about ', 'picking an idea fills the sentence');
    assert.equal(await evaluate(`document.querySelectorAll('.nova-ask .izk-starters').length + document.querySelectorAll('.nova-ideas').length`), 0, 'typing hides the deck and the tray');
    const clearCmd = `(() => { const el = document.querySelector('#draw-command-input'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, ''); el.dispatchEvent(new Event('input', { bubbles: true })); })()`;
    await evaluate(clearCmd);
    await wait(`document.querySelectorAll('.nova-ask .izk-starters .izk-starter').length === 5`);
    // A plain key fills its sentence and focuses the box.
    await evaluate(`document.querySelector('.izk-starter[data-starter="use-my-pc"]')?.click()`);
    await pause(250);
    assert.equal(await evaluate(`document.querySelector('#draw-command-input')?.value`), 'Open ', 'Use my PC fills "Open "');
    assert.equal(await evaluate(`document.activeElement?.id`), 'draw-command-input', 'a picked key puts the cursor in the box');
    await evaluate(clearCmd);
    await wait(`document.querySelectorAll('.nova-ask .izk-starters .izk-starter').length === 5`);
    await noSideways(1280);

    // --- the mic: a real button beside Send that lets you talk instead of type.
    const mic = await evaluate(`(() => {
      const b = document.querySelector('.nova-ask .izk-command-dock button[aria-label="Speak instead"]');
      if (!b) return null;
      const s = getComputedStyle(b);
      const r = b.getBoundingClientRect();
      const send = document.querySelector('.nova-ask .izk-command-dock button[type="submit"]').getBoundingClientRect();
      return { type: b.getAttribute('type'), pressed: b.getAttribute('aria-pressed'), w: r.width, h: r.height, beforeSend: r.left < send.left, icon: !!b.querySelector('svg'), title: b.getAttribute('title') || '' };
    })()`);
    assert.ok(mic, 'the ask bar has a mic button');
    assert.equal(mic.type, 'button', 'the mic does not submit the form');
    assert.equal(mic.pressed, 'false', 'the mic starts off');
    assert.ok(mic.w >= 40 && mic.h >= 40, `the mic target is easy to hit (got ${mic.w}x${mic.h})`);
    assert.ok(mic.beforeSend, 'the mic sits beside Send');
    assert.ok(mic.icon, 'the mic shows a microphone');
    assert.match(mic.title, /Speak instead/i, 'the mic says what it does');
    await shot('tabs-home-mic-1280');
    // Refuse the mic the way Windows does; the bar says why, plainly, and
    // returns to rest without touching the words already in the box.
    await evaluate(`(() => { window.__micReal = navigator.mediaDevices?.getUserMedia ? navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices) : null; if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError')); })()`);
    await evaluate(`(() => { const el = document.querySelector('#draw-command-input'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, 'Open '); el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await pause(150);
    await evaluate(`document.querySelector('.nova-ask .izk-command-dock button[aria-label="Speak instead"]')?.click()`);
    let micNote = null;
    for (let i = 0; i < 40; i++) {
      micNote = await evaluate(`(() => { const n = document.querySelector('.nova-ask .nova-mic-note'); if (!n) return null; return { text: n.textContent.replace(/\\s+/g, ' ').trim(), tone: n.getAttribute('data-tone'), role: n.getAttribute('role'), status: document.querySelector('#draw-command > [role="status"]')?.textContent?.trim() || '', pressed: document.querySelector('.nova-ask button[aria-label="Speak instead"]')?.getAttribute('aria-pressed'), value: document.querySelector('#draw-command-input')?.value }; })()`);
      if (micNote && /microphone/i.test(micNote.status)) break;
      await pause(150);
    }
    assert.ok(micNote && /microphone/i.test(micNote.text), `a mic that cannot open says why (got ${JSON.stringify(micNote)})`);
    assert.equal(micNote.role, null, 'the visible note is not its own live region');
    assert.match(micNote.status, /microphone/i, 'the microphone message is announced politely once');
    assert.equal(micNote.tone, 'error', 'the microphone note is marked as a problem');
    assert.equal(micNote.pressed, 'false', 'the mic returns to rest after it cannot open');
    assert.equal(micNote.value, 'Open ', 'a refused mic leaves the typed words alone');
    await shot('tabs-home-mic-note-1280');
    await evaluate(`document.querySelector('.nova-mic-dismiss')?.click()`);
    await pause(250);
    assert.equal(await evaluate(`!!document.querySelector('.nova-mic-note')`), false, 'the microphone note can be put away');
    const clearCmd2 = `(() => { const el = document.querySelector('#draw-command-input'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, ''); el.dispatchEvent(new Event('input', { bubbles: true })); })()`;
    await evaluate(clearCmd2);
    await wait(`document.querySelectorAll('.nova-ask .izk-starters .izk-starter').length === 5`);

    // --- a fake live microphone: listening, real level bars, Esc cancel, a
    // starter tap ending the mic without losing the sentence, and the calm
    // "Didn't hear anything" note when a listen stops empty.
    await evaluate(`(() => {
      window.__micMode = 'silent';
      window.__micCtx = [];
      window.__micDests = [];
      window.__micTone = (on) => {
        for (const d of window.__micDests) {
          if (!on || d.__toned) continue;
          d.__toned = true;
          const ctx = d.context;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.value = 210;
          gain.gain.value = 0.12;
          osc.connect(gain);
          gain.connect(d);
          osc.start();
          if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
        }
      };
      window.__micStub = async () => {
        const ctx = new AudioContext();
        window.__micCtx.push(ctx);
        const dest = ctx.createMediaStreamDestination();
        window.__micDests.push(dest);
        if (window.__micMode === 'tone') window.__micTone(true);
        await ctx.resume().catch(() => undefined);
        return dest.stream;
      };
      navigator.mediaDevices.getUserMedia = window.__micStub;
    })()`);
    const micAt = () => evaluate(`(() => { const b = document.querySelector('.nova-ask .izk-command-dock button[aria-label="Speak instead"], .nova-ask .izk-command-dock button[aria-label="Cancel writing down"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    const realClick = async (pt) => {
      await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', buttons: 1, clickCount: 1 });
      await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', buttons: 0, clickCount: 1 });
      await pause(220);
    };
    const readMicUi = () => evaluate(`(() => {
      const b = document.querySelector('.nova-ask .izk-command-dock button[aria-label="Speak instead"], .nova-ask .izk-command-dock button[aria-label="Cancel writing down"]');
      const note = document.querySelector('.nova-ask .nova-mic-note');
      const bars = b ? b.querySelector('.izk-mic-bars') : null;
      return {
        label: b ? b.getAttribute('aria-label') : '',
        pressed: b ? b.getAttribute('aria-pressed') : '',
        bars: bars ? bars.querySelectorAll('i').length : 0,
        scale: bars ? parseFloat(bars.style.getPropertyValue('--mic-scale') || '0') : 0,
        note: note ? note.textContent.replace(/\\s+/g, ' ').trim() : '',
        tone: note ? note.getAttribute('data-tone') : '',
        role: note ? note.getAttribute('role') : null,
        hint: note && note.querySelector('.nova-mic-hint') ? note.querySelector('.nova-mic-hint').textContent.trim() : '',
        status: document.querySelector('#draw-command > [role="status"]')?.textContent?.trim() || '',
        placeholder: document.querySelector('#draw-command-input')?.getAttribute('placeholder') || '',
        value: document.querySelector('#draw-command-input')?.value ?? '',
        focus: document.activeElement ? (document.activeElement.id || document.activeElement.getAttribute('data-starter') || document.activeElement.tagName) : '',
      };
    })()`);
    // 1) A listen that stops with nothing heard says so, calmly.
    await realClick(await micAt());
    await wait(`document.querySelector('.nova-ask button[aria-label="Speak instead"]')?.getAttribute('aria-pressed') === 'true'`, 6000);
    await pause(400);
    const quietLive = await readMicUi();
    assert.equal(quietLive.pressed, 'true', 'the fake mic starts listening');
    assert.equal(quietLive.tone, 'live', 'the note shows the live listening state');
    assert.equal(quietLive.role, null, 'the visible note is not a live region of its own');
    assert.equal(quietLive.status, 'Listening. Speak now.', 'screen readers hear one calm listening line');
    assert.equal(quietLive.placeholder, 'Listening… speak now', 'the box says the mic is listening');
    assert.match(quietLive.hint, /Esc/i, 'the note says how to stop');
    assert.equal(quietLive.bars, 4, 'the mic button shows four live bars');
    await realClick(await micAt());
    await wait(`/Didn't hear anything/.test(document.querySelector('.nova-ask .nova-mic-note')?.textContent || '')`, 5000);
    const quietStop = await readMicUi();
    assert.equal(quietStop.pressed, 'false', 'stopping an empty listen returns the mic to rest');
    assert.equal(quietStop.tone, 'notice', 'the empty-listen note is a calm notice, not an error');
    assert.match(quietStop.status, /Didn't hear anything/, 'screen readers hear the empty-listen note');
    assert.equal(quietStop.value, '', 'an empty listen adds no words');
    assert.equal(quietStop.bars, 0, 'the bars go back to the microphone icon');
    await evaluate(`document.querySelector('.nova-mic-dismiss')?.click()`);
    await pause(200);
    assert.equal(await evaluate(`!!document.querySelector('.nova-ask .nova-mic-note')`), false, 'the empty-listen note can be put away');

    // 2) Give the same (still open) fake mic a tone: real level moves the bars.
    await evaluate(`window.__micMode = 'tone'; window.__micTone(true)`);
    await realClick(await micAt());
    await wait(`document.querySelector('.nova-ask button[aria-label="Speak instead"]')?.getAttribute('aria-pressed') === 'true'`, 6000);
    let loud = await readMicUi();
    for (let i = 0; i < 30 && loud.scale <= 0.4; i++) {
      await pause(150);
      loud = await readMicUi();
    }
    assert.ok(loud.scale > 0.4, `real microphone loudness moves the bars (got --mic-scale ${loud.scale})`);
    assert.equal(loud.tone, 'live', 'the live note stays while a tone is heard');
    // Esc stops listening at once and leaves the box as it was.
    await press('Escape', 'Escape', 27);
    await pause(300);
    const afterEsc = await readMicUi();
    assert.equal(afterEsc.pressed, 'false', 'Esc stops listening');
    assert.equal(afterEsc.note, '', 'Esc puts the listening note away');
    assert.equal(afterEsc.value, '', 'Esc adds no words');
    assert.equal(afterEsc.status, '', 'Esc clears the screen-reader status line');

    // 3) Tapping a starter while the mic is on stops the mic and keeps the sentence.
    await realClick(await micAt());
    await wait(`document.querySelector('.nova-ask button[aria-label="Speak instead"]')?.getAttribute('aria-pressed') === 'true'`, 6000);
    await pause(250);
    await evaluate(`document.querySelector('.izk-starter[data-starter="use-my-pc"]')?.click()`);
    await pause(900);
    const afterStarter = await readMicUi();
    assert.equal(afterStarter.pressed, 'false', 'tapping a starter stops the mic');
    assert.match(afterStarter.value, /^Open/, 'a starter tapped while listening keeps its sentence');
    assert.equal(afterStarter.note, '', 'no stale microphone note stays after a starter tap');
    assert.equal(afterStarter.focus, 'draw-command-input', 'the starter puts the cursor in the box');
    await pause(500);
    assert.equal(await evaluate(`document.querySelector('#draw-command-input')?.value`), 'Open ', 'later speech never overwrites a starter sentence');
    await evaluate(clearCmd2);
    await wait(`document.querySelectorAll('.nova-ask .izk-starters .izk-starter').length === 5`);

    // 4) A starter that opens ideas also stops the mic first, so the tray stays open.
    await realClick(await micAt());
    await wait(`document.querySelector('.nova-ask button[aria-label="Speak instead"]')?.getAttribute('aria-pressed') === 'true'`, 6000);
    await pause(250);
    await evaluate(`document.querySelector('.izk-starter[data-starter="create"]')?.click()`);
    await wait(`document.querySelector('.nova-ideas')`);
    const afterIdeasTap = await readMicUi();
    assert.equal(afterIdeasTap.pressed, 'false', 'tapping a starter with ideas stops the mic');
    assert.equal(afterIdeasTap.note, '', 'no stale microphone note stays while ideas are open');
    assert.ok(await evaluate(`!!document.querySelector('.nova-ideas')`), 'the ideas tray stays open after the mic stops');
    await press('Escape', 'Escape', 27);
    await wait(`!document.querySelector('.nova-ideas')`);
    await pause(300);
    assert.equal(await evaluate(`document.querySelector('#draw-command-input')?.value`), '', 'no speech lands in the box after ideas open');

    // Cleanup: close fake audio and put the real getUserMedia back.
    await evaluate(`(() => { for (const c of window.__micCtx || []) { try { c.close(); } catch { } } if (window.__micReal && navigator.mediaDevices) navigator.mediaDevices.getUserMedia = window.__micReal; })()`);
    await evaluate(clearCmd2);
    await wait(`document.querySelectorAll('.nova-ask .izk-starters .izk-starter').length === 5`);

    // --- Library: a real dock click opens it, and the labels fold back once the pointer leaves.
    const libraryDock = await evaluate(`(() => { const b = [...document.querySelectorAll('.nova-dock-btn')].find((x) => x.title === 'Library'); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: libraryDock.x, y: libraryDock.y, button: 'left', clickCount: 1 });
    await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: libraryDock.x, y: libraryDock.y, button: 'left', clickCount: 1 });
    await wait(`document.querySelectorAll('.nova-subnav button').length === 5`);
    await waitTab('Apps');
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 820, y: 520 });
    await pause(900);
    const folded = await evaluate(`(() => { const d = document.querySelector('.nova-dock'); const b = d.querySelector('.nova-dock-btn'); return { width: b.getBoundingClientRect().width, ring: d.matches(':has(:focus-visible)') }; })()`);
    assert.ok(folded.width <= 60, `dock labels fold back after a real click and moving away (got ${folded.width})`);
    assert.equal(folded.ring, false, 'a mouse click does not keep the dock in its keyboard-open state');
    const markNow = await evaluate(`(() => { const m = document.querySelector('.nova-dock-mark').getBoundingClientRect(); const b = document.querySelector('.nova-dock-btn[aria-current="page"]').getBoundingClientRect(); return { title: document.querySelector('.nova-dock-btn[aria-current="page"]')?.title, aligned: Math.abs(m.top - b.top) <= 1 && Math.abs(m.height - b.height) <= 1 }; })()`);
    assert.equal(markNow.title, 'Library', 'the dock marks Library as the current place');
    assert.ok(markNow.aligned, 'the dock marker slid down to the current place');
    // --- Library: five real tabs, a glass deck, and a sliding gradient pill.
    assert.deepEqual(
      await evaluate(`[...document.querySelectorAll('.nova-subnav button .nova-tab-text')].map((e) => e.textContent.trim())`),
      ['Apps', 'Notes', 'Files', 'Flows', 'Watchers'],
      'Library keeps its five tabs in order',
    );
    const deckLook = await evaluate(`(() => {
      const rail = document.querySelector('.nova-subnav');
      const btn = document.querySelector('.nova-subnav button');
      const thumb = document.querySelector('.nova-subthumb');
      const seal = document.querySelector('.nova-tabdeck-seal');
      const s = getComputedStyle(thumb);
      const sr = rail.getBoundingClientRect();
      const br = btn.getBoundingClientRect();
      return { thumbW: parseFloat(s.width), thumbOpacity: s.opacity, thumbBg: s.backgroundImage, btnH: br.height, railX: sr.x, railW: sr.width, sealW: seal.getBoundingClientRect().width, overflowX: getComputedStyle(rail).overflowX };
    })()`);
    assert.match(deckLook.thumbBg, /linear-gradient/, 'the picked tab sits on the gradient pill');
    assert.equal(deckLook.thumbOpacity, '1', 'the gradient pill is shown');
    assert.ok(deckLook.thumbW >= 60, `the picked tab pill has real width (got ${deckLook.thumbW})`);
    assert.ok(deckLook.btnH >= 32, `each tab is easy to hit (got ${deckLook.btnH}px high)`);
    assert.ok(deckLook.sealW >= 36, 'the place seal is drawn');
    assert.equal(deckLook.overflowX, 'auto', 'the tab rail scrolls sideways when needed');
    assert.ok(await evaluate(`!!document.querySelector('.nova-subthumb i')`), 'the picked tab pill carries a one-shot light sweep');
    await shot('tabs-library-apps-1280');

    // Arrow keys move through every tab and keep focus on the picked one.
    await evaluate(`document.querySelector('.nova-subnav button[aria-selected="true"]')?.focus()`);
    await press('ArrowRight', 'ArrowRight', 39);
    await waitTab('Notes');
    assert.equal(await evaluate('document.activeElement?.dataset?.tab'), 'notes', 'ArrowRight moves focus to Notes');
    await press('End', 'End', 35);
    await waitTab('Watchers');
    assert.equal(await evaluate('document.activeElement?.dataset?.tab'), 'watchers', 'End jumps to Watchers');
    await press('Home', 'Home', 36);
    await waitTab('Apps');
    assert.equal(await evaluate('document.activeElement?.dataset?.tab'), 'apps', 'Home returns to Apps');
    await evaluate('document.activeElement?.blur()');

    // Alt+. and Alt+, move between the current place's tabs (Alt+arrows too,
    // where the window sends those keys); Alt+1..4 jumps to a place.
    assert.equal(await evaluate(`document.querySelector('.nova-subnav')?.getAttribute('aria-keyshortcuts')`), 'Alt+, Alt+.', 'the tab deck names its shortcuts');
    await pressAlt('.', 'Period', 190);
    await waitTab('Notes');
    await pressAlt(',', 'Comma', 188);
    await waitTab('Apps');
    await pressAlt('ArrowRight', 'ArrowRight', 39);
    await waitTab('Notes');
    await pressAlt('ArrowLeft', 'ArrowLeft', 37);
    await waitTab('Apps');
    // Alt stays out of a typing box.
    await evaluate(`document.querySelector('#draw-command-input')?.focus()`);
    await pressAlt('4', 'Digit4', 52);
    assert.equal(await evaluate(`document.querySelector('.nova-dock-btn[aria-current="page"]')?.title`), 'Library', 'Alt shortcuts stay out of a typing box');
    await evaluate('document.activeElement?.blur()');
    await pressAlt('4', 'Digit4', 52);
    await waitTab('Settings');
    assert.equal(await evaluate(`document.querySelector('.nova-dock-btn[aria-current="page"]')?.title`), 'Settings', 'Alt+4 opens Settings');
    await pressAlt('2', 'Digit2', 50);
    await waitTab('Talk');
    await pressAlt('3', 'Digit3', 51);
    await waitTab('Apps');

    // Every Library tab still opens its own page.
    await clickSub('Notes');
    await wait(`document.querySelector('#notes-capture') || document.querySelector('#notes-list')`);
    await shot('tabs-library-notes-1280');
    await clickSub('Files');
    await wait(`document.body.innerText.includes('Smart File Organizer')`);
    await clickSub('Flows');
    await wait(`document.querySelector('#flows-list')`);
    await shot('tabs-library-flows-1280');
    await clickSub('Watchers');
    await wait(`document.querySelector('#watchers-list')`);
    await shot('tabs-library-watchers-1280');
    let watchChip = '';
    for (let i = 0; i < 20; i++) {
      watchChip = await evaluate(`document.querySelector('.izk-jump-chip[aria-current="location"]')?.textContent?.trim() || ''`);
      if (/Your watchers/i.test(watchChip)) break;
      await pause(120);
    }
    assert.match(watchChip, /Your watchers/i, 'the section rail marks the part in view (Your watchers)');
    await evaluate(`[...document.querySelectorAll('.izk-jump-chip')].find((b) => b.textContent.includes('How they work'))?.click()`);
    await wait(`document.querySelector('.izk-jump-chip[aria-current="location"]')?.textContent?.trim().includes('How they work')`, 5000);
    await pause(500);
    const howChip = await evaluate(`(() => { const a = document.querySelector('.izk-jump-chip[aria-current="location"]'); const rail = document.querySelector('.izk-jumpbar-rail').getBoundingClientRect(); const r = a.getBoundingClientRect(); return { text: a ? a.textContent.trim() : '', inRail: r.left >= rail.left - 1 && r.right <= rail.right + 1 }; })()`);
    assert.match(howChip.text, /How they work/i, 'clicking How they work picks it');
    assert.ok(howChip.inRail, 'the picked watcher chip stays inside the rail');

    // --- Apps: the section rail is one glass row, not a wall of chips.
    await clickSub('Apps');
    await wait(`document.querySelectorAll('.izk-jump-chip').length === 9`);
    await pause(450);
    const bar = await evaluate(`(() => {
      const nav = document.querySelector('.izk-jumpbar');
      const chips = [...document.querySelectorAll('.izk-jump-chip')];
      const rail = document.querySelector('.izk-jumpbar-rail');
      const nr = nav.getBoundingClientRect();
      const tops = chips.map((c) => Math.round(c.getBoundingClientRect().top));
      return { h: nr.height, rows: new Set(tops).size, count: chips.length, overflow: rail.scrollWidth > rail.clientWidth + 2, arrows: document.querySelectorAll('.izk-jump-arrow').length };
    })()`);
    assert.equal(bar.count, 9, 'Apps keeps all nine section jumps');
    assert.equal(bar.rows, 1, 'section chips stay on one row');
    assert.ok(bar.h <= 50, `the section rail stays slim (got ${bar.h}px)`);
    assert.ok(bar.overflow, 'Apps has more sections than fit');
    assert.ok(bar.arrows >= 1, 'an edge arrow shows when there are more sections');
    // The gradient pill sits under the active chip.
    const pill = await evaluate(`(() => {
      const t = document.querySelector('.izk-jump-thumb');
      const a = document.querySelector('.izk-jump-chip[aria-current="location"]');
      if (!t || !a) return null;
      const tr = t.getBoundingClientRect(), ar = a.getBoundingClientRect();
      return { opacity: getComputedStyle(t).opacity, bg: getComputedStyle(t).backgroundImage, left: tr.left, aligned: Math.abs(tr.left - ar.left) <= 1.5 && Math.abs(tr.width - ar.width) <= 1.5 };
    })()`);
    assert.ok(pill, 'the section rail shows its sliding pill');
    assert.equal(pill.opacity, '1', 'the section pill is shown');
    assert.match(pill.bg, /linear-gradient/, 'the section pill wears the gradient');
    assert.ok(pill.aligned, `the section pill sits under the active chip (${JSON.stringify(pill)})`);
    // Arrow keys move focus along the chips.
    await evaluate(`document.querySelector('.izk-jump-chip')?.focus()`);
    await press('ArrowRight', 'ArrowRight', 39);
    assert.equal(await evaluate(`document.activeElement?.dataset?.jump`), await evaluate(`document.querySelectorAll('.izk-jump-chip')[1]?.dataset?.jump`), 'ArrowRight moves focus to the next section chip');
    await evaluate('document.activeElement?.blur()');
    // Pulling the section rail with the mouse moves it sideways without picking a chip.
    const jumpDrag = await evaluate(`(() => { const r = document.querySelector('.izk-jumpbar-rail').getBoundingClientRect(); return { x: r.right - 46, y: r.y + r.height / 2 }; })()`);
    const activeBeforeDrag = await evaluate(`document.querySelector('.izk-jump-chip[aria-current="location"]')?.textContent?.trim() || ''`);
    await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: jumpDrag.x, y: jumpDrag.y, button: 'left', buttons: 1, clickCount: 1 });
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: jumpDrag.x - 80, y: jumpDrag.y, button: 'left', buttons: 1 });
    await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: jumpDrag.x - 80, y: jumpDrag.y, button: 'left', buttons: 0, clickCount: 1 });
    await pause(400);
    const dragInfo = await evaluate(`(() => ({ left: document.querySelector('.izk-jumpbar-rail').scrollLeft, active: document.querySelector('.izk-jump-chip[aria-current="location"]')?.textContent?.trim() || '' }))()`);
    assert.ok(dragInfo.left > 20, `pulling the section rail with the mouse scrolls it (got ${dragInfo.left})`);
    assert.equal(dragInfo.active, activeBeforeDrag, 'a drag does not also pick a section');
    await evaluate(`(() => { document.querySelector('.izk-jumpbar-rail').scrollTo({ left: 0, behavior: 'instant' }); document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' }); })()`);
    await pause(250);
    const railBox = await evaluate(`(() => { const r = document.querySelector('.izk-jumpbar-rail').getBoundingClientRect(); return { x: r.x + Math.min(r.width / 2, 140), y: r.y + r.height / 2 }; })()`);
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: railBox.x, y: railBox.y });
    await evaluate(`(() => { document.querySelector('.izk-jumpbar-rail').scrollTo({ left: 0, behavior: 'instant' }); document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' }); window.__wheelPrevented = null; window.addEventListener('wheel', (e) => { window.__wheelPrevented = e.defaultPrevented; }, { once: true }); })()`);
    await call('Input.dispatchMouseEvent', { type: 'mouseWheel', x: railBox.x, y: railBox.y, deltaX: 0, deltaY: 140 });
    await pause(350);
    const wheelMid = await evaluate(`(() => ({ left: document.querySelector('.izk-jumpbar-rail').scrollLeft, prevented: window.__wheelPrevented }))()`);
    assert.ok(wheelMid.left > 10, `the mouse wheel moves the section rail (got ${wheelMid.left})`);
    assert.equal(wheelMid.prevented, true, 'the rail takes the wheel while it can move');
    await shot('tabs-library-apps-jump-1280');
    const afterArrow = await evaluate(`(() => { const r = document.querySelector('.izk-jumpbar-rail'); const before = r.scrollLeft; document.querySelector('.izk-jump-arrow.is-right')?.click(); return before; })()`);
    await pause(700);
    const nowScroll = await evaluate(`document.querySelector('.izk-jumpbar-rail').scrollLeft`);
    assert.ok(nowScroll > afterArrow, `the right arrow moves the section rail (${afterArrow} → ${nowScroll})`);
    // At the right end the wheel falls through and scrolls the page.
    await evaluate(`(() => { const r = document.querySelector('.izk-jumpbar-rail'); r.scrollTo({ left: r.scrollWidth, behavior: 'instant' }); document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' }); window.__wheelPrevented = null; window.addEventListener('wheel', (e) => { window.__wheelPrevented = e.defaultPrevented; }, { once: true }); })()`);
    await pause(250);
    await call('Input.dispatchMouseEvent', { type: 'mouseWheel', x: railBox.x, y: railBox.y, deltaX: 0, deltaY: 140 });
    await pause(500);
    const wheelEdge = await evaluate(`(() => ({ prevented: window.__wheelPrevented, page: document.querySelector('.nova-content').scrollTop }))()`);
    assert.equal(wheelEdge.prevented, false, 'the wheel falls through at the rail end');
    assert.ok(wheelEdge.page > 0, `the page scrolls when the rail is at its end (got ${wheelEdge.page})`);
    await evaluate(`document.querySelectorAll('.izk-jump-chip')[0].click()`);
    await wait(`document.querySelector('.izk-jump-chip[aria-current="location"]')?.textContent?.trim().includes('Connect')`);
    await pause(800);
    const landed = await evaluate(`(() => { const bar = document.querySelector('.izk-jumpbar').getBoundingClientRect(); const sec = document.querySelector('#apps-connect').getBoundingClientRect(); return { barBottom: bar.bottom, secTop: sec.top }; })()`);
    assert.ok(landed.secTop >= landed.barBottom + 4, `a jump lands below the rail (${JSON.stringify(landed)})`);

    // The rail follows down the page as one row.
    await evaluate(`document.querySelector('.nova-content').scrollTo({ top: 420, behavior: 'instant' })`);
    await pause(500);
    const stuck = await evaluate(`(() => { const c = document.querySelector('.nova-content').getBoundingClientRect(); const b = document.querySelector('.izk-jumpbar').getBoundingClientRect(); return { cTop: c.top, bTop: b.top, h: b.height, stuck: document.querySelector('.izk-jumpbar').dataset.stuck }; })()`);
    assert.equal(stuck.stuck, 'true', 'the section rail marks itself stuck');
    assert.ok(stuck.bTop >= stuck.cTop - 0.5 && stuck.bTop <= stuck.cTop + 6, `the stuck rail sits at the top of the page, not clipped (${JSON.stringify(stuck)})`);
    assert.ok(stuck.h <= 50, `the stuck rail stays one slim row (got ${stuck.h}px)`);
    await shot('tabs-library-apps-scrolled-1280');
    // At the bottom of a long page the last section is marked and the rail brings it into view.
    await evaluate(`(() => { const c = document.querySelector('.nova-content'); c.scrollTo({ top: c.scrollHeight, behavior: 'instant' }); })()`);
    let bottomChip = { text: '', inRail: false };
    for (let i = 0; i < 30; i++) {
      bottomChip = await evaluate(`(() => { const a = document.querySelector('.izk-jump-chip[aria-current="location"]'); const rail = document.querySelector('.izk-jumpbar-rail').getBoundingClientRect(); const r = a.getBoundingClientRect(); return { text: a ? a.textContent.trim() : '', inRail: r.left >= rail.left - 1 && r.right <= rail.right + 1 }; })()`);
      if (/Automations/i.test(bottomChip.text) && bottomChip.inRail) break;
      await pause(150);
    }
    assert.match(bottomChip.text, /Automations/i, `the last section is marked at the bottom of Apps (got ${bottomChip.text})`);
    assert.ok(bottomChip.inRail, 'the active chip is scrolled into the rail at the bottom');

    // --- Settings: twenty sections in one row; a jump opens and lands below it.
    await clickDock('Settings');
    await clickSub('Settings');
    await evaluate(`document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' })`);
    await wait(`document.querySelectorAll('.izk-jump-chip').length === 20`);
    await pause(500);
    const settingsBar = await evaluate(`(() => { const n = document.querySelector('.izk-jumpbar'); return { h: n.getBoundingClientRect().height, rows: new Set([...document.querySelectorAll('.izk-jump-chip')].map((c) => Math.round(c.getBoundingClientRect().top))).size }; })()`);
    assert.equal(settingsBar.rows, 1, 'all Settings sections stay on one row');
    assert.ok(settingsBar.h <= 50, `the Settings section rail stays slim (got ${settingsBar.h}px)`);
    await shot('tabs-settings-1280');
    await evaluate(`[...document.querySelectorAll('.izk-jump-chip')].find((b) => b.textContent.includes('Shortcuts'))?.click()`);
    await wait(`document.querySelector('.izk-jump-chip[aria-current="location"]')?.textContent?.trim().includes('Shortcuts')`, 5000);
    let settingsLand = { navBottom: 0, secTop: 0 };
    for (let i = 0; i < 30; i++) {
      settingsLand = await evaluate(`(() => { const n = document.querySelector('.izk-jumpbar').getBoundingClientRect(); const s = document.querySelector('#settings-shortcuts').getBoundingClientRect(); return { navBottom: n.bottom, secTop: s.top }; })()`);
      if (settingsLand.secTop >= settingsLand.navBottom + 4 && settingsLand.secTop <= settingsLand.navBottom + 40) break;
      await pause(150);
    }
    assert.ok(settingsLand.secTop >= settingsLand.navBottom + 4 && settingsLand.secTop <= settingsLand.navBottom + 40, `Settings Shortcuts lands below the rail (${JSON.stringify(settingsLand)})`);
    await pause(450);
    const settingsPill = await evaluate(`(() => { const t = document.querySelector('.izk-jump-thumb'); const a = document.querySelector('.izk-jump-chip[aria-current="location"]'); if (!t || !a) return null; const tr = t.getBoundingClientRect(), ar = a.getBoundingClientRect(); return { left: tr.left, aligned: Math.abs(tr.left - ar.left) <= 1.5 && Math.abs(tr.width - ar.width) <= 1.5 }; })()`);
    assert.ok(settingsPill && settingsPill.aligned, `the section pill slides under the picked Settings chip (${JSON.stringify(settingsPill)})`);
    await shot('tabs-settings-jump-1280');
    // The last Settings section is marked at the bottom, and the active chip scrolls into the rail.
    await evaluate(`(() => { const c = document.querySelector('.nova-content'); c.scrollTo({ top: c.scrollHeight, behavior: 'instant' }); })()`);
    let settingsBottom = { text: '', inRail: false };
    for (let i = 0; i < 30; i++) {
      settingsBottom = await evaluate(`(() => { const a = document.querySelector('.izk-jump-chip[aria-current="location"]'); const rail = document.querySelector('.izk-jumpbar-rail').getBoundingClientRect(); const r = a.getBoundingClientRect(); return { text: a ? a.textContent.trim() : '', inRail: r.left >= rail.left - 1 && r.right <= rail.right + 1 }; })()`);
      if (/Updates/i.test(settingsBottom.text) && settingsBottom.inRail) break;
      await pause(150);
    }
    assert.match(settingsBottom.text, /Updates/i, `the last Settings chip is marked at the bottom (got ${settingsBottom.text})`);
    assert.ok(settingsBottom.inRail, `the active Settings chip scrolls into the rail (${JSON.stringify(settingsBottom)})`);
    // The farthest Settings jump works from the top too.
    await evaluate(`document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' })`);
    await pause(400);
    await evaluate(`[...document.querySelectorAll('.izk-jump-chip')].find((b) => b.textContent.includes('Updates'))?.click()`);
    await wait(`document.querySelector('.izk-jump-chip[aria-current="location"]')?.textContent?.trim().includes('Updates')`, 5000);
    let updates = { text: '', inRail: false };
    for (let i = 0; i < 30; i++) {
      updates = await evaluate(`(() => { const a = document.querySelector('.izk-jump-chip[aria-current="location"]'); const rail = document.querySelector('.izk-jumpbar-rail').getBoundingClientRect(); const r = a.getBoundingClientRect(); return { text: a.textContent.trim(), inRail: r.left >= rail.left - 1 && r.right <= rail.right + 1 }; })()`);
      if (/Updates/i.test(updates.text) && updates.inRail) break;
      await pause(150);
    }
    assert.match(updates.text, /Updates/i, 'clicking Updates marks it');
    assert.ok(updates.inRail, 'the clicked Updates chip scrolls into the rail');
    await noSideways(1280);

    // Talk still shows both tabs and keeps its own page.
    await clickDock('Talk');
    await waitTab('Talk');
    await clickSub('Team');
    await wait(`document.body.innerText.includes('Team room')`);
    await clickSub('Talk');
    await wait(`document.querySelector('.izk-chat-card')`);
    await shot('tabs-talk-1280');

    // --- 760×620: five tabs fit, the rail is one row, nothing goes sideways.
    await size(760, 620);
    await pause(500);
    await clickDock('Library');
    await clickSub('Apps');
    await evaluate(`document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' })`);
    await pause(500);
    const mid = await evaluate(`(() => {
      const btns = [...document.querySelectorAll('.nova-subnav button')].map((b) => { const r = b.getBoundingClientRect(); return { l: r.left, r: r.right, h: r.height }; });
      const bar = document.querySelector('.izk-jumpbar');
      return { btns, barH: bar.getBoundingClientRect().height, rows: new Set([...document.querySelectorAll('.izk-jump-chip')].map((c) => Math.round(c.getBoundingClientRect().top))).size };
    })()`);
    assert.equal(mid.btns.length, 5, 'five tabs at 760');
    assert.ok(mid.btns.every((b) => b.l >= 0 && b.r <= 760.5), 'every Library tab stays inside 760');
    assert.ok(mid.btns.every((b) => b.h >= 32), 'tabs keep their size at 760');
    assert.equal(mid.rows, 1, 'section chips stay on one row at 760');
    assert.ok(mid.barH <= 50, `section rail stays slim at 760 (got ${mid.barH}px)`);
    await shot('tabs-library-apps-760');
    await noSideways(760);

    // --- 460×560: the tab rail scrolls sideways and keeps the picked tab in view.
    await size(460, 560);
    await pause(700);
    await noSideways(460);
    const small = await evaluate(`(() => { const r = document.querySelector('.nova-subnav'); return { sw: r.scrollWidth, cw: r.clientWidth, left: r.scrollLeft }; })()`);
    assert.ok(small.sw > small.cw + 4, 'at 460 the tab rail has more tabs than room');
    // The narrow deck shows edge arrows and can be pulled with the mouse.
    assert.ok(await evaluate(`!!document.querySelector('.nova-tabdeck-arrow.is-right')`), 'the narrow tab deck shows a scroll arrow when tabs are hidden');
    await shot('tabs-library-apps-460');
    await evaluate(`document.querySelector('.nova-tabdeck-arrow.is-right')?.click()`);
    await pause(500);
    const arrowed = await evaluate(`document.querySelector('.nova-subnav').scrollLeft`);
    assert.ok(arrowed > 20, `the tab deck arrow moves the rail (got ${arrowed})`);
    assert.ok(await evaluate(`!!document.querySelector('.nova-tabdeck-arrow.is-left')`), 'a left arrow appears once the rail has moved');
    const tabDrag = await evaluate(`(() => { const r = document.querySelector('.nova-subnav').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: tabDrag.x, y: tabDrag.y, button: 'left', buttons: 1, clickCount: 1 });
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: tabDrag.x + 60, y: tabDrag.y, button: 'left', buttons: 1 });
    await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: tabDrag.x + 60, y: tabDrag.y, button: 'left', buttons: 0, clickCount: 1 });
    await pause(400);
    const dragBack = await evaluate(`(() => ({ left: document.querySelector('.nova-subnav').scrollLeft, selected: document.querySelector('.nova-subnav button[aria-selected="true"]')?.dataset?.tab }))()`);
    assert.ok(dragBack.left < arrowed, `dragging the tab deck moves it (${arrowed} → ${dragBack.left})`);
    assert.equal(dragBack.selected, 'apps', 'a drag does not also pick a different tab');
    // A press that leaves the rail and is released outside leaves nothing stuck.
    const aborted = await evaluate(`(() => { const r = document.querySelector('.nova-subnav'); r.scrollTo({ left: 0, behavior: 'instant' }); const b = r.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })()`);
    await pause(200);
    await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: aborted.x, y: aborted.y, button: 'left', buttons: 1, clickCount: 1 });
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: aborted.x, y: aborted.y + 160, button: 'left', buttons: 1 });
    await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: aborted.x, y: aborted.y + 160, button: 'left', buttons: 0, clickCount: 1 });
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: aborted.x + 80, y: aborted.y, buttons: 0 });
    await pause(300);
    const afterAbort = await evaluate(`(() => { const r = document.querySelector('.nova-subnav'); return { left: r.scrollLeft, dragging: r.hasAttribute('data-dragging') }; })()`);
    assert.equal(afterAbort.dragging, false, 'an aborted press leaves no drag state behind');
    assert.ok(afterAbort.left <= 2, `hovering after an aborted press does not scroll the rail (got ${afterAbort.left})`);
    await evaluate(`document.querySelector('.nova-subnav').scrollTo({ left: 0, behavior: 'instant' })`);
    await pause(250);
    const tabRailBox = await evaluate(`(() => { const r = document.querySelector('.nova-subnav').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: tabRailBox.x, y: tabRailBox.y });
    await evaluate(`(() => { const r = document.querySelector('.nova-subnav'); r.scrollTo({ left: 0, behavior: 'instant' }); window.__wheelPrevented = null; window.addEventListener('wheel', (e) => { window.__wheelPrevented = e.defaultPrevented; }, { once: true }); })()`);
    await call('Input.dispatchMouseEvent', { type: 'mouseWheel', x: tabRailBox.x, y: tabRailBox.y, deltaX: 0, deltaY: 120 });
    await pause(350);
    const tabWheelMid = await evaluate(`(() => ({ left: document.querySelector('.nova-subnav').scrollLeft, prevented: window.__wheelPrevented }))()`);
    assert.ok(tabWheelMid.left > 0, `the mouse wheel moves the tab rail at 460 (got ${tabWheelMid.left})`);
    assert.equal(tabWheelMid.prevented, true, 'the tab rail takes the wheel while it can move');
    // At the right end the tab rail lets the wheel through.
    await evaluate(`(() => { const r = document.querySelector('.nova-subnav'); r.scrollTo({ left: r.scrollWidth, behavior: 'instant' }); window.__wheelPrevented = null; window.addEventListener('wheel', (e) => { window.__wheelPrevented = e.defaultPrevented; }, { once: true }); })()`);
    await pause(200);
    await call('Input.dispatchMouseEvent', { type: 'mouseWheel', x: tabRailBox.x, y: tabRailBox.y, deltaX: 0, deltaY: 120 });
    await pause(350);
    assert.equal(await evaluate('window.__wheelPrevented'), false, 'the wheel falls through at the end of the tab rail');
    await evaluate(`document.querySelector('.nova-subnav button[aria-selected="true"]')?.focus()`);
    await press('End', 'End', 35);
    await waitTab('Watchers');
    let inView = { railL: 0, railR: 0, btnL: 0, btnR: 0 };
    for (let i = 0; i < 30; i++) {
      inView = await evaluate(`(() => { const r = document.querySelector('.nova-subnav').getBoundingClientRect(); const b = document.querySelector('.nova-subnav button[aria-selected="true"]').getBoundingClientRect(); return { railL: r.left, railR: r.right, btnL: b.left, btnR: b.right }; })()`);
      if (inView.btnL >= inView.railL - 1 && inView.btnR <= inView.railR + 1) break;
      await pause(150);
    }
    assert.ok(inView.btnL >= inView.railL - 1 && inView.btnR <= inView.railR + 1, `the picked tab is scrolled into view at 460 (${JSON.stringify(inView)})`);
    await wait(`document.querySelector('#watchers-list')`);
    await shot('tabs-library-watchers-460');
    await noSideways(460);

    // --- home at 460×560: the deck wraps to two columns, the last key takes
    // the full row, the heading steps aside and the mic stays easy to hit.
    await evaluate(`document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' })`);
    await clickDock('Draw');
    await wait(`document.querySelectorAll('.nova-ask .izk-starters .izk-starter').length === 5`);
    await pause(400);
    const deckSmall = await evaluate(`(() => {
      const cards = [...document.querySelectorAll('.nova-ask .izk-starters .izk-starter')];
      const r = cards.map((b) => { const x = b.getBoundingClientRect(); return { x: x.x, y: x.y, w: x.width, r: x.right }; });
      const head = document.querySelector('.nova-starters-head');
      const micBtn = document.querySelector('.nova-ask .izk-command-dock button[aria-label="Speak instead"]');
      const mi = micBtn ? micBtn.getBoundingClientRect() : null;
      return { r, headShown: head ? getComputedStyle(head).display !== 'none' : false, mic: mi ? { w: mi.width, h: mi.height, right: mi.right } : null, scrollW: document.documentElement.scrollWidth };
    })()`);
    assert.equal(deckSmall.r.length, 5, 'five keys on home at 460');
    assert.ok(Math.abs(deckSmall.r[0].y - deckSmall.r[1].y) <= 1 && deckSmall.r[2].y > deckSmall.r[0].y, 'home keys wrap to two columns at 460');
    assert.ok(deckSmall.r[4].w > deckSmall.r[0].w * 1.8, 'the last key takes the full row at 460');
    assert.equal(deckSmall.headShown, false, 'the deck heading steps aside on a short window');
    assert.ok(deckSmall.r.every((c) => c.x >= -0.5 && c.r <= 460.5), 'every home key stays inside 460');
    assert.ok(deckSmall.mic && deckSmall.mic.w >= 34 && deckSmall.mic.h >= 34 && deckSmall.mic.right <= 460, `the mic still fits and stays easy to hit at 460 (${JSON.stringify(deckSmall.mic)})`);
    assert.ok(deckSmall.scrollW <= 460, 'home does not scroll sideways at 460');
    await shot('tabs-home-starters-460');
    await noSideways(460);

    console.log('tabs-check: trusted dock click/fold, dock marker and Alt shortcuts, sliding tab deck with sheen/arrows/drag, quick-start deck with ideas tray and Escape, click-to-talk mic with refused-permission note, fake live mic listening/bars/Esc/starter-tap/empty-stop, all five Library pages, arrow keys, sliding section pill, mouse drag and wheel/arrows with edge fall-through, bottom spy, jump landing and 1280/760/460 layouts pass.');
  } finally {
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    try { staticServer?.close(); } catch { }
    if (profile) { try { fs.rmSync(profile, { recursive: true, force: true }); } catch { } }
  }
})().catch((e) => { console.error(e); process.exit(1); });
