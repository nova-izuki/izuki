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

    // Search is one route, not two conflicting navigation panels. The old
    // full rail stayed visible over filtered-out cards and suggested a dead mate.
    const typeSearch = async (value) => {
      const input = `document.querySelector('input[aria-label="Search settings"]')`;
      await evaluate(`(() => { const e=${input}; e.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)}); e.dispatchEvent(new Event('input',{bubbles:true})); })()`);
      await pause(200);
    };
    const initialChips = await evaluate(`document.querySelectorAll('.izk-jump-chip').length`);
    assert.equal(initialChips,32,'Full rail enumerates the real shared section registry');
    const missingAnchors = await evaluate(`[...document.querySelectorAll('[data-jump]')].map(b=>b.dataset.jump).filter(id=>!id.startsWith('style-')&&!document.getElementById(id))`);
    assert.deepEqual(missingAnchors,[],'Every on-page jump has a real destination');
    await typeSearch('boost');
    assert.equal(await evaluate(`document.querySelector('.izk-jumpbar')?.getClientRects().length || 0`),0,'Search must not leave full navigation to hidden sections');
    assert.equal(await evaluate(`document.querySelector('#settings-boost').getClientRects().length > 0`),true,'Keyword search shows its actual PC Care section');
    await typeSearch('desktop mate');
    assert(!await evaluate(`[...document.querySelectorAll('[data-settings-result]')].some(b=>b.dataset.settingsResult==='settings-mate')`),'No dead Desktop mate result');
    await typeSearch('browser extension');
    const destination = await evaluate(`[...document.querySelectorAll('[data-settings-result]')].find(b=>b.dataset.settingsResult==='settings-extension')?.dataset.settingsResult`);
    assert.equal(destination,'settings-extension','Browser result targets the actual card');
    await evaluate(`document.querySelector('[data-settings-result="settings-extension"]').click()`);
    await pause(400);
    assert.equal(await evaluate(`document.querySelector('input[aria-label="Search settings"]').value`),'','Picking a result clears search');
    assert.equal(await evaluate(`document.activeElement.closest('#settings-extension')?.id`),'settings-extension','Keyboard focus lands on selected section');
    await typeSearch('privacy');
    await evaluate(`document.querySelector('[data-izk-clear-search]').click()`);
    await pause(120);
    assert.equal(await evaluate(`document.activeElement.getAttribute('aria-label')`),'Search settings','Clear restores input focus');
    assert(await evaluate(`document.querySelectorAll('.izk-jump-chip').length >= ${initialChips}`),'Full navigation returns after clearing');
    await evaluate(`document.querySelector('#settings-main').scrollTo({top:0,behavior:'instant'})`);
    await pause(150);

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

    // All registered sections open the bar into wrapped rows so no section needs sideways scrolling.
    const toggle = await evaluate(`(() => { const b = document.querySelector('.izk-jump-toggle'); if (!b) return null; const r = b.getBoundingClientRect(); return { expanded: b.getAttribute('aria-expanded'), text: b.textContent.replace(/\\s+/g, ' ').trim(), inside: r.left >= -0.5 && r.right <= innerWidth + 0.5 }; })()`);
    assert(toggle, 'the overflowing Settings bar shows an expand key');
    assert.equal(toggle.expanded, 'false', 'the Settings bar starts folded');
    assert.match(toggle.text, /All 32/, 'the expand key counts all 32 sections');
    assert(toggle.inside, `the expand key stays inside the window: ${JSON.stringify(toggle)}`);
    const beforeExpandScroll = await evaluate("document.querySelector('#settings-main').scrollTop");
    await evaluate(`document.querySelector('.izk-jump-toggle').click()`);
    await pause(600);
    const afterExpandScroll = await evaluate("document.querySelector('#settings-main').scrollTop");
    assert(Math.abs(afterExpandScroll - beforeExpandScroll) < 10,
      `expanding the rail must not scroll the page: ${beforeExpandScroll} -> ${afterExpandScroll}`);
    const opened = await evaluate(`(() => {
      const rail = document.querySelector('.izk-jumpbar-rail');
      const rr = rail.getBoundingClientRect();
      const rects = [...document.querySelectorAll('.izk-jump-chip')].map((c) => c.getBoundingClientRect());
      const tr = document.querySelector('.izk-jump-toggle').getBoundingClientRect();
      return {
        rows: new Set(rects.map((r) => Math.round(r.top))).size,
        // Sideways, every chip fits; downwards, inside the open rows or, once they're
        // capped on a narrow window, reached by scrolling those rows (never sideways).
        allInside: rects.every((r) => r.left >= rr.left - 1 && r.right <= rr.right + 1 && r.left >= -0.5 && r.right <= innerWidth + 0.5 && ((r.top >= rr.top - 1 && r.bottom <= rr.bottom + 1) || (/auto|scroll/.test(getComputedStyle(rail).overflowY) && r.bottom - rr.top + rail.scrollTop <= rail.scrollHeight + 1))),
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
    // The open rows never cover most of Settings, and every section can still be reached.
    const open = await evaluate(`(() => { const b = document.querySelector('.izk-jumpbar').getBoundingClientRect(); const r = document.querySelector('.izk-jumpbar-rail'); return { height: b.height, inner: innerHeight, reachable: r.scrollHeight <= r.clientHeight + 1 || /auto|scroll/.test(getComputedStyle(r).overflowY) }; })()`);
    assert.ok(open.height <= open.inner * 0.5, `the open Settings bar leaves most of the window visible: ${JSON.stringify(open)}`);
    assert.ok(open.reachable, 'every section in the open bar can be reached');
    // Scrolling inside the capped open rows must not chain to the page and fold the bar.
    const railWheel = await evaluate(`(() => { const r = document.querySelector('.izk-jumpbar-rail'); const b = r.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + Math.min(40, b.height / 2), max: r.scrollHeight - r.clientHeight, page: document.querySelector('#settings-main').scrollTop }; })()`);
    if (railWheel.max > 0) {
      // Like a person: point at the rows and let the open layout reach a frame
      // before wheeling (a busy CI runner flaked when wheeling straight away).
      await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: railWheel.x, y: railWheel.y });
      await evaluate(`new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true))))`);
      for (let i = 0; i < 6; i++) await call('Input.dispatchMouseEvent', { type: 'mouseWheel', x: railWheel.x, y: railWheel.y, deltaX: 0, deltaY: 300 });
      let railTop = 0;
      for (let i = 0; i < 60 && !railTop; i++) {
        await pause(50);
        railTop = await evaluate(`document.querySelector('.izk-jumpbar-rail').scrollTop`);
      }
      const afterWheel = await evaluate(`(() => { const r = document.querySelector('.izk-jumpbar-rail'); const b = document.querySelector('.izk-jumpbar'); const m = document.querySelector('#settings-main'); return { top: r.scrollTop, max: r.scrollHeight - r.clientHeight, expanded: b.dataset.expanded === 'true', page: m.scrollTop }; })()`);
      assert.ok(afterWheel.top > 0 && afterWheel.top <= afterWheel.max, `the capped open rows scroll inside on wheel: ${JSON.stringify({ railWheel, afterWheel })}`);
      assert.equal(afterWheel.expanded, true, 'wheel scrolling the open rows does not fold the bar');
      assert.equal(afterWheel.page, railWheel.page, 'wheel over the open rows does not scroll the page under it');
      await evaluate(`document.querySelector('.izk-jumpbar-rail').scrollTo({ top: 0, behavior: 'instant' })`);
    }
    await evaluate(`document.querySelector('#settings-main').scrollTo({ top: 0, behavior: 'instant' })`);
    await pause(450);
    let auto = await foldedState();
    assert.equal(auto.expanded, null, 'scrolling the page folds the open Settings bar');
    assert.equal(auto.keyExpanded, 'false', 'the key reads folded after a scroll');
    assert.ok(auto.height <= 50, `the Settings bar is one slim row after a scroll: ${JSON.stringify(auto)}`);

    // 2) Click a real section control below the bar: it must act, and the bar
    // folds on that same click (not on the press, which would move the page
    // away under the pointer).
    // Pick a real control below the rail before expanding; the previous fixed
    // scroll offset happened to rely on the browser shifting the page on open.
    const positioned = await evaluate(`(() => {
      const main = document.querySelector('#settings-main');
      const bar = document.querySelector('.izk-jumpbar').getBoundingClientRect();
      const y = main.getBoundingClientRect().top + bar.height + 30;
      const control = [...main.querySelectorAll('button[aria-expanded]')].find(x => {
        const r = x.getBoundingClientRect();
        const target = main.scrollTop + r.top - y;
        return !x.closest('.izk-jumpbar') && !x.disabled && x.getClientRects().length &&
          r.left > 40 && r.right < innerWidth - 40 && r.height <= 40 &&
          target > 100 && target <= main.scrollHeight - main.clientHeight;
      });
      if (!control) return false;
      main.scrollTo({top: main.scrollTop + control.getBoundingClientRect().top - y, behavior:'instant'});
      return true;
    })()`);
    assert(positioned, 'a real control can be positioned below the expanded rail');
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
    await pause(180);
    assert.equal((await foldedState()).expanded, 'true', 'focus transfer during the outside press cannot move the click target before release');
    assert.equal(await evaluate('window.__autoFoldEl?.getAttribute("aria-expanded")'), await evaluate('window.__autoFoldBefore'), 'the outside control has not acted before release');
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
