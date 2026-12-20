// Settings → PC Care in a real browser: one clear status and one smart button
// at the top, a row of health chips with their one-tap fixes, one "Look after
// my PC by itself" switch, and the rest folded under "Choose what it does"
// and "More tools". Runs the real SettingsTab against the preview's mock IPC.
//
// Usage: node tools/pc-care-check.mjs
//        IZUKI_SHOTS=C:/tmp/shots node tools/pc-care-check.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const edge = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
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
  const until = Date.now() + 60000;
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
const clickSwitch = (label) => evaluate(`(() => {
  const b = [...document.querySelectorAll('button[role=switch]')].find((x) => (x.getAttribute('aria-label') || '') === ${JSON.stringify(label)});
  if (!b) throw new Error('no switch: ' + ${JSON.stringify(label)});
  b.click();
  return true;
})()`);
const switchState = (label) => evaluate(`(() => {
  const b = [...document.querySelectorAll('button[role=switch]')].find((x) => (x.getAttribute('aria-label') || '') === ${JSON.stringify(label)});
  return b ? b.getAttribute('aria-checked') : null;
})()`);

const scrollTo = (selector, pad = 70) => evaluate(`(() => {
  const main = document.querySelector('#settings-main');
  const el = document.querySelector(${JSON.stringify(selector)});
  const top = main.scrollTop + el.getBoundingClientRect().top - main.getBoundingClientRect().top - ${pad};
  main.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
})()`);

