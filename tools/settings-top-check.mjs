// The Settings jump bar must be fully visible when it sticks, and a jump must
// land the section below it, not underneath it. While the search runs, the bar
// and the search use one list and the bar keeps only the matching chips. Runs
// the real SettingsTab in a browser; screenshots go to IZUKI_SHOTS when set.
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

    // All 32 opens the bar into wrapped rows so no section needs sideways scrolling.
    const toggle = await evaluate(`(() => { const b = document.querySelector('.izk-jump-toggle'); if (!b) return null; const r = b.getBoundingClientRect(); return { expanded: b.getAttribute('aria-expanded'), text: b.textContent.replace(/\\s+/g, ' ').trim(), inside: r.left >= -0.5 && r.right <= innerWidth + 0.5 }; })()`);
    assert(toggle, 'the overflowing Settings bar shows an expand key');
    assert.equal(toggle.expanded, 'false', 'the Settings bar starts folded');
    assert.match(toggle.text, /All 32/, 'the expand key says All 32');
    assert(toggle.inside, `the expand key stays inside the window: ${JSON.stringify(toggle)}`);
    await evaluate(`document.querySelector('.izk-jump-toggle').click()`);
    await pause(600);
    const opened = await evaluate(`(() => {
      const rail = document.querySelector('.izk-jumpbar-rail');
      const rr = rail.getBoundingClientRect();
      const rects = [...document.querySelectorAll('.izk-jump-chip')].map((c) => c.getBoundingClientRect());
      const tr = document.querySelector('.izk-jump-toggle').getBoundingClientRect();
      return {
        rows: new Set(rects.map((r) => Math.round(r.top))).size,
        allInside: rects.every((r) => r.left >= rr.left - 1 && r.right <= rr.right + 1 && r.top >= rr.top - 1 && r.bottom <= rr.bottom + 1 && r.left >= -0.5 && r.right <= innerWidth + 0.5),
        arrows: document.querySelectorAll('.izk-jump-arrow').length,
        scrollW: rail.scrollWidth, clientW: rail.clientWidth,
        overflow: getComputedStyle(rail).overflowX,
        toggleText: document.querySelector('.izk-jump-toggle').textContent.trim(),
        toggleInside: tr.left >= -0.5 && tr.right <= innerWidth + 0.5,
        pageSideways: document.documentElement.scrollWidth > innerWidth + 1,
      };
    })()`);
    assert(opened.rows >= 2, `the open Settings bar wraps onto rows: ${JSON.stringify(opened)}`);
    assert(opened.allInside, `every Settings chip is inside the open bar: ${JSON.stringify(opened)}`);
    assert.equal(opened.arrows, 0, 'the edge arrows hide while every Settings section is shown');
    assert(opened.scrollW <= opened.clientW + 2, `the open Settings rail does not scroll sideways: ${JSON.stringify(opened)}`);
    assert.notEqual(opened.overflow, 'auto', 'the open Settings rail does not scroll sideways');
    assert.match(opened.toggleText, /Minimise/, 'the open Settings bar shows Minimise');
    assert(opened.toggleInside, 'the Minimise key stays inside the window');
    assert.equal(opened.pageSideways, false, 'the open Settings bar does not make the page scroll sideways');
    await shot('settings-top-expanded.png');
    // Picking Privacy from the open bar folds the bar and lands below the slim row.
    await evaluate(`[...document.querySelectorAll('.izk-jump-chip')].find((b) => b.textContent.includes('Privacy'))?.click()`);
    let folded = null;
    for (let i = 0; i < 25; i++) {
      folded = await evaluate(`(() => { const main = document.querySelector('#settings-main'); const bar = document.querySelector('.izk-jumpbar'); const br = bar.getBoundingClientRect(); const sec = document.querySelector('#settings-access').getBoundingClientRect(); const t = document.querySelector('.izk-jump-toggle'); return { expanded: bar.dataset.expanded ?? null, keyExpanded: t?.getAttribute('aria-expanded'), barHeight: br.height, barBottom: br.bottom, sectionTop: sec.top, scrollTop: main.scrollTop, active: document.querySelector('.izk-jump-chip[aria-current="location"]')?.textContent?.trim() || '' }; })()`);
      if (folded.expanded === null && folded.sectionTop >= folded.barBottom + 4 && folded.sectionTop <= folded.barBottom + 40 && /Privacy/.test(folded.active)) break;
      await pause(150);
    }
    assert.equal(folded.expanded, null, 'picking from the open Settings bar folds it');
    assert.equal(folded.keyExpanded, 'false', 'the key reads folded again after a pick');
    assert.ok(folded.barHeight <= 50, `the Settings bar returns to one slim row after a pick: ${JSON.stringify(folded)}`);
    assert.match(folded.active, /Privacy/, 'picking Privacy marks it');
    assert(folded.sectionTop >= folded.barBottom + 4 && folded.sectionTop <= folded.barBottom + 40, `Privacy lands below the slim bar: ${JSON.stringify(folded)}`);
    await shot('settings-top-folded.png');
    // Search and the section bar share one list: while a search runs, the bar
    // keeps only the chips for sections that match, and clearing brings all back.
    const barState = () => evaluate(`(() => {
      const chips = [...document.querySelectorAll('.izk-jump-chip')].map((b) => b.textContent.replace(/\\s+/g, ' ').trim());
      const vis = [...document.querySelectorAll('[data-izk-section-scope] [data-izk-section]')].filter((el) => el.style.display !== 'none');
      const shown = new Set(vis);
      const blind = [...document.querySelectorAll('.izk-jump-chip')].filter((b) => {
        const id = b.dataset.jump;
        if (id.startsWith('style-')) return false;
        const el = document.getElementById(id);
        if (!el) return true;
        const card = el.closest('[data-izk-section]') || el.querySelector('[data-izk-section]');
        return !!card && !shown.has(card);
      }).map((b) => b.dataset.jump);
      return { bar: !!document.querySelector('.izk-jumpbar'), chips, vis: vis.length, blind, picks: [...document.querySelectorAll('button.izk-pill.izk-no-drag')].map((b) => b.textContent.trim()) };
    })()`);
    const setSearch = async (text) => {
      await evaluate(`(() => { const el = document.querySelector('[aria-label="Search settings"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, ${JSON.stringify(text)}); el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
      await pause(300);
    };

    // Every chip points at a real part of the Settings page.
    const resting = await barState();
    assert.equal(resting.chips.length, 32, 'the bar lists one chip per Settings section');
    const chipTargets = await evaluate(`(() => [...document.querySelectorAll('.izk-jump-chip')].map((b) => {
      const id = b.dataset.jump;
      const style = id.startsWith('style-');
      const el = style ? null : document.getElementById(id);
      return { id, ok: style ? !document.getElementById(id) : !!el, card: style || !!(el && (el.hasAttribute('data-izk-section') || el.querySelector('[data-izk-section]'))) };
    }))()`);
    assert(chipTargets.every((c) => c.ok), `a chip points at no section on the page: ${JSON.stringify(chipTargets.filter((c) => !c.ok))}`);
    // Easy settings and Offline AI are plain blocks on the page, not foldable cards.
    const notCard = chipTargets.filter((c) => !c.card).map((c) => c.id).sort();
    assert.deepEqual(notCard, ['settings-easy', 'settings-offline-ai'], `a section chip points at something that is not a Settings card: ${JSON.stringify(chipTargets)}`);

    // Every top-level card on the Settings page has a chip in the bar.
    const orphans = await evaluate(`(() => {
      const chips = new Set([...document.querySelectorAll('.izk-jump-chip')].map((b) => b.dataset.jump));
      return [...document.querySelectorAll('[data-izk-section-scope] [data-izk-section]')]
        .filter((el) => !el.parentElement.closest('[data-izk-section]'))
        .map((el) => el.id || el.parentElement.id || '')
        .filter((anchor) => !anchor || !chips.has(anchor));
    })()`);
    assert.deepEqual(orphans, [], 'a top-level Settings card has no chip: ' + JSON.stringify(orphans));

    // A keyword only in the list entry ("boost") shows the PC Care card and its chip.
    await setSearch('boost');
    const boost = await barState();
    assert.deepEqual(boost.chips, ['🛡️ PC Care'], `searching "boost" keeps only the PC Care chip: ${JSON.stringify(boost.chips)}`);
    assert.equal(boost.vis, 1, 'searching "boost" shows only the PC Care card');
    assert(boost.picks.includes('PC Care'), `the suggestion row uses the same list: ${JSON.stringify(boost.picks)}`);
    assert.deepEqual(boost.blind, [], 'a chip in the bar points at a hidden section');

    // "privacy" keeps the privacy cards and their chips, nothing else.
    await setSearch('privacy');
    const priv = await barState();
    // The Follow card links to Privacy, so its words match too.
    assert.deepEqual(priv.chips.slice().sort(), ['🌐 Sites', '📝 What Izuki did', '📣 Follow Izuki', '🔒 Privacy', '🗂️ Your data'].sort(), `searching "privacy" keeps the privacy chips: ${JSON.stringify(priv.chips)}`);
    assert(priv.chips.length < 32 && !priv.chips.some((c) => /Phone|AI|PC Care/.test(c)), 'unrelated chips leave the bar while searching');
    assert.deepEqual(priv.blind, [], 'a chip in the bar points at a hidden section');
    await shot('settings-search-filter.png');
    // A filtered chip works like any other: it clears the search and lands on its section.
    await evaluate(`[...document.querySelectorAll('.izk-jump-chip')].find((b) => b.textContent.includes('Sites'))?.click()`);
    await pause(900);
    const siteJump = await evaluate(`(() => { const el = document.getElementById('settings-sites'); const main = document.querySelector('#settings-main'); const r = el.getBoundingClientRect(); const bar = document.querySelector('.izk-jumpbar').getBoundingClientRect(); return { q: document.querySelector('[aria-label="Search settings"]').value, chips: document.querySelectorAll('.izk-jump-chip').length, top: r.top, barBottom: bar.bottom, visible: r.height > 0, scrollTop: main.scrollTop }; })()`);
    assert.equal(siteJump.q, '', 'picking a filtered chip clears the search');
    assert.equal(siteJump.chips, 32, 'picking a filtered chip brings every chip back');
    assert.equal(siteJump.visible, true, 'picking a filtered chip shows its section');
    assert(siteJump.scrollTop > 0, 'picking a filtered chip scrolls to its section');


    // The suggestion row's name and its chip come from the same entry.
    await setSearch('dictate');
    const dictate = await barState();
    assert.deepEqual(dictate.chips, ['⌨️ Shortcuts'], `searching "dictate" keeps the Shortcuts chip: ${JSON.stringify(dictate.chips)}`);
    assert(dictate.picks.includes('Shortcuts & hotkeys'), `the suggestion row uses the full section name: ${JSON.stringify(dictate.picks)}`);

    // The dead old suggestion ("Desktop mate") is gone.
    await setSearch('shimeji');
    const dead = await barState();
    assert.equal(dead.bar, false, 'the bar steps aside when nothing matches');
    assert(!dead.picks.some((p) => /mate|shimeji/i.test(p)), `the dead Desktop mate suggestion is gone: ${JSON.stringify(dead.picks)}`);
    await shot('settings-search-none.png');

    // Style shortcuts show only while they match.
    await setSearch('wallpaper');
    const style = await barState();
    assert.deepEqual(style.chips, ['🎨 Looks & tweaks'], `searching "wallpaper" shows the Style shortcut chip: ${JSON.stringify(style.chips)}`);
    await setSearch('privacy');
    assert(!(await barState()).chips.some((c) => /Looks|layouts/.test(c)), 'Style chips hide while they do not match');

    // Cards that used to have no chip ("support", "android") keep their chip while searching.
    await setSearch('support');
    const sup = await barState();
    assert(sup.bar && sup.chips.includes('☕ Support Izuki'), 'searching "support" keeps the Support Izuki chip: ' + JSON.stringify(sup.chips));
    assert.deepEqual(sup.blind, [], 'a chip in the bar points at a hidden section');
    await setSearch('android');
    const and = await barState();
    assert(and.chips.includes('🤖 Android'), 'searching "android" keeps the Android chip: ' + JSON.stringify(and.chips));
    assert.deepEqual(and.blind, [], 'a chip in the bar points at a hidden section');

    // Plain blocks match by the words they show too, and keep the card that holds them.
    await setSearch('routine tasks');
    const routine = await barState();
    assert(routine.chips.includes('✨ Easy'), 'searching "routine tasks" keeps the Easy chip: ' + JSON.stringify(routine.chips));
    await setSearch('offline download');
    const offline = await barState();
    assert(offline.chips.includes('📴 Offline AI'), 'searching "offline download" keeps the Offline AI chip: ' + JSON.stringify(offline.chips));
    assert.equal(await evaluate("document.querySelector('#settings-brain').style.display !== 'none' && document.getElementById('settings-offline-ai').checkVisibility()"), true, 'the brain card stays around the Offline AI block while it matches');
    assert.deepEqual(offline.blind, [], 'a chip in the bar points at a hidden section');

    // Clear brings every chip and every card back.
    await evaluate(`document.querySelector('[data-izk-clear-search]').click()`);
    await pause(300);
    const back = await barState();
    assert.equal(back.bar, true, 'the bar comes back after Clear');
    assert.equal(back.chips.length, 32, 'Clear brings every chip back');
    assert.deepEqual(back.blind, [], 'a chip in the bar points at a hidden section');
    assert(back.vis >= 20, `Clear brings every Settings card back: ${back.vis}`);

    // A suggestion clears the search and lands on the section it names.
    await setSearch('offline');
    const off = await barState();
    assert(off.chips.includes('📴 Offline AI'), `searching "offline" keeps the Offline AI chip: ${JSON.stringify(off.chips)}`);
    await evaluate(`[...document.querySelectorAll('button.izk-pill.izk-no-drag')].find((b) => b.textContent.trim() === 'Offline AI on this PC')?.click()`);
    await pause(800);
    const jumpedOff = await evaluate(`(() => { const el = document.getElementById('settings-offline-ai'); const r = el ? el.getBoundingClientRect() : null; return { q: document.querySelector('[aria-label="Search settings"]').value, chips: document.querySelectorAll('.izk-jump-chip').length, visible: !!r && r.height > 0, open: document.querySelector('#settings-brain [data-izk-section-toggle]')?.getAttribute('aria-expanded') }; })()`);
    assert.equal(jumpedOff.q, '', 'picking a suggestion clears the search');
    assert.equal(jumpedOff.chips, 32, 'picking a suggestion brings every chip back');
    assert.equal(jumpedOff.visible, true, 'picking a suggestion shows Offline AI');
    assert.equal(jumpedOff.open, 'true', 'picking a suggestion opens the card that holds Offline AI');

    // An open bar folds by itself when the page scrolls under it, when you
    // press somewhere else, or when focus leaves it.
    const reopen = async () => {
      await evaluate(`(() => { const t = document.querySelector('.izk-jump-toggle'); t.focus(); t.click(); })()`);
      await pause(500);
      const state = await evaluate(`(() => ({ expanded: document.querySelector('.izk-jumpbar').dataset.expanded === 'true', keyExpanded: document.querySelector('.izk-jump-toggle')?.getAttribute('aria-expanded') }))()`);
      assert.equal(state.expanded, true, 'the Settings bar opens again');
    };
    const foldedState = async () => evaluate(`(() => { const bar = document.querySelector('.izk-jumpbar'); const t = document.querySelector('.izk-jump-toggle'); const r = bar.getBoundingClientRect(); return { expanded: bar.dataset.expanded ?? null, keyExpanded: t?.getAttribute('aria-expanded'), height: r.height }; })()`);

    // 1) Scroll the page under the open bar.
    await reopen();
    await evaluate(`document.querySelector('#settings-main').scrollTo({ top: 0, behavior: 'instant' })`);
    await pause(450);
    let auto = await foldedState();
    assert.equal(auto.expanded, null, 'scrolling the page folds the open Settings bar');
    assert.equal(auto.keyExpanded, 'false', 'the key reads folded after a scroll');
    assert.ok(auto.height <= 50, `the Settings bar is one slim row after a scroll: ${JSON.stringify(auto)}`);

    // 2) Click a real section control below the bar: it must act, and the bar
    // folds on that same click (not on the press, which would move the page
    // away under the pointer).
    await evaluate(`document.querySelector('#settings-main').scrollTo({ top: 300, behavior: 'instant' })`);
    await pause(350);
    await reopen();
    const control = await evaluate(`(() => {
      const bar = document.querySelector('.izk-jumpbar').getBoundingClientRect();
      const el = [...document.querySelectorAll('#settings-main button[aria-expanded]')].find((x) => !x.closest('.izk-jumpbar') && x.getClientRects().length && (() => { const r = x.getBoundingClientRect(); return r.top > bar.bottom + 12 && r.bottom < innerHeight - 8 && r.left > 40 && r.right < innerWidth - 40; })());
      if (!el) return null;
      const r = el.getBoundingClientRect();
      window.__autoFoldEl = el;
      window.__autoFoldBefore = el.getAttribute('aria-expanded');
      window.__autoFoldHit = null;
      document.addEventListener('click', (e) => { window.__autoFoldHit = e.target === el ? 'control' : 'elsewhere'; }, { capture: true, once: true });
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    })()`);
    assert.ok(control && control.x > 0 && control.y > 0, 'the fixture shows a section control below the open bar');
    await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: control.x, y: control.y, button: 'left', buttons: 1, clickCount: 1 });
    await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: control.x, y: control.y, button: 'left', buttons: 0, clickCount: 1 });
    await pause(450);
    auto = await foldedState();
    assert.equal(await evaluate('window.__autoFoldHit'), 'control', 'the first click on a control outside the open bar still lands on that control');
    assert.notEqual(await evaluate('window.__autoFoldEl?.getAttribute("aria-expanded")'), await evaluate('window.__autoFoldBefore'), 'the section control below the open bar still acts on the first click');
    assert.equal(auto.expanded, null, 'a click outside the open Settings bar folds it');
    assert.ok(auto.height <= 50, `the Settings bar is one slim row after an outside click: ${JSON.stringify(auto)}`);
    // 3) Tab away: focus leaves the bar.
    await reopen();
    const focusedAway = await evaluate(`(() => { const other = [...document.querySelectorAll('#settings-main button, #settings-main input, #settings-main select')].find((el) => !el.closest('.izk-jumpbar') && !el.disabled && el.getClientRects().length); if (!other) return false; other.focus(); return document.activeElement === other; })()`);
    assert.equal(focusedAway, true, 'the fixture has a focusable control outside the bar');
    await pause(400);
    auto = await foldedState();
    assert.equal(auto.expanded, null, 'moving focus out of the open Settings bar folds it');
    assert.ok(auto.height <= 50, `the Settings bar is one slim row after focus leaves: ${JSON.stringify(auto)}`);
    await shot('settings-top-autofold.png');
    console.log('OK: the Settings jump bar is fully visible at rest and stuck, opens into wrapped rows, folds back on a pick, Escape, page scroll, outside click or focus leaving, and a jump lands below it.');
    console.log(JSON.stringify({ atRest, landed, stuck }, null, 2));
  } finally {
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    try { await server?.close(); } catch { }
    for (const dir of [profile]) if (dir) { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { } }
  }
})().catch((e) => { console.error(e); process.exit(1); });
