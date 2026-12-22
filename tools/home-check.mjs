// The redesigned home: layout at 1280, 760 and the 460 minimum, plus every
// starter path still works. Usage:
//   npx vite preview --port 8139
//   node tools/home-check.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const origin = process.env.IZUKI_HOME_ORIGIN || 'http://127.0.0.1:8139';
const chrome = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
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
const wait = async (expression) => {
  const until = Date.now() + 20000;
  while (Date.now() < until) {
    try { if (await evaluate(`Boolean(${expression})`)) return; } catch { /* loading */ }
    await pause(120);
  }
  throw Error(`Timed out: ${expression}`);
};
const size = (w, h) => call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });

const text = (sel) => evaluate(`document.querySelector(${JSON.stringify(sel)})?.textContent?.replace(/\\s+/g, ' ').trim() ?? ''`);
const rect = (sel) => evaluate(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; })()`);
const starters = () => evaluate(`[...document.querySelectorAll('.nova-ask .izk-starters button')].map((b) => b.innerText.replace(/\\s+/g, ' ').trim())`);
const clearInput = async () => {
  await evaluate(`(() => { const el = document.querySelector('#draw-command-input'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, ''); el.dispatchEvent(new Event('input', { bubbles: true })); return el.value; })()`);
  await wait(`document.querySelectorAll('.nova-ask .izk-starters button').length === 5`);
};
const clickStarter = async (label) => {
  await evaluate(`[...document.querySelectorAll('.nova-ask .izk-starters button')].find((b) => b.innerText.includes(${JSON.stringify(label)}))?.click()`);
  await pause(250);
};
const inputValue = () => evaluate(`document.querySelector('#draw-command-input')?.value ?? ''`);

(async () => {
  try {
    profile = fs.mkdtempSync(path.join(root, '.work', 'home-check-browser-'));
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
    await pause(1000);
    for (let i = 0; i < 4; i++) {
      const closed = await evaluate(`(() => { const b = document.querySelector('[aria-label="Close"]'); if (b) { b.click(); return true; } return false; })()`);
      if (!closed) break;
      await pause(600);
    }
    await pause(500);

    // --- 1280: the statement, the line, the verbs ---
    assert.equal(await evaluate(`document.querySelectorAll('.nova-hero h1').length`), 1, 'home hero is on the page');
    assert.match(await text('.nova-hero h1'), /Hello\.\s*What do you want done\?/, 'hero keeps the owner\'s words');
    const h1Size = await evaluate(`parseFloat(getComputedStyle(document.querySelector('.nova-hero h1')).fontSize)`);
    assert(h1Size >= 34 && h1Size <= 46, `headline is a calm size, not a display banner (got ${h1Size})`);
    assert.equal((await starters()).length, 5, 'five starters');
    assert.equal(await text('.nova-ask-label'), 'Ask Izuki', 'the line is labelled');
    assert.equal(await text('.nova-live .nova-eyebrow'), 'Live', 'the stage names its live state');
    assert.ok((await text('.nova-live-word')).length > 0, 'the live word is real');
    const submit = await evaluate(`(() => { const s = getComputedStyle(document.querySelector('.nova-ask button[type="submit"]')); return { img: s.backgroundImage, bg: s.backgroundColor, fg: s.color }; })()`);
    assert.equal(submit.img, 'none', 'the send button is one solid key, never a neon gradient');
    assert.equal(submit.bg, 'rgb(238, 240, 244)', 'a soft-white key');
    assert.equal(submit.fg, 'rgb(11, 12, 16)', 'dark glyph on the key');
    const look = await evaluate(`(() => {
      const h = document.querySelector('.nova-hero h1');
      const e = h?.querySelector('em');
      const shown = (sel) => { const el = document.querySelector(sel); return el ? getComputedStyle(el).display : 'missing'; };
      const blurOf = (sel) => { const st = getComputedStyle(document.querySelector(sel)); return st.backdropFilter && st.backdropFilter !== 'none' ? st.backdropFilter : st.webkitBackdropFilter; };
      const sheet = getComputedStyle(document.querySelector('.izk-sheet'));
      return {
        emImg: e ? getComputedStyle(e).backgroundImage : '',
        emFill: e ? getComputedStyle(e).webkitTextFillColor : '',
        aurora: shown('.izk-aurora'), cosmic: shown('.izk-cosmic'), live: shown('.izk-live'),
        pointer: shown('.izk-pointer-light'), sweep: getComputedStyle(document.querySelector('.izk-sheet'), '::before').display,
        sheetBg: sheet.backgroundImage,
        dockBlur: blurOf('.nova-dock'), colBlur: blurOf('.nova-stage-col'),
      };
    })()`);
    assert.match(look.emImg, /linear-gradient/, 'the headline word wears the gradient');
    assert.notEqual(look.aurora, 'none', 'the aurora light sits behind the page');
    assert.equal(look.cosmic, 'none', 'no starfield behind the page');
    assert.equal(look.pointer, 'none', 'no pointer light behind the page');
    assert.equal(look.live, 'none', 'no moving field behind the page');
    assert.notEqual(look.sweep, 'none', 'the glass sweep lies over the page');
    assert.match(look.sheetBg, /radial-gradient/, 'the sheet has layered gradient light');
    assert.notEqual(look.dockBlur, 'none', 'the dock is frosted glass');
    assert.notEqual(look.colBlur, 'none', 'the stage panel is frosted glass');
    assert.ok((await evaluate('document.documentElement.scrollWidth')) <= 1280, 'no sideways scroll at 1280');

    // --- every starter still starts its real sentence, and the lists open ---
    await clickStarter('Use my PC');
    assert.equal(await inputValue(), 'Open ', 'Use my PC fills "Open "');
    await clearInput();
    await clickStarter('Research');
    assert.equal(await inputValue(), 'Research ', 'Research fills "Research "');
    await clearInput();
    await clickStarter('Build');
    assert.equal(await inputValue(), 'Build ', 'Build fills "Build "');
    await clearInput();
    await clickStarter('Create');
    await wait(`document.querySelector('[aria-label="Create: things to do now"]')`);
    const createIdeas = await evaluate(`[...document.querySelectorAll('[aria-label="Create: things to do now"] button')].map((b) => b.innerText.trim())`);
    assert(createIdeas.some((t) => t.includes('Slides')), 'Create lists Slides');
    await evaluate(`[...document.querySelectorAll('[aria-label="Create: things to do now"] button')].find((b) => b.innerText.includes('Slides'))?.click()`);
    await pause(250);
    assert.equal(await inputValue(), 'Make a PowerPoint about ', 'Create → Slides fills its sentence');
    await clearInput();
    await clickStarter('Learn');
    await wait(`document.querySelector('[aria-label="Learn: things to do now"]')`);
    assert.ok((await evaluate(`document.querySelectorAll('[aria-label="Learn: things to do now"] button').length`)) >= 2, 'Learn lists real things to do');
    await evaluate(`[...document.querySelectorAll('[aria-label="Learn: things to do now"] button')].find((b) => b.innerText.includes('A topic'))?.click()`);
    await pause(250);
    assert.equal(await inputValue(), 'Teach me about ', 'Learn → A topic fills its sentence');
    await clearInput();

    // --- 760: one column, still composed, above the fold ---
    await size(760, 620);
    await pause(700);
    assert.equal(await evaluate(`document.querySelectorAll('.nova-stage-col').length`), 0, 'no stage column at 760');
    const h1Small = await evaluate(`parseFloat(getComputedStyle(document.querySelector('.nova-hero h1')).fontSize)`);
    assert(h1Small >= 28 && h1Small <= 38, `headline steps down at 760 (got ${h1Small})`);
    const field = await rect('.nova-ask .izk-command-dock');
    assert(field && field.y > 150 && field.bottom < 300, `the line sits above the fold (got ${JSON.stringify(field)})`);
    const cells = await evaluate(`[...document.querySelectorAll('.nova-ask .izk-starters button')].map((b) => { const r = b.getBoundingClientRect(); return { right: r.right, y: r.y }; })`);
    assert.equal(cells.length, 5, 'five verbs at 760');
    assert(cells.every((c) => c.right <= 760.5), 'every verb stays inside the window');
    assert.ok((await evaluate('document.documentElement.scrollWidth')) <= 760, 'no sideways scroll at 760');

    // --- 460: the app's minimum, two columns, no overflow ---
    await size(460, 560);
    await pause(700);
    assert.ok((await evaluate('document.documentElement.scrollWidth')) <= 460, 'no sideways scroll at 460');
    const grid = await evaluate(`(() => { const b = [...document.querySelectorAll('.nova-ask .izk-starters button')]; return { n: b.length, sameRow: b[0].getBoundingClientRect().y === b[1].getBoundingClientRect().y, third: b[2].getBoundingClientRect().y > b[0].getBoundingClientRect().y }; })()`);
    assert.equal(grid.n, 5, 'five verbs at 460');
    assert.ok(grid.sameRow && grid.third, 'verbs wrap to two columns at 460');
    assert.ok((await rect('.nova-hero h1')).h < 120, 'the headline stays compact at 460');

    // The learned headline is real, and one tap opens My Skills.
    await wait(`document.querySelector('.nova-learned')`);
    assert.equal(await text('.nova-learned'), 'Izuki can now do 1 of your 3 tasks', 'the headline uses the real skill record');
    await evaluate(`document.querySelector('.nova-learned')?.click()`);
    await wait(`document.querySelector('#apps-skills')`);
    assert.ok((await text('#apps-skills')).includes('My Skills'), 'the headline opens My Skills');

    console.log('home-check: 1280, 760 and 460 pass; five starter paths pass; headline opens My Skills');
  } finally {
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    if (profile) { try { fs.rmSync(profile, { recursive: true, force: true }); } catch { } }
  }
})().catch((e) => { console.error(e); process.exit(1); });