(async () => {
  try {
    const { createServer } = await import('vite');
    fs.mkdirSync(path.join(root, '.work'), { recursive: true });
    const cacheDir = fs.mkdtempSync(path.join(root, '.work', 'vite-pccare-'));
    server = await createServer({
      configFile: path.join(root, 'vite.config.ts'),
      cacheDir,
      optimizeDeps: { force: true, entries: [path.join(root, 'tools/fixtures/settings-panel.html').split(path.sep).join('/')] },
      server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false },
    });
    await server.listen();
    const origin = server.resolvedUrls.local[0].replace(/\/$/, '');

    profile = fs.mkdtempSync(path.join(root, '.work', 'pccare-browser-'));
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
    await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url: origin + '/tools/fixtures/settings-panel.html' }, 90000);
    await wait('window.testReady');
    await wait('document.querySelector(".izk-jumpbar")');
    await wait('document.querySelector("#settings-boost")');
    await pause(500);

    // Open the PC Care card if it starts folded, and bring it into view.
    const opened = await evaluate(`(() => {
      const sec = document.querySelector('#settings-boost');
      const toggle = sec.querySelector('[data-izk-section-toggle]');
      if (toggle && toggle.getAttribute('aria-expanded') === 'false') toggle.click();
      return !!toggle;
    })()`);
    await wait(`(() => { const sec = document.querySelector('#settings-boost'); return sec && sec.querySelector('[data-izk-pc-status]') && sec.querySelector('[data-izk-pc-status]').offsetParent !== null; })()`);
    // Mock PC Care: four checks pass, "Space on C:" fails. Wait for Smart Care's first look too.
    await wait(`(() => { const s = document.querySelector('[data-izk-pc-status]'); return s && ['warn','ok','bad'].includes(s.dataset.izkPcStatus) && document.querySelector('[data-izk-pc-chips]').dataset.izkPcChips === '5'; })()`);
    await wait(`document.querySelector('#settings-boost').textContent.includes("What's slowing my PC?")`);
    await pause(400);
    if (opened) {
      await scrollTo('#settings-boost');
    }
    await pause(300);
    await shot('pc-care-top.png');

    const top = await evaluate(`(() => {
      const sec = document.querySelector('#settings-boost');
      const status = sec.querySelector('[data-izk-pc-status]');
      const main = sec.querySelector('[data-izk-pc-main]');
      const chips = [...sec.querySelectorAll('[data-izk-pc-chip]')].map((x) => x.textContent.trim());
      const choose = sec.querySelector('[data-izk-pc-choose]');
      const more = sec.querySelector('[data-izk-pc-more]');
      return {
        tone: status.dataset.izkPcStatus,
        title: status.querySelector('[data-izk-pc-title]')?.textContent.trim() || '',
        text: status.innerText,
        mainKind: main.dataset.izkPcMain,
        mainLabel: main.textContent.trim(),
        chips,
        chooseOpen: choose.open,
        moreOpen: more.open,
        hasMeters: status.innerText.includes('Processor') && status.innerText.includes('Memory'),
      };
    })()`);
    assert.equal(top.tone, 'warn', `a failing health check must lead the status: ${JSON.stringify(top)}`);
    assert.match(top.title, /C: is nearly full/, `status title names the full drive: ${JSON.stringify(top)}`);
    assert.match(top.text, /6\.2 GB/, 'the status explains the full drive');
    assert.equal(top.mainKind, 'care', `the main button is the health check's fix: ${JSON.stringify(top)}`);
    assert.match(top.mainLabel, /Free up space/, 'the main button says what it will do');
    assert.equal(top.chips.length, 5, `one chip per health check: ${JSON.stringify(top.chips)}`);
    assert.equal(top.chips.filter((c) => c === 'Antivirus' || c === 'Firewall' || c === 'Drive health' || c === 'Windows Update').length, 4, `four healthy chips use only their name: ${JSON.stringify(top.chips)}`);
    const fixChip = top.chips.find((c) => c.includes('Space on C:'));
    assert(fixChip && /Free up space/.test(fixChip), `the failing chip carries its one-tap fix: ${JSON.stringify(top.chips)}`);
    assert(top.hasMeters, 'live Processor and Memory meters stay in the status card');
    assert.equal(top.chooseOpen, false, '"Choose what it does" starts folded');
    assert.equal(top.moreOpen, false, '"More tools" starts folded');

    const folded = await evaluate(`(() => {
      const sec = document.querySelector('#settings-boost');
      const choose = sec.querySelector('[data-izk-pc-choose]');
      const more = sec.querySelector('[data-izk-pc-more]');
      return { chooseText: choose.querySelector('summary').textContent.trim(), moreText: more.querySelector('summary').textContent.trim(), visible: [choose, more].filter((d) => d.getBoundingClientRect().height > 60).length };
    })()`);
    assert.match(folded.chooseText, /Choose what it does/);
    assert.match(folded.moreText, /More tools/);
    assert.equal(folded.visible, 0, 'folded tools are not on screen until opened');

    // The one everyday switch turns on the safe care only.
    const masterLabel = 'Look after my PC by itself';
    assert.equal(await switchState(masterLabel), 'false', 'master switch starts off');
    const smartBefore = await switchState('Smart Care: watch and explain');
    await clickSwitch(masterLabel);
    await wait(`document.querySelector('#settings-boost').innerText.includes('Running') || document.querySelector('#settings-boost').innerText.includes('Starting up')`);
    assert.equal(await switchState(masterLabel), 'true', 'master switch turns on');
    assert.equal(await switchState('Clear duplicate downloads'), 'true', 'master turns on duplicate cleanup');
    assert.equal(await switchState('Close helpers left behind'), 'true', 'master turns on helper cleanup');
    assert.equal(await switchState('Clear old Recycle Bin items'), 'false', 'the 30-day Recycle Bin delete stays off until asked for');
    assert.equal(await switchState('Smart Care: watch and explain'), smartBefore, 'Smart Care watch stays its own choice');

    // Open "Choose what it does": every separate switch is there.
    await evaluate(`document.querySelector('[data-izk-pc-choose] summary').click()`);
    await pause(200);
    const choose = await evaluate(`(() => {
      const d = document.querySelector('[data-izk-pc-choose]');
      return { open: d.open, switches: [...d.querySelectorAll('button[role=switch]')].map((b) => b.getAttribute('aria-label')), text: d.innerText };
    })()`);
    assert.equal(choose.open, true, '"Choose what it does" opens');
    for (const label of ['Smart Care: watch and explain', 'Clear duplicate downloads', 'Close helpers left behind', 'Clear old Recycle Bin items', 'Alert me when something needs attention']) {
      assert(choose.switches.includes(label), `missing switch: ${label}`);
    }
    assert.match(choose.text, /can't be undone/, 'the Recycle Bin delete says it cannot be undone');

    // Turning one piece off shows "Partly on"; the master puts all safe ones back on.
    await clickSwitch('Clear duplicate downloads');
    await pause(150);
    assert.equal(await switchState('Clear duplicate downloads'), 'false', 'a separate switch still works on its own');
    assert.equal(await switchState(masterLabel), 'false', 'master reads off when one piece is off');
    assert.match(await evaluate(`document.querySelector('#settings-boost').innerText`), /Partly on/);
    await clickSwitch(masterLabel);
    await pause(150);
    assert.equal(await switchState(masterLabel), 'true', 'master turns the safe ones back on');
    assert.equal(await switchState('Clear duplicate downloads'), 'true');
    await clickSwitch(masterLabel);
    await pause(150);
    assert.equal(await switchState(masterLabel), 'false');
    assert.equal(await switchState('Clear old Recycle Bin items'), 'false', 'turning the master off leaves the separate Recycle Bin choice alone');

    // Open "More tools": the rest of PC Care is still there, folded out of sight.
    await evaluate(`document.querySelector('[data-izk-pc-more] summary').click()`);
    await pause(250);
    const more = await evaluate(`(() => {
      const d = document.querySelector('[data-izk-pc-more]');
      return { open: d.open, text: d.innerText, buttons: [...d.querySelectorAll('button')].map((b) => b.textContent.trim()) };
    })()`);
    assert.equal(more.open, true, '"More tools" opens');
    for (const words of ["What's slowing my PC?", 'Smart Care runs in the Izuki app on your PC', 'Deeper clean', 'Background services', 'Find unneeded ones', 'High Performance mode', 'Turn the startup apps I switched off back on']) {
      assert(more.text.includes(words) || more.buttons.some((b) => b.includes(words)), `More tools is missing: ${words}`);
    }
    await scrollTo('#settings-boost');
    await pause(200);
    await shot('pc-care-open.png');
    await scrollTo('[data-izk-pc-more]', 80);
    await pause(200);
    await shot('pc-care-more.png');

    // No sideways scroll or spill at a narrow window either.
    const spill = async () => evaluate(`(() => {
      const sec = document.querySelector('#settings-boost').getBoundingClientRect();
      const main = document.querySelector('#settings-main');
      let worst = 0;
      for (const el of document.querySelectorAll('#settings-boost *')) {
        const r = el.getBoundingClientRect();
        if (r.width > 0) worst = Math.max(worst, r.right - sec.right);
      }
      return { worst, mainOverflow: main.scrollWidth - main.clientWidth };
    })()`);
    const wide = await spill();
    assert(wide.worst <= 1 && wide.mainOverflow <= 1, `PC Care spills sideways at 1280: ${JSON.stringify(wide)}`);
    await call('Emulation.setDeviceMetricsOverride', { width: 460, height: 900, deviceScaleFactor: 1, mobile: true });
    await pause(400);
    await scrollTo('#settings-boost');
    await pause(300);
    await shot('pc-care-460.png');
    const narrow = await spill();
    assert(narrow.worst <= 1 && narrow.mainOverflow <= 1, `PC Care spills sideways at 460: ${JSON.stringify(narrow)}`);

    console.log('OK: PC Care shows one status and one button, health chips with fixes, one master switch, and folded tools that stay in reach.');
    console.log(JSON.stringify({ top, choose: choose.switches, wide, narrow }, null, 2));
  } finally {
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    try { await server?.close(); } catch { }
    for (const dir of [profile]) if (dir) { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { } }
  }
})().catch((e) => { console.error(e); process.exit(1); });
