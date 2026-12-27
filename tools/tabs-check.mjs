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
      return { title: active.title, bg: s.backgroundImage, fill: s.backgroundColor, color: s.color, w: r.width, h: r.height };
    })()`);
    assert.equal(dockLook.title, 'Draw', 'Draw is the current place on home');
    // Calm glass, not a neon gradient (owner, 2026-12-22: nothing should look AI-made).
    assert.equal(dockLook.bg, 'none', 'the current dock item wears no gradient');
    assert.match(dockLook.fill, /rgba\(238, 243, 255, 0\.14\)/, 'the current dock item is lit with quiet glass');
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
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 750, y: 450 });
    await pause(650);
    await shot('tabs-home-1280');
    await noSideways(1280);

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
    // --- Library: five real tabs, a glass deck, and a sliding glass pill.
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
    assert.doesNotMatch(deckLook.thumbBg, /linear-gradient\(.*rgb.*rgb.*rgb/, 'the picked tab pill is not a multi-hue gradient');
    assert.equal(deckLook.thumbOpacity, '1', 'the picked tab pill is shown');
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
    // All 9 opens the bar into wrapped rows so every section shows at once,
    // with no sideways scrolling and no edge arrows.
    const toggleInfo = await evaluate(`(() => {
      const b = document.querySelector('.izk-jump-toggle');
      if (!b) return null;
      const r = b.getBoundingClientRect();
      return { expanded: b.getAttribute('aria-expanded'), label: b.getAttribute('aria-label'), text: b.textContent.replace(/\\s+/g, ' ').trim(), inside: r.left >= -0.5 && r.right <= innerWidth + 0.5 && r.height >= 28, top: r.top, rail: document.querySelector('.izk-jumpbar').getBoundingClientRect().top };
    })()`);
    assert.ok(toggleInfo, 'an overflowing section bar shows an expand key');
    assert.equal(toggleInfo.expanded, 'false', 'the section bar starts folded to one row');
    assert.match(toggleInfo.label ?? '', /Show all 9/, 'the expand key tells screen readers what it shows');
    assert.match(toggleInfo.text ?? '', /All 9/, 'the expand key says how many sections there are');
    assert.ok(toggleInfo.inside, 'the expand key stays inside the 1280 window');
    assert.ok(Math.abs(toggleInfo.top - toggleInfo.rail) < 24, 'the expand key sits in the slim bar');
    await evaluate(`document.querySelector('.izk-jump-toggle')?.click()`);
    await wait(`document.querySelector('.izk-jumpbar')?.dataset.expanded === 'true'`);
    await pause(500);
    const openBar = await evaluate(`(() => {
      const nav = document.querySelector('.izk-jumpbar');
      const rail = document.querySelector('.izk-jumpbar-rail');
      const rr = rail.getBoundingClientRect();
      const chips = [...document.querySelectorAll('.izk-jump-chip')];
      const rects = chips.map((c) => c.getBoundingClientRect());
      const t = document.querySelector('.izk-jump-toggle');
      const tr = t.getBoundingClientRect();
      const inside = rects.every((r) => r.left >= rr.left - 1 && r.right <= rr.right + 1 && r.top >= rr.top - 1 && r.bottom <= rr.bottom + 1 && r.left >= -0.5 && r.right <= innerWidth + 0.5);
      return {
        h: nav.getBoundingClientRect().height,
        rows: new Set(rects.map((r) => Math.round(r.top))).size,
        count: chips.length,
        overflow: getComputedStyle(rail).overflowX,
        scrollW: rail.scrollWidth, clientW: rail.clientWidth,
        arrows: document.querySelectorAll('.izk-jump-arrow').length,
        expanded: t.getAttribute('aria-expanded'),
        label: t.getAttribute('aria-label'),
        text: t.textContent.replace(/\\s+/g, ' ').trim(),
        inside, toggleInside: tr.left >= -0.5 && tr.right <= innerWidth + 0.5,
        navSideways: nav.scrollWidth > nav.clientWidth + 1,
        pageSideways: document.documentElement.scrollWidth > innerWidth + 1,
      };
    })()`);
    assert.equal(openBar.expanded, 'true', 'the key marks the bar open');
    assert.match(openBar.label ?? '', /Minimise/, 'the open key is named to fold the bar again');
    assert.match(openBar.text ?? '', /Minimise/, 'the open key shows Minimise');
    assert.ok(openBar.rows >= 2, `open sections wrap onto rows instead of scrolling sideways (rows ${openBar.rows})`);
    assert.ok(openBar.h > 50, `the open bar grows to fit every chip (height ${openBar.h}px)`);
    assert.ok(openBar.scrollW <= openBar.clientW + 2, 'every chip fits without sideways scrolling');
    assert.notEqual(openBar.overflow, 'auto', 'the open rail does not scroll sideways');
    assert.equal(openBar.arrows, 0, 'the edge arrows hide while every section is shown');
    assert.equal(openBar.inside, true, 'every chip stays inside the open bar and the window');
    assert.ok(openBar.toggleInside, 'the Minimise key stays inside the window');
    assert.equal(openBar.navSideways, false, 'the open bar itself does not scroll sideways');
    assert.equal(openBar.pageSideways, false, 'the open bar does not make the page scroll sideways');
    // The pill follows the active chip onto its wrapped row.
    let openPill = null;
    for (let i = 0; i < 30; i++) {
      openPill = await evaluate(`(() => { const t = document.querySelector('.izk-jump-thumb'); const a = document.querySelector('.izk-jump-chip[aria-current="location"]'); if (!t || !a) return null; const tr = t.getBoundingClientRect(), ar = a.getBoundingClientRect(); return { opacity: getComputedStyle(t).opacity, dx: Math.abs(tr.left - ar.left), dy: Math.abs(tr.top - ar.top), dw: Math.abs(tr.width - ar.width) }; })()`);
      if (openPill && openPill.opacity === '1' && openPill.dx <= 1.5 && openPill.dy <= 1.5 && openPill.dw <= 1.5) break;
      await pause(150);
    }
    assert.ok(openPill && openPill.opacity === '1' && openPill.dx <= 1.5 && openPill.dy <= 1.5 && openPill.dw <= 1.5, `the section pill sits on the active chip's wrapped row (${JSON.stringify(openPill)})`);
    await shot('tabs-library-apps-expanded-1280');
    // Up and Down move between wrapped rows.
    await evaluate(`document.querySelectorAll('.izk-jump-chip')[0]?.focus()`);
    const firstTop = await evaluate(`document.querySelectorAll('.izk-jump-chip')[0].getBoundingClientRect().top`);
    await press('ArrowDown', 'ArrowDown', 40);
    const downChip = await evaluate(`(() => { const a = document.activeElement; const chips = [...document.querySelectorAll('.izk-jump-chip')]; return { chip: chips.includes(a), text: a?.textContent?.trim() || '', top: a?.getBoundingClientRect().top ?? 0 }; })()`);
    assert.ok(downChip.chip && downChip.top > firstTop + 8, `Arrow Down moves to a chip on the next wrapped row (${JSON.stringify(downChip)})`);
    await press('ArrowUp', 'ArrowUp', 38);
    const upChip = await evaluate(`(() => { const a = document.activeElement; const chips = [...document.querySelectorAll('.izk-jump-chip')]; return { chip: chips.includes(a), top: a?.getBoundingClientRect().top ?? 0 }; })()`);
    assert.ok(upChip.chip && Math.abs(upChip.top - firstTop) < 4, `Arrow Up moves back to the first wrapped row (${JSON.stringify(upChip)})`);
    await evaluate(`document.activeElement?.blur()`);
    // The wheel scrolls the page under the open bar (not the rail sideways),
    // and that page scroll folds the bar back to one slim row. Start from the
    // top: moving there first would fold an already open bar by itself.
    await evaluate(`(() => { document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.izk-jumpbar-rail').scrollTo({ left: 0, behavior: 'instant' }); })()`);
    await pause(300);
    if (!(await evaluate(`document.querySelector('.izk-jumpbar')?.dataset.expanded === 'true'`))) {
      await evaluate(`document.querySelector('.izk-jump-toggle').click()`);
      await wait(`document.querySelector('.izk-jumpbar')?.dataset.expanded === 'true'`);
    }
    await pause(250);
    const openRailBox = await evaluate(`(() => { const r = document.querySelector('.izk-jumpbar-rail').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + 16 }; })()`);
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: openRailBox.x, y: openRailBox.y });
    await evaluate(`(() => { window.__openWheelPrevented = null; window.addEventListener('wheel', (e) => { window.__openWheelPrevented = e.defaultPrevented; }, { once: true }); })()`);
    await call('Input.dispatchMouseEvent', { type: 'mouseWheel', x: openRailBox.x, y: openRailBox.y, deltaX: 0, deltaY: 140 });
    await pause(450);
    const openWheel = await evaluate(`(() => ({ prevented: window.__openWheelPrevented, page: document.querySelector('.nova-content').scrollTop, railLeft: document.querySelector('.izk-jumpbar-rail').scrollLeft }))()`);
    assert.equal(openWheel.prevented, false, 'the wheel falls through to the page while the bar is open');
    assert.ok(openWheel.page > 10, `the page scrolls under the open bar (got ${openWheel.page})`);
    assert.ok(openWheel.railLeft <= 1, `the open rail does not scroll sideways on the wheel (got ${openWheel.railLeft})`);
    // The page moved, so the open bar folds itself back to one slim row.
    await wait(`document.querySelector('.izk-jumpbar')?.dataset.expanded !== 'true'`);
    const afterWheel = await evaluate(`(() => { const r = document.querySelector('.izk-jumpbar').getBoundingClientRect(); return { h: r.height, expanded: document.querySelector('.izk-jump-toggle')?.getAttribute('aria-expanded') }; })()`);
    assert.equal(afterWheel.expanded, 'false', 'scrolling the page folds the open section bar');
    assert.ok(afterWheel.h <= 50, `the section bar is one slim row after the page scrolls (got ${afterWheel.h}px)`);
    await evaluate(`document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' })`);
    await pause(350);
    // Open it again, then pick Money: the pick folds it and lands below the slim row.
    await evaluate(`document.querySelector('.izk-jump-toggle').click()`);
    await wait(`document.querySelector('.izk-jumpbar')?.dataset.expanded === 'true'`);
    await pause(400);
    await evaluate(`[...document.querySelectorAll('.izk-jump-chip')].find((b) => b.textContent.includes('Money'))?.click()`);
    await wait(`document.querySelector('.izk-jumpbar')?.dataset.expanded !== 'true'`);
    let picked = { active: '', expanded: 'true', h: 99, secTop: 0, navBottom: 0 };
    for (let i = 0; i < 30; i++) {
      picked = await evaluate(`(() => { const nav = document.querySelector('.izk-jumpbar').getBoundingClientRect(); const sec = document.querySelector('#apps-money').getBoundingClientRect(); const t = document.querySelector('.izk-jump-toggle'); return { active: document.querySelector('.izk-jump-chip[aria-current="location"]')?.textContent?.trim() || '', expanded: t?.getAttribute('aria-expanded'), h: nav.height, secTop: sec.top, navBottom: nav.bottom }; })()`);
      if (/Money/i.test(picked.active) && picked.secTop >= picked.navBottom + 4 && picked.secTop <= picked.navBottom + 40) break;
      await pause(150);
    }
    assert.match(picked.active, /Money/i, 'a pick from the open bar jumps to that section');
    assert.equal(picked.expanded, 'false', 'a pick folds the bar back to a slim row');
    assert.ok(picked.h <= 50, `the bar returns to one slim row after a pick (got ${picked.h}px)`);
    assert.ok(picked.secTop >= picked.navBottom + 4 && picked.secTop <= picked.navBottom + 40, `a pick from the open bar lands below the slim row (${JSON.stringify(picked)})`);
    // Escape folds the open bar too, and puts focus back on the key.
    await evaluate(`(() => { document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.izk-jumpbar-rail').scrollTo({ left: 0, behavior: 'instant' }); })()`);
    await pause(350);
    // Opening with the key focused: Tab then walks into the revealed chips,
    // not out to whatever button sits after the bar on the page.
    await evaluate(`(() => { const t = document.querySelector('.izk-jump-toggle'); t?.focus(); t?.click(); })()`);
    await wait(`document.querySelector('.izk-jumpbar')?.dataset.expanded === 'true'`);
    await pause(300);
    await press('Tab', 'Tab', 9);
    const tabbed = await evaluate(`(() => { const a = document.activeElement; return { chip: !!a?.classList?.contains('izk-jump-chip'), text: a?.textContent?.trim() || '' }; })()`);
    assert.ok(tabbed.chip, `Tab from the open key lands on a section chip, not the page behind (${JSON.stringify(tabbed)})`);
    await press('Escape', 'Escape', 27);
    await wait(`document.querySelector('.izk-jumpbar')?.dataset.expanded !== 'true'`);
    const escaped = await evaluate(`(() => { const nav = document.querySelector('.izk-jumpbar').getBoundingClientRect(); const t = document.querySelector('.izk-jump-toggle'); return { h: nav.height, expanded: t?.getAttribute('aria-expanded'), focused: document.activeElement === t }; })()`);
    assert.equal(escaped.expanded, 'false', 'Escape folds the open section bar');
    assert.ok(escaped.h <= 50, `the bar is one slim row again after Escape (got ${escaped.h}px)`);
    assert.equal(escaped.focused, true, 'Escape puts focus back on the All/Minimise key');
    await pause(650);
    await evaluate(`(() => { document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.izk-jumpbar-rail').scrollTo({ left: 0, behavior: 'instant' }); document.activeElement?.blur(); })()`);
    await pause(250);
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

    // --- Settings: all 32 registered sections in one row; a jump opens and lands below it.
    await clickDock('Settings');
    await clickSub('Settings');
    await evaluate(`document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' })`);
    await wait(`document.querySelectorAll('.izk-jump-chip').length === 32`);
    await pause(500);
    const expectedSettingsJumps = [
      'settings-easy','settings-brain','settings-offline-ai','settings-shortcuts','settings-quick-touch','settings-execution','settings-permissions','settings-theme',
      'settings-layout','settings-look','settings-glow','settings-air','settings-system','settings-autonomous','settings-boost','style-looks','style-layouts',
      'settings-flstudio','settings-phone','settings-android','settings-discord','settings-tv','settings-extension','settings-access','settings-sites','settings-activity',
      'settings-mydata','settings-help','settings-bug','settings-updates','settings-follow','settings-support',
    ];
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('.izk-jump-chip')].map(b=>b.dataset.jump)`), expectedSettingsJumps, 'Settings rail lists all registered sections in order');
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('.izk-jump-chip')].map(b=>b.dataset.jump).filter(id=>!id.startsWith('style-')&&!document.getElementById(id))`), [], 'All on-page Settings jumps have destinations');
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
    // The pill slides with a spring; under a slow CI runner it can take a
    // moment to settle, so wait for it to line up instead of one fixed pause.
    let settingsPill = null;
    for (let i = 0; i < 30; i++) {
      settingsPill = await evaluate(`(() => { const t = document.querySelector('.izk-jump-thumb'); const a = document.querySelector('.izk-jump-chip[aria-current="location"]'); if (!t || !a) return null; const tr = t.getBoundingClientRect(), ar = a.getBoundingClientRect(); return { left: tr.left, aligned: Math.abs(tr.left - ar.left) <= 1.5 && Math.abs(tr.width - ar.width) <= 1.5 }; })()`);
      if (settingsPill && settingsPill.aligned) break;
      await pause(150);
    }
    assert.ok(settingsPill && settingsPill.aligned, `the section pill slides under the picked Settings chip (${JSON.stringify(settingsPill)})`);
    await shot('tabs-settings-jump-1280');
    // The last Settings section is marked at the bottom, and the active chip scrolls into the rail.
    await evaluate(`(() => { const c = document.querySelector('.nova-content'); c.scrollTo({ top: c.scrollHeight, behavior: 'instant' }); })()`);
    let settingsBottom = { text: '', inRail: false };
    for (let i = 0; i < 30; i++) {
      settingsBottom = await evaluate(`(() => { const a = document.querySelector('.izk-jump-chip[aria-current="location"]'); const rail = document.querySelector('.izk-jumpbar-rail').getBoundingClientRect(); const r = a.getBoundingClientRect(); return { text: a ? a.textContent.trim() : '', inRail: r.left >= rail.left - 1 && r.right <= rail.right + 1 }; })()`);
      if (/Support Izuki/i.test(settingsBottom.text) && settingsBottom.inRail) break;
      await pause(150);
    }
    assert.match(settingsBottom.text, /Support Izuki/i, `the last Settings chip is marked at the bottom (got ${settingsBottom.text})`);
    assert.ok(settingsBottom.inRail, `the active Settings chip scrolls into the rail (${JSON.stringify(settingsBottom)})`);
    // The farthest Settings jump is now Support, not Updates. Both targets
    // must still be reachable from the top. The scroll spy deliberately marks
    // Support at the very bottom, even when Updates is near the same scroll limit.
    await evaluate(`document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' })`);
    await pause(400);
    await evaluate(`document.querySelector('[data-jump="settings-updates"]').click()`);
    await wait(`(() => { const c=document.querySelector('.nova-content').getBoundingClientRect(); const r=document.querySelector('#settings-updates').getBoundingClientRect(); const n=document.querySelector('.izk-jumpbar').getBoundingClientRect(); return r.bottom > n.bottom && r.top < c.bottom; })()`, 5000);
    await evaluate(`document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' })`);
    await pause(400);
    await evaluate(`document.querySelector('[data-jump="settings-support"]').click()`);
    await wait(`document.querySelector('.izk-jump-chip[aria-current="location"]')?.dataset?.jump === 'settings-support'`, 5000);
    let support = { id: '', inRail: false, visible: false };
    for (let i = 0; i < 30; i++) {
      support = await evaluate(`(() => { const a = document.querySelector('.izk-jump-chip[aria-current="location"]'); const rail = document.querySelector('.izk-jumpbar-rail').getBoundingClientRect(); const r = a.getBoundingClientRect(); const c = document.querySelector('.nova-content').getBoundingClientRect(); const section = document.querySelector('#settings-support').getBoundingClientRect(); const bar = document.querySelector('.izk-jumpbar').getBoundingClientRect(); return { id: a.dataset.jump, inRail: r.left >= rail.left - 1 && r.right <= rail.right + 1, visible: section.bottom > bar.bottom && section.top < c.bottom }; })()`);
      if (support.id === 'settings-support' && support.inRail && support.visible) break;
      await pause(150);
    }
    assert.equal(support.id, 'settings-support', 'clicking the farthest Settings section marks it');
    assert.ok(support.inRail && support.visible, `the clicked Support chip stays in the rail and its section is visible (${JSON.stringify(support)})`);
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

    console.log('tabs-check: trusted dock click/fold, dock marker and Alt shortcuts, sliding tab deck with sheen/arrows/drag, all five Library pages, arrow keys, sliding section pill, mouse drag and wheel/arrows with edge fall-through, bottom spy, jump landing, expand/minimise section bar and 1280/760/460 layouts pass.');
  } finally {
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    try { staticServer?.close(); } catch { }
    if (profile) { try { fs.rmSync(profile, { recursive: true, force: true }); } catch { } }
  }
})().catch((e) => { console.error(e); process.exit(1); });
