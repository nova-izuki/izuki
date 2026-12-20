// Window buttons and the tuck shortcut: Minimise and Close to tray are big,
// named keys, Close to tray sits apart, Tuck Izuki away shows only while a
// task works, and the hide/show key can be changed in Settings without clashes.
// Runs the real built app (dist/) in headless Chrome; it serves dist/ itself,
// so no preview server is needed. IZUKI_HOME_ORIGIN points it at one instead.
//   npm run -s build && node tools/window-controls-check.mjs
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
const press = async (key, code, vk, modifiers = 0) => {
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers });
  await pause(160);
};
const clickSel = async (selector, nth = 0) => {
  const ok = await evaluate(`(() => { const b = document.querySelectorAll(${JSON.stringify(selector)})[${nth}]; if (!b || b.disabled) return false; b.click(); return true; })()`);
  assert.ok(ok, `click ${selector}[${nth}]`);
  await pause(250);
};
const sendStatus = (detail) => evaluate(`window.dispatchEvent(new CustomEvent('izuki-preview:izuki://status', { detail: ${JSON.stringify(detail)} }))`);
const centerOf = (label) => evaluate(`(() => { const b = [...document.querySelectorAll('button')].find((x) => x.getAttribute('aria-label') === ${JSON.stringify(label)}); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; })()`);
const mouseAt = (x, y) => call('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
const closeOverlays = async () => {
  for (let i = 0; i < 6; i++) {
    const state = await evaluate(`(() => ({ close: document.querySelectorAll('button[aria-label="Close"]').length, setup: document.body.innerText.includes('How should Izuki think?') }))()`);
    if (!state.close && !state.setup) break;
    await evaluate(`document.querySelectorAll('button[aria-label="Close"]').forEach((b) => b.click())`);
    await press('Escape', 'Escape', 27);
    await pause(400);
  }
};

const winInfo = () => evaluate(`(() => {
  const bar = document.querySelector('.nova-top') ?? document.querySelector('.izk-titlebar');
  const controls = document.querySelector('.nova-top-right') ?? bar;
  const byLabel = (label) => [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === label);
  const box = (b) => {
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom), text: b.textContent.replace(/\\s+/g, ' ').trim(), title: b.title, name: b.getAttribute('aria-label') };
  };
  const min = box(byLabel('Minimise'));
  const big = box(byLabel('Make it big') ?? byLabel('Restore'));
  const close = box(byLabel('Close to tray'));
  const tuck = box([...document.querySelectorAll('button')].find((b) => b.textContent.replace(/\\s+/g, ' ').trim() === 'Tuck Izuki away'));
  const whats = box([...document.querySelectorAll('button')].find((b) => b.title === "What's new"));
  const cr = controls.getBoundingClientRect();
  return {
    min, big, close, tuck, whats,
    gapMinBig: min && big ? Math.round(big.x - min.right) : null,
    gapBigClose: big && close ? Math.round(close.x - big.right) : null,
    controlsRight: Math.round(cr.right),
    headerH: Math.round(bar.getBoundingClientRect().height),
    overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
  };
})()`);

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
    profile = fs.mkdtempSync(path.join(root, '.work', 'window-controls-browser-'));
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
    await call('Page.addScriptToEvaluateOnNewDocument', {
      source: `window.__tucked = 0; window.addEventListener('izuki-preview:izuki://window-tuck', () => { window.__tucked += 1; });`,
    });
    await size(1280, 900);
    await call('Page.navigate', { url: origin + '/index.html' }, 60000);
    await wait('document.body.innerText.length > 0');
    await pause(900);
    await closeOverlays();
    await pause(300);

    // --- 1. Idle: big named Minimise and Close to tray, clearly apart; every key at least 32px.
    const wide = await winInfo();
    assert.equal(wide.tuck, null, 'Tuck Izuki away stays hidden while nothing is running');
    assert.equal(wide.min?.text, 'Minimise', 'the Minimise key shows the word Minimise');
    assert.equal(wide.min?.name, 'Minimise', 'the Minimise key is named for screen readers');
    assert.match(wide.min?.title ?? '', /Minimise/, 'the Minimise key explains itself in its title');
    assert.ok(wide.min.h >= 32, `Minimise is at least 32px tall (got ${wide.min.h})`);
    assert.ok(wide.min.w >= 80, `Minimise is a big named key, not a tiny dot (got ${wide.min.w}px wide)`);
    assert.equal(wide.close?.text, 'Close to tray', 'the Close to tray key shows its words');
    assert.equal(wide.close?.name, 'Close to tray', 'the Close to tray key is named for screen readers');
    assert.match(wide.close?.title ?? '', /Close to tray/, 'the Close to tray key explains itself');
    assert.ok(wide.close.h >= 32, `Close to tray is at least 32px tall (got ${wide.close.h})`);
    assert.ok(wide.close.w >= 100, `Close to tray is a big named key (got ${wide.close.w}px wide)`);
    assert.ok(wide.big && wide.big.w >= 32 && wide.big.h >= 32, `Make it big is a 32px key (got ${wide.big?.w}x${wide.big?.h})`);
    assert.ok(wide.gapMinBig !== null && wide.gapMinBig <= 8, `Minimise and Make it big sit together (gap ${wide.gapMinBig}px)`);
    assert.ok(wide.gapBigClose >= 16, `Close to tray is moved apart from the size keys (gap ${wide.gapBigClose}px)`);
    assert.ok(wide.gapBigClose >= wide.gapMinBig + 10, 'the gap before Close to tray is clearly wider than the gap between Minimise and Make it big');
    assert.ok(wide.close.right <= 1280 && wide.min.x >= 0, 'both named keys stay inside the 1280 window');
    assert.equal(wide.overflowX, false, 'no sideways scroll at 1280');
    assert.ok(wide.controlsRight <= 1280, 'the controls stay inside the window at 1280');

    // Keyboard focus ring, hover glass and reduced motion on the keys.
    const focusRing = await evaluate(`(() => { const b = [...document.querySelectorAll('button')].find((x) => x.getAttribute('aria-label') === 'Minimise'); b.focus(); const s = getComputedStyle(b); const r = { visible: b.matches(':focus-visible'), width: s.outlineWidth, style: s.outlineStyle, offset: s.outlineOffset }; b.blur(); return r; })()`);
    assert.ok(focusRing.visible, 'Minimise shows a keyboard focus ring');
    assert.equal(focusRing.width, '2px', 'the focus ring is 2px wide');
    assert.equal(focusRing.style, 'solid', 'the focus ring is solid');
    assert.equal(focusRing.offset, '2px', 'the focus ring sits clear of the key');
    const borderOf = (label) => evaluate(`getComputedStyle([...document.querySelectorAll('button')].find((x) => x.getAttribute('aria-label') === ${JSON.stringify(label)})).borderColor`);
    const closeAt = await centerOf('Close to tray');
    const closeRest = await borderOf('Close to tray');
    await mouseAt(closeAt.x, closeAt.y); await pause(320);
    const closeHover = await borderOf('Close to tray');
    await mouseAt(640, 500); await pause(260);
    assert.notEqual(closeRest, closeHover, 'Close to tray changes on hover');
    assert.match(closeHover, /255, 95, 122/, 'Close to tray flushes warm rose on hover');
    await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await pause(120);
    const calm = await evaluate(`getComputedStyle([...document.querySelectorAll('button')].find((x) => x.getAttribute('aria-label') === 'Minimise')).transitionDuration`);
    await call('Emulation.setEmulatedMedia', { features: [] });
    await pause(120);
    assert.ok(parseFloat(calm) <= 0.01, `reduced motion turns off the key transitions (got ${calm})`);

    await size(760, 800); await pause(500);
    const mid = await winInfo();
    assert.equal(mid.min?.text, 'Minimise', 'Minimise keeps its word at 760');
    assert.equal(mid.close?.text, 'Close to tray', 'Close to tray keeps its words at 760');
    assert.ok(mid.min.h >= 32 && mid.min.w >= 80, 'Minimise stays big at 760');
    assert.ok(mid.close.h >= 32 && mid.close.w >= 100, 'Close to tray stays big at 760');
    assert.ok(mid.gapBigClose >= 16, `Close to tray stays apart at 760 (gap ${mid.gapBigClose}px)`);
    assert.ok(mid.min.x >= 0 && mid.min.right <= 760 && mid.big.right <= 760 && mid.close.right <= 760, 'every window key stays inside 760');
    assert.equal(mid.overflowX, false, 'no sideways scroll at 760');

    await size(460, 760); await pause(500);
    const narrow = await winInfo();
    assert.equal(narrow.min?.text, 'Minimise', 'Minimise keeps its word at 460');
    assert.equal(narrow.close?.text, 'Close to tray', 'Close to tray keeps its words at 460');
    for (const k of ['min', 'big', 'close']) {
      const b = narrow[k];
      assert.ok(b && b.w > 0 && b.h >= 32, `${k} stays readable at 460 (got ${b?.w}x${b?.h})`);
      assert.ok(b.x >= 0 && b.right <= 460 && b.y >= 0, `${k} stays inside 460 (got ${b.x}..${b.right})`);
    }
    assert.ok(!narrow.tuck, 'Tuck Izuki away is not shown when idle at 460');
    assert.equal(narrow.overflowX, false, 'no sideways scroll at 460');
    assert.ok(narrow.controlsRight <= 460, 'the controls stay inside 460');

    // --- 2. While Izuki works in another app, Tuck Izuki away appears and fits at every width.
    await size(1280, 900); await pause(400);
    await sendStatus({ kind: 'working', message: "Working behind your app — I'll borrow the window when you pause." });
    await wait(`[...document.querySelectorAll('button')].some((b) => b.textContent.includes('Tuck Izuki away'))`);
    await pause(200);
    const work = await winInfo();
    assert.ok(work.tuck, 'Tuck Izuki away shows while Izuki works');
    assert.equal(work.tuck.text, 'Tuck Izuki away', 'the tuck key says what it does');
    assert.match(work.tuck.title, /Tuck Izuki away/, 'the tuck key has a plain title');
    assert.match(work.tuck.title, /Ctrl\+Alt\+H/, 'the tuck key title names the bring-back shortcut');
    assert.ok(work.tuck.h >= 32 && work.tuck.w >= 120, `Tuck Izuki away is a full-size key (got ${work.tuck.w}x${work.tuck.h})`);
    const tuckShape = await evaluate(`(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('Tuck Izuki away')); const orb = b.querySelector('.izk-tuck-orb'); const o = orb?.getBoundingClientRect(); return { orb: o ? { w: Math.round(o.width), h: Math.round(o.height), animations: orb.getAnimations().length } : null, animated: b.getAnimations().length }; })()`);
    assert.ok(tuckShape.orb && tuckShape.orb.w === 20 && tuckShape.orb.h === 20, 'Tuck has its 20px app-colour orb');
    assert.equal(tuckShape.orb.animations + tuckShape.animated, 0, 'the Tuck orb glow is still, so nothing repaints while Izuki waits');
    const tuckAt = await centerOf('Tuck Izuki away');
    const tuckRest = await borderOf('Tuck Izuki away');
    await mouseAt(tuckAt.x, tuckAt.y); await pause(320);
    const tuckHover = await borderOf('Tuck Izuki away');
    await mouseAt(640, 500); await pause(260);
    assert.notEqual(tuckRest, tuckHover, 'Tuck changes on hover');
    assert.match(tuckHover, /91, 141, 255/, 'Tuck glows in the app colour on hover');
    assert.ok(work.tuck.x >= 0 && work.tuck.right <= 1280 && work.min.right <= 1280 && work.close.right <= 1280, 'all keys stay inside the 1280 window while working');
    assert.equal(work.overflowX, false, 'no sideways scroll at 1280 while working');
    assert.equal(await evaluate('window.__tucked'), 0, 'nothing tucks Izuki before the key is pressed');
    assert.ok(await evaluate(`(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('Tuck Izuki away')); b.click(); return true; })()`), 'Tuck Izuki away can be pressed');
    await pause(200);
    assert.equal(await evaluate('window.__tucked'), 1, 'Tuck Izuki away asks the window to minimise once');
    await size(760, 800); await pause(500);
    const work760 = await winInfo();
    assert.ok(work760.tuck && work760.tuck.x >= 0 && work760.tuck.right <= 760, 'Tuck Izuki away stays inside 760');
    assert.ok(work760.close.right <= 760 && work760.min.right <= 760, 'window keys stay inside 760 while working');
    assert.equal(work760.overflowX, false, 'no sideways scroll at 760 while working');
    await size(460, 760); await pause(500);
    const work460 = await winInfo();
    assert.ok(work460.tuck && work460.tuck.x >= 0 && work460.tuck.right <= 460, 'Tuck Izuki away stays inside 460');
    assert.ok(work460.min.right <= 460 && work460.big.right <= 460 && work460.close.right <= 460, 'all window keys stay inside 460 while working');
    assert.equal(work460.overflowX, false, 'no sideways scroll at 460 while working');
    await size(1280, 900); await pause(400);
    await sendStatus({ kind: 'success', message: 'Done.' });
    await wait(`![...document.querySelectorAll('button')].some((b) => b.textContent.includes('Tuck Izuki away'))`);
    await pause(150);
    assert.equal((await winInfo()).tuck, null, 'Tuck Izuki away goes away when the task ends');

    // --- 3. Settings → Shortcuts: the hide/show key is listed, clash-checked and remembered.
    await evaluate(`[...document.querySelectorAll('.nova-dock-btn')].find((b) => b.title === 'Settings')?.click()`);
    await wait(`document.querySelector('#settings-shortcuts')`);
    await pause(450);
    const folded = await evaluate(`document.querySelector('#settings-shortcuts [data-izk-section-toggle]')?.getAttribute('aria-expanded')`);
    if (folded === 'false') await clickSel('#settings-shortcuts [data-izk-section-toggle]');
    await wait(`document.querySelector('#settings-shortcuts')?.innerText.includes('Tuck Izuki away or bring it back (any app)')`);
    const rowButton = (key) => `[...document.querySelectorAll('#settings-shortcuts button')].find((b) => b.textContent.trim() === ${JSON.stringify(key)})`;
    assert.ok(await evaluate(`Boolean(${rowButton('Ctrl+Alt+H')})`), 'the hide/show shortcut starts on Ctrl+Alt+H');
    assert.ok(await evaluate(`document.querySelector('#settings-shortcuts').innerText.includes('Tuck Izuki away or bring it back (any app)')`), 'the shortcut row says what the key does');

    // Another shortcut cannot be given the tuck key.
    await evaluate(`(() => { const b = [...document.querySelectorAll('#settings-shortcuts button')].find((x) => x.textContent.trim() === 'Ctrl+Shift+Space'); b?.focus(); b?.click(); })()`);
    await pause(200);
    await press('H', 'KeyH', 72, 2 | 1); // Ctrl+Alt+H
    await wait(`document.querySelector('#settings-shortcuts').innerText.includes('That one already does “Tuck Izuki away”')`);
    assert.ok(await evaluate(`Boolean([...document.querySelectorAll('#settings-shortcuts button')].find((b) => b.textContent.trim() === 'Ctrl+Shift+Space'))`), 'the other shortcut stays unchanged after a clash');
    await press('Escape', 'Escape', 27);
    await pause(200);

    // The tuck key cannot take another shortcut's chord.
    await evaluate(`(() => { const b = ${rowButton('Ctrl+Alt+H')}; b?.focus(); b?.click(); })()`);
    await pause(200);
    await press(' ', 'Space', 32, 1); // Alt+Space (Ask bar)
    await wait(`document.querySelector('#settings-shortcuts').innerText.includes('That one already does “Ask bar”')`);
    assert.equal(await evaluate(`localStorage.getItem('izuki.tuckKey')`), null, 'a clashing chord is not saved');
    await press('Escape', 'Escape', 27);
    await pause(200);

    // Pick a new key: paused keys are refused, a real chord is saved and shown.
    await evaluate(`(() => { const b = ${rowButton('Ctrl+Alt+H')}; b?.focus(); b?.click(); })()`);
    await pause(200);
    await press('h', 'KeyH', 72);
    await wait(`document.querySelector('#settings-shortcuts').innerText.includes('Add Ctrl, Alt, Shift or Win')`);
    await evaluate(`(() => { const b = ${rowButton('Ctrl+Alt+H')}; b?.focus(); b?.click(); })()`);
    await pause(200);
    await press('J', 'KeyJ', 74, 2 | 8); // Ctrl+Shift+J
    await wait(`localStorage.getItem('izuki.tuckKey') === 'Ctrl+Shift+J'`);
    await wait(`Boolean(${rowButton('Ctrl+Shift+J')})`);
    assert.ok(await evaluate(`Boolean(${rowButton('Ctrl+Shift+J')})`), 'the new shortcut shows in Settings');

    // It survives a reload, and the Tuck button title names the new key.
    await call('Page.reload', {}, 30000);
    await wait('document.body.innerText.length > 0'); await pause(900);
    await closeOverlays();
    await pause(300);
    await sendStatus({ kind: 'working', message: 'Step 2 of 4: filling the form.' });
    await wait(`[...document.querySelectorAll('button')].some((b) => b.textContent.includes('Tuck Izuki away'))`);
    const afterReload = await winInfo();
    assert.match(afterReload.tuck.title, /Ctrl\+Shift\+J/, 'the Tuck button title uses the remembered key after a reload');
    await sendStatus({ kind: 'success', message: 'Done.' });
    await wait(`![...document.querySelectorAll('button')].some((b) => b.textContent.includes('Tuck Izuki away'))`);
    await evaluate(`[...document.querySelectorAll('.nova-dock-btn')].find((b) => b.title === 'Settings')?.click()`);
    await wait(`document.querySelector('#settings-shortcuts')`);
    await pause(450);
    if ((await evaluate(`document.querySelector('#settings-shortcuts [data-izk-section-toggle]')?.getAttribute('aria-expanded')`)) === 'false') {
      await clickSel('#settings-shortcuts [data-izk-section-toggle]');
    }
    await wait(`Boolean(${rowButton('Ctrl+Shift+J')})`);
    assert.ok(await evaluate(`Boolean(${rowButton('Ctrl+Shift+J')})`), 'the chosen shortcut is remembered after a reload');
    assert.equal(await evaluate(`localStorage.getItem('izuki.tuckKey')`), 'Ctrl+Shift+J', 'the key is saved on this PC only');

    console.log('window-controls-check: big named Minimise, worded Close to tray moved apart, 32px keys inside 1280/760/460, Tuck Izuki away only while working, and the clash-checked rememberable hide/show shortcut pass.');
  } finally {
    try { ws?.close(); } catch {}
    try { browser?.kill(); } catch {}
    try { staticServer?.close(); } catch {}
    if (profile) { try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} }
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
