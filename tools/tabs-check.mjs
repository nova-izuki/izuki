// PC tabs: the sub-tab deck, the left dock and the one-row section rail.
// Runs the real built app in headless Chrome. Usage:
//   npx vite preview --port 8139 --strictPort --host 127.0.0.1
//   node tools/tabs-check.mjs
// Shots go to IZUKI_SHOTS when set.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const origin = process.env.IZUKI_HOME_ORIGIN || 'http://127.0.0.1:8139';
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
    const dockBox = await evaluate(`(() => { const r = document.querySelector('.nova-dock').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + 40 }; })()`);
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: dockBox.x, y: dockBox.y });
    await pause(700);
    const hoverW = await evaluate(`document.querySelector('.nova-dock-btn').getBoundingClientRect().width`);
    assert.ok(hoverW >= 110, `reaching for the dock opens its labels (got ${hoverW})`);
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
    const watchChip = await evaluate(`document.querySelector('.izk-jump-chip[aria-current="location"]')?.textContent?.trim() || ''`);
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

    console.log('tabs-check: trusted dock click/fold, sliding tab deck, all five Library pages, arrow keys, one-row section rail, wheel/arrows with edge fall-through, bottom spy, jump landing and 1280/760/460 layouts pass.');
  } finally {
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    if (profile) { try { fs.rmSync(profile, { recursive: true, force: true }); } catch { } }
  }
})().catch((e) => { console.error(e); process.exit(1); });
