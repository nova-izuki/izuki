// Chat and Settings on the stage layout: the compact stage readout, the Talk
// box (writing row, quiet tool rail, live mic strip that flows with the real
// voice), and the Settings jump bar's Send. Also writes the shots used in the
// PR. Usage:
//   npx vite preview --port 8139
//   node tools/pages-check.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const origin = process.env.IZUKI_HOME_ORIGIN || 'http://127.0.0.1:8139';
const out = process.env.IZUKI_SHOTS || path.join(root, '.work', 'page-shots');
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
const wait = async (expression, timeout = 30000) => {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    try { if (await evaluate(`Boolean(${expression})`)) return; } catch { /* loading */ }
    await pause(150);
  }
  throw Error(`Timed out: ${expression}`);
};
const size = (w, h) => call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
const shot = async (name) => {
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, name), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
};
const press = async (key, code, vk) => {
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  await pause(160);
};
const realClick = async (pt) => {
  await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', buttons: 1, clickCount: 1 });
  await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', buttons: 0, clickCount: 1 });
  await pause(200);
};
const clickDock = async (label) => {
  await evaluate(`[...document.querySelectorAll('.nova-dock-btn')].find((b) => b.title === ${JSON.stringify(label)})?.click()`);
  await pause(900);
};
const box = (selector) => evaluate(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; })()`);
const liveWordSize = () => evaluate(`(() => { const e = document.querySelector('.nova-live-word'); return e ? parseFloat(getComputedStyle(e).fontSize) : 0; })()`);
const noSideways = async (width) => {
  const scrollW = await evaluate('document.documentElement.scrollWidth');
  assert.ok(scrollW <= width, `no sideways scroll at ${width} (got ${scrollW})`);
};
const setDraft = (text) => evaluate(`(() => { const el = document.querySelector('.izk-chat-composer textarea'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(el, ${JSON.stringify(text)}); el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
const clickMic = async () => {
  const pt = await evaluate(`(() => { const b = document.querySelector('.izk-chat-composer button[aria-label="Talk instead"], .izk-chat-composer button[aria-label="Done talking"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
  assert(pt, 'the Talk mic button is there to click');
  await realClick(pt);
};
// The live waveform, read from the real canvas: bar heights at the centre
// (which follow the newest mic level) and the average colour of the lit bars.
const waveStats = () => evaluate(`(() => {
  const c = document.querySelector('.izk-chat-composer canvas');
  if (!c) return null;
  const ctx = c.getContext('2d');
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  const cols = [];
  let lit = 0, r = 0, g = 0, b = 0;
  for (let x = 0; x < c.width; x++) {
    let h = 0;
    for (let y = 0; y < c.height; y++) {
      const i = (y * c.width + x) * 4;
      if (d[i + 3] > 40) { h++; lit++; r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    }
    cols.push(h);
  }
  // The bars nearest the middle read the newest level (the edges echo older
  // moments of the same sound), so the middle 10 columns are the live height.
  const midX = Math.floor(cols.length / 2) - 5;
  const mid = cols.slice(midX, midX + 10);
  const center = mid.length ? Math.max(...mid) : 0;
  return { w: c.width, h: c.height, lit, peak: Math.max(0, ...cols), center, avg: lit ? [Math.round(r / lit), Math.round(g / lit), Math.round(b / lit)] : [0, 0, 0] };
})()`);
const orbInfo = () => evaluate(`(() => {
  const orb = document.querySelector('.izk-chat-composer .izk-voice-orb');
  if (!orb) return null;
  const svg = orb.querySelector('svg');
  const halo = orb.querySelector('.izk-voice-orb-halo');
  const ring = svg?.querySelector('.izk-voice-orb-ring');
  const mic = orb.querySelector('.izk-voice-orb-mic');
  return {
    inner: svg?.querySelectorAll('path')[1]?.getAttribute('d')?.slice(0, 90) || '',
    stops: svg ? [...svg.querySelectorAll('stop')].map((s) => getComputedStyle(s).stopColor) : [],
    ring: ring ? getComputedStyle(ring).stroke : '',
    halo: halo ? getComputedStyle(halo).backgroundImage : '',
    scale: halo ? parseFloat((halo.style.transform || 'scale(1)').replace(/[^0-9.]/g, '')) : 0,
    micColor: mic ? getComputedStyle(mic).color : '',
  };
})()`);

(async () => {
  try {
    profile = fs.mkdtempSync(path.join(root, '.work', 'pages-check-browser-'));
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
    await pause(1200);
    for (let i = 0; i < 4; i++) {
      const closed = await evaluate(`(() => { const b = document.querySelector('[aria-label="Close"]'); if (b) { b.click(); return true; } return false; })()`);
      if (!closed) break;
      await pause(700);
    }
    await pause(700);

    // Home keeps the big statement in the stage.
    const homeSize = await liveWordSize();
    assert.ok(homeSize >= 28, `Home keeps the big live word (got ${homeSize})`);

    // --- Talk ---
    await clickDock('Talk');
    assert.equal(await evaluate(`document.querySelectorAll('.izk-chat-card').length`), 1, 'Talk shows the chat');
    const chatSize = await liveWordSize();
    assert.ok(chatSize > 0 && chatSize <= 20, `Talk gets the compact live word (got ${chatSize})`);
    assert.ok((await box('.nova-live')).h <= 100, 'Talk gets the compact live header');
    await shot('chat-1280.png');
    await noSideways(1280);
    // The theme colours the mic visuals and focus ring must wear, read from
    // the page itself so a theme change cannot make this test stale.
    const theme = await evaluate(`(() => { const s = getComputedStyle(document.documentElement); const rgb = (v) => { const parts = s.getPropertyValue(v).trim().split(/\\s*,\\s*/); return { css: 'rgb(' + parts.join(', ') + ')', inner: parts.join(', ') }; }; return { b: rgb('--izk-b'), c: rgb('--izk-c') }; })()`);

    // The rebuilt box: one glass surface, the writing line with Send on its
    // right, and a quiet tool rail under it.
    const idle = await evaluate(`(() => {
      const box = document.querySelector('.izk-chat-box');
      const r = box.getBoundingClientRect();
      const field = document.querySelector('.izk-chat-composer textarea').getBoundingClientRect();
      const send = document.querySelector('.izk-chat-composer button[aria-label="Send"]');
      const sr = send.getBoundingClientRect();
      const s = getComputedStyle(send);
      const input = getComputedStyle(document.querySelector('.izk-chat-input'));
      const rail = document.querySelector('.izk-composer-tools').getBoundingClientRect();
      const mic = document.querySelector('.izk-chat-tool[aria-label="Talk instead"]');
      return {
        box: { x: r.x, y: r.y, w: r.width, h: r.height, bottom: r.bottom, right: r.right },
        field: { x: field.x, y: field.y, w: field.width, h: field.height },
        send: { x: sr.x, y: sr.y, w: sr.width, h: sr.height },
        railY: rail.y,
        micLabel: mic?.getAttribute('aria-label') || '',
        micPressed: mic?.getAttribute('aria-pressed') || '',
        sendBg: s.backgroundImage,
        inputBg: input.backgroundColor,
        inputBorder: input.borderTopWidth,
        chips: [...document.querySelectorAll('.izk-mode-chip')].map((c) => c.textContent.trim()),
      };
    })()`);
    assert.ok(idle.box.w >= 400, 'Talk keeps a roomy chat box');
    assert.ok(Math.abs(idle.send.y - idle.field.y) <= 6, `Send sits on the writing row (field ${Math.round(idle.field.y)}, send ${Math.round(idle.send.y)})`);
    assert.ok(idle.send.x >= idle.field.x + idle.field.w, 'Send sits to the right of the words');
    assert.ok(idle.railY >= idle.field.y + idle.field.h + 4, 'the tool rail sits under the writing row');
    assert.equal(idle.micLabel, 'Talk instead', 'the mic rests as Talk instead');
    assert.equal(idle.micPressed, 'false', 'the resting mic is not pressed');
    assert.equal(idle.sendBg, 'none', 'an empty Send is a quiet glass key, not a dimmed gradient');
    assert.equal(idle.inputBg, 'rgba(0, 0, 0, 0)', 'the writing area is seamless inside the glass box');
    assert.equal(idle.inputBorder, '0px', 'no second box inside the box');
    assert.deepEqual(idle.chips, ['Ask first', 'Research', 'Code'], 'the three mode chips sit on the quiet rail');
    await setDraft('Hello');
    const sendReady = await evaluate(`(() => { const b = document.querySelector('.izk-chat-composer button[aria-label="Send"]'); const s = getComputedStyle(b); return { disabled: b.disabled, bg: s.backgroundImage }; })()`);
    assert.equal(sendReady.disabled, false, 'typing readies Send');
    assert.match(sendReady.bg, /linear-gradient/, 'a ready Send wears the theme gradient');
    // A clear keyboard focus ring on the whole box, in the theme mint.
    const fieldPoint = await evaluate(`(() => { const r = document.querySelector('.izk-chat-composer textarea').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    await realClick(fieldPoint);
    await pause(180);
    const focusedBox = await evaluate(`(() => { const s = getComputedStyle(document.querySelector('.izk-chat-box')); return { border: s.borderColor, shadow: s.boxShadow, active: document.activeElement?.className || '' }; })()`);
    assert.match(focusedBox.active, /izk-chat-input/, 'clicking the words focuses the writing area');
    assert.ok(focusedBox.shadow.includes(theme.b.inner) || focusedBox.border.includes(theme.b.inner), `the focused box wears a clear theme ring (got ${focusedBox.shadow})`);
    await evaluate(`document.querySelector('.izk-chat-input').blur()`);
    await setDraft('');

    await size(760, 620);
    await pause(900);
    await shot('chat-760.png');
    await noSideways(760);
    const box760 = await box('.izk-chat-box');
    assert.ok(box760 && box760.bottom <= 620, `the Talk box stays inside the 620-high window without scrolling (bottom ${Math.round(box760?.bottom ?? 999)})`);
    assert.ok(box760.x >= 0 && box760.right <= 760, 'the Talk box stays inside the window width at 760');
    const field = await box('.izk-chat-composer textarea');
    const send = await box('.izk-chat-composer button[aria-label="Send"]');
    assert(field && send, 'Talk has its box and Send');
    assert.ok(Math.abs(send.y - field.y) <= 6, `Send sits on the box's row (field ${Math.round(field.y)}, send ${Math.round(send.y)})`);
    assert.ok(send.bottom <= 620, `Send is inside the 620-high window (bottom ${Math.round(send.bottom)})`);
    assert.equal(await evaluate(`document.querySelector('.nova-live') === null`), true, 'no stage column at 760');
    await evaluate(`(() => { const c = document.querySelector('.nova-content'); c.scrollTop = c.scrollHeight; })()`);
    await pause(400);
    await shot('chat-760-bottom.png');
    const box760b = await box('.izk-chat-box');
    assert.ok(box760b.bottom <= 620, 'the Talk box stays on screen at the bottom of the scroll too');

    await size(460, 700);
    await pause(800);
    await noSideways(460);
    await evaluate(`document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' })`);
    await pause(400);
    await shot('chat-460.png');
    const box460 = await box('.izk-chat-box');
    assert.ok(box460 && box460.right <= 460 && box460.bottom <= 700, `the Talk box fits a 460-wide, 700-high window (${JSON.stringify(box460)})`);
    const field460 = await box('.izk-chat-composer textarea');
    const send460 = await box('.izk-chat-composer button[aria-label="Send"]');
    assert.ok(field460 && send460 && Math.abs(send460.y - field460.y) <= 6, 'Send stays on the writing row at 460');
    const inside460 = await evaluate(`(() => { const b = document.querySelector('.izk-chat-box').getBoundingClientRect(); return [...document.querySelectorAll('.izk-mode-chip, .izk-chat-tool')].every((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= b.left - 1 && r.right <= b.right + 1; }); })()`);
    assert.ok(inside460, 'every tool and mode chip stays inside the box at 460');

    // --- The mic in the Talk box ---
    await size(1280, 900);
    await pause(700);
    await evaluate(`document.querySelector('.nova-content').scrollTo({ top: 0, behavior: 'instant' })`);
    await pause(300);
    // 1) A refused permission shows a plain note and leaves the typed draft alone.
    await setDraft('Open');
    await evaluate(`(() => { window.__micReal = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('Permission denied', 'NotAllowedError'); }; })()`);
    await clickMic();
    let refused = null;
    for (let i = 0; i < 40; i++) {
      refused = await evaluate(`(() => { const n = document.querySelector('.izk-chat-mic-note'); if (!n) return null; return { text: n.textContent.replace(/\\s+/g, ' ').trim(), tone: n.getAttribute('data-tone'), pressed: document.querySelector('.izk-chat-composer button[aria-label="Talk instead"]')?.getAttribute('aria-pressed'), value: document.querySelector('.izk-chat-input')?.value, status: document.querySelector('.izk-chat-composer > [role="status"]')?.textContent?.trim() || '' }; })()`);
      if (refused && /refused/i.test(refused.text)) break;
      await pause(150);
    }
    assert.ok(refused && /Microphone access was refused/i.test(refused.text), `a refused mic says why (got ${JSON.stringify(refused)})`);
    assert.equal(refused.tone, 'error', 'a refused mic is marked as a problem');
    assert.equal(refused.pressed, 'false', 'the mic returns to rest after a refused open');
    assert.equal(refused.value, 'Open', 'a refused mic leaves the typed draft alone');
    assert.match(refused.status, /Microphone access was refused/i, 'screen readers hear the refused message');
    await shot('chat-mic-refused-1280.png');
    // The same note in a narrow window must wrap, never cut off the fix.
    await size(460, 700);
    await pause(700);
    await noSideways(460);
    const note460 = await evaluate(`(() => { const n = document.querySelector('.izk-chat-mic-note'); const t = n?.querySelector('.izk-chat-mic-note-text'); if (!n || !t) return null; const nr = n.getBoundingClientRect(); const br = document.querySelector('.izk-chat-box').getBoundingClientRect(); const tr = t.getBoundingClientRect(); return { text: t.textContent, clipped: t.scrollWidth > t.clientWidth + 1, wrapped: tr.height > parseFloat(getComputedStyle(t).lineHeight) * 1.6, right: Math.round(nr.right), boxRight: Math.round(br.right), boxBottom: Math.round(br.bottom) }; })()`);
    assert.ok(note460, 'the refused note is still shown at 460');
    assert.equal(note460.clipped, false, `the refused note is not cut off at 460 (${JSON.stringify(note460)})`);
    assert.ok(/Privacy › Microphone/.test(note460.text), 'the whole refused note text is there at 460');
    assert.equal(note460.wrapped, true, 'the refused note wraps onto a second line at 460');
    assert.ok(note460.right <= 460 && note460.boxRight <= 460 && note460.boxBottom <= 700, `the refused note and box stay inside 460×700 (${JSON.stringify(note460)})`);
    await shot('chat-mic-refused-460.png');
    await size(1280, 900);
    await pause(600);
    await evaluate(`document.querySelector('.izk-chat-mic-dismiss')?.click()`);
    await pause(250);
    assert.equal(await evaluate(`!!document.querySelector('.izk-chat-mic-note')`), false, 'the microphone note can be put away');
    await setDraft('');
    await wait(`document.querySelector('.izk-composer-modes .izk-mode-chip')`);

    // 2) A fake live microphone with a real tone: the orb, the waveform and
    // the live strip must follow it, then settle when the voice gets soft.
    await evaluate(`(() => {
      window.__micCtxs = [];
      window.__micGains = [];
      window.__gainNow = 0.12;
      window.__setGain = (v) => { window.__gainNow = v; for (const g of window.__micGains) g.gain.value = v; };
      navigator.mediaDevices.getUserMedia = async () => {
        const ctx = new AudioContext();
        window.__micCtxs.push(ctx);
        const dest = ctx.createMediaStreamDestination();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 210;
        gain.gain.value = window.__gainNow;
        osc.connect(gain);
        gain.connect(dest);
        osc.start();
        await ctx.resume().catch(() => undefined);
        window.__micGains.push(gain);
        return dest.stream;
      };
    })()`);
    await clickMic();
    await wait(`document.querySelector('.izk-chat-composer button[aria-label="Done talking"]')?.getAttribute('aria-pressed') === 'true'`, 8000);
    await wait(`!!document.querySelector('.izk-chat-wave canvas')`, 5000);
    let toneWave = null, toneOrb = null;
    // Let the tone run to a steady loud level before measuring it.
    await pause(1100);
    for (let i = 0; i < 45; i++) {
      toneWave = await waveStats();
      toneOrb = await orbInfo();
      if (toneWave && toneWave.center >= 16 && toneOrb && toneOrb.scale >= 1.25) break;
      await pause(150);
    }
    assert.ok(toneWave && toneWave.lit > 300 && toneWave.peak >= 14, `the waveform draws real bars with the tone (got ${JSON.stringify(toneWave)})`);
    assert.ok(toneWave.center >= 15, `the centre bars rise with the voice (got ${toneWave.center})`);
    assert.ok(toneWave.avg[0] + toneWave.avg[1] + toneWave.avg[2] > 240 && toneWave.avg[1] > 70 && toneWave.avg[2] > 110, `the bars wear the app colours, not black (got rgb(${toneWave.avg.join(', ')}))`);
    assert.ok(toneOrb && toneOrb.scale >= 1.2, `the voice orb swells with the real level (got ${toneOrb?.scale})`);
    assert.ok(toneOrb.stops.includes(theme.b.css) && toneOrb.stops.includes(theme.c.css), `the orb wears the app colours (got ${toneOrb.stops.join(' / ')})`);
    assert.ok(toneOrb.ring.includes(theme.b.inner), `the orb ring uses the theme mint, not a fixed sky blue (got ${toneOrb.ring})`);
    const orbA = (await orbInfo()).inner;
    await pause(320);
    const orbB = (await orbInfo()).inner;
    assert.notEqual(orbA, orbB, 'the voice orb keeps moving while you speak');
    const liveUi = await evaluate(`(() => {
      const b = document.querySelector('.izk-chat-composer button[aria-label="Done talking"]');
      const strip = document.querySelector('.izk-chat-listen');
      const box = document.querySelector('.izk-chat-box');
      const hint = document.querySelector('.izk-chat-listen-hint');
      return {
        pressed: b?.getAttribute('aria-pressed'),
        listening: box?.getAttribute('data-listening'),
        voice: box?.getAttribute('data-voice'),
        stripText: strip?.textContent.replace(/\\s+/g, ' ').trim() || '',
        placeholder: document.querySelector('.izk-chat-input')?.getAttribute('placeholder') || '',
        status: document.querySelector('.izk-chat-composer > [role="status"]')?.textContent?.trim() || '',
        hint: hint ? getComputedStyle(hint).display : 'none',
        otherTools: getComputedStyle(document.querySelector('.izk-composer-tools-left button[aria-label="Add a picture or file"]')).display,
        modes: getComputedStyle(document.querySelector('.izk-composer-modes')).display,
        focus: document.activeElement?.getAttribute('aria-label') || document.activeElement?.tagName || '',
        border: getComputedStyle(box).borderColor,
      };
    })()`);
    assert.equal(liveUi.pressed, 'true', 'the mic shows it is listening');
    assert.equal(liveUi.listening, 'true', 'the box wears the listening edge');
    assert.equal(liveUi.voice, 'true', 'the tool rail switches to the live voice strip');
    assert.match(liveUi.stripText, /Listening…/, 'the strip says it is listening');
    assert.match(liveUi.stripText, /Esc to stop/, 'the strip says how to stop');
    assert.equal(liveUi.placeholder, 'Listening… speak, or type here', 'the box says it is listening');
    assert.equal(liveUi.status, 'Listening. Speak now.', 'screen readers hear one calm listening line');
    assert.equal(liveUi.hint, 'block', 'the Esc hint shows at 1280');
    assert.equal(liveUi.otherTools, 'none', 'the other tools step aside while listening');
    assert.equal(liveUi.modes, 'none', 'the mode chips step aside while listening');
    assert.equal(liveUi.focus, 'Done talking', 'focus stays on the mic button');
    assert.ok(liveUi.border.includes(theme.c.inner) || liveUi.border.includes(theme.b.inner), `the listening edge uses the app colours (got ${liveUi.border})`);
    await shot('chat-listen-1280.png');

    await size(760, 620);
    await pause(700);
    await noSideways(760);
    const listen760 = await evaluate(`(() => { const b = document.querySelector('.izk-chat-box').getBoundingClientRect(); const hint = document.querySelector('.izk-chat-listen-hint'); const c = document.querySelector('.izk-chat-wave canvas'); return { bottom: Math.round(b.bottom), right: Math.round(b.right), hint: hint ? getComputedStyle(hint).display : 'none', waveW: c ? c.width : 0 }; })()`);
    assert.ok(listen760.bottom <= 620 && listen760.right <= 760, `the listening box stays inside 760×620 (${JSON.stringify(listen760)})`);
    assert.equal(listen760.hint, 'block', 'the Esc hint shows at 760');
    assert.ok(listen760.waveW >= 88, 'the live waveform has room at 760');
    await shot('chat-listen-760.png');

    await size(460, 700);
    await pause(700);
    await noSideways(460);
    const listen460 = await evaluate(`(() => { const b = document.querySelector('.izk-chat-box').getBoundingClientRect(); const hint = document.querySelector('.izk-chat-listen-hint'); const c = document.querySelector('.izk-chat-wave canvas'); return { bottom: Math.round(b.bottom), right: Math.round(b.right), hint: hint ? getComputedStyle(hint).display : 'none', waveW: c ? c.width : 0, text: document.querySelector('.izk-chat-listen-text')?.textContent?.trim() || '' }; })()`);
    assert.ok(listen460.bottom <= 700 && listen460.right <= 460, `the listening box stays inside 460×700 (${JSON.stringify(listen460)})`);
    assert.equal(listen460.hint, 'none', 'the Esc hint steps aside when the box is narrow');
    assert.ok(listen460.waveW >= 88, 'the live waveform still has room at 460');
    assert.match(listen460.text, /Listening…/, 'the strip keeps its words at 460');
    await shot('chat-listen-460.png');

    await size(1280, 900);
    await pause(600);

    // Soft voice: the bars and the orb settle, and the listen stays open.
    await evaluate(`window.__setGain(0.015)`);
    await pause(700);
    const softWave = await waveStats();
    const softOrb = await orbInfo();
    assert.equal(await evaluate(`document.querySelector('.izk-chat-composer button[aria-label="Done talking"]')?.getAttribute('aria-pressed')`), 'true', 'a soft voice keeps the listen open');
    assert.ok(softWave && softWave.center <= toneWave.center - 3, `the bars settle when the voice is soft (${toneWave.center} → ${softWave?.center})`);
    assert.ok(softOrb && softOrb.scale <= toneOrb.scale - 0.08, `the orb settles when the voice is soft (${toneOrb.scale} → ${softOrb?.scale})`);
    await evaluate(`window.__setGain(0.12)`);
    let againWave = null, againOrb = null;
    for (let i = 0; i < 30; i++) {
      await pause(150);
      againWave = await waveStats();
      againOrb = await orbInfo();
      if (againWave && againWave.center >= softWave.center + 3 && againOrb && againOrb.scale >= softOrb.scale + 0.08) break;
    }
    assert.ok(againWave.center >= softWave.center + 3, `the bars rise again with the voice (${softWave.center} → ${againWave.center})`);
    assert.ok(againOrb.scale >= softOrb.scale + 0.08, `the orb rises again with the voice (${softOrb.scale} → ${againOrb.scale})`);

    // Esc stops listening, puts the strip away and keeps the draft.
    await evaluate(`(() => { const el = document.querySelector('.izk-chat-input'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(el, 'Keep these words'); el.dispatchEvent(new Event('input', { bubbles: true })); el.focus(); })()`);
    await press('Escape', 'Escape', 27);
    await wait(`!!document.querySelector('.izk-chat-composer button[aria-label="Talk instead"]')`, 5000);
    const afterEsc = await evaluate(`(() => { const b = document.querySelector('.izk-chat-composer button[aria-label="Talk instead"]'); const box = document.querySelector('.izk-chat-box'); return { pressed: b?.getAttribute('aria-pressed'), listening: box?.hasAttribute('data-listening'), voice: box?.hasAttribute('data-voice'), strip: !!document.querySelector('.izk-chat-listen'), value: document.querySelector('.izk-chat-input')?.value, note: !!document.querySelector('.izk-chat-mic-note'), status: document.querySelector('.izk-chat-composer > [role="status"]')?.textContent?.trim() || '', tools: getComputedStyle(document.querySelector('.izk-composer-tools-left button[aria-label="Add a picture or file"]')).display }; })()`);
    assert.equal(afterEsc.pressed, 'false', 'Esc ends the listen');
    assert.equal(afterEsc.listening, false, 'the box leaves its listening state');
    assert.equal(afterEsc.voice, false, 'the tool rail comes back');
    assert.equal(afterEsc.strip, false, 'the live strip goes away');
    assert.equal(afterEsc.value, 'Keep these words', 'Esc keeps the typed draft');
    assert.equal(afterEsc.note, false, 'Esc shows no error note');
    assert.equal(afterEsc.status, '', 'Esc clears the screen-reader status line');
    assert.notEqual(afterEsc.tools, 'none', 'the other tools come back after Esc');
    await setDraft('');

    // 3) Stopping a silent listen says so calmly, and the note can be closed.
    await evaluate(`window.__setGain(0)`);
    await clickMic();
    await wait(`document.querySelector('.izk-chat-composer button[aria-label="Done talking"]')?.getAttribute('aria-pressed') === 'true'`, 8000);
    await pause(400);
    await clickMic();
    await wait(`/Didn't hear anything/.test(document.querySelector('.izk-chat-mic-note')?.textContent || '')`, 6000);
    const quiet = await evaluate(`(() => { const n = document.querySelector('.izk-chat-mic-note'); return { text: n.textContent.replace(/\\s+/g, ' ').trim(), tone: n.getAttribute('data-tone'), value: document.querySelector('.izk-chat-input')?.value, pressed: document.querySelector('.izk-chat-composer button[aria-label="Talk instead"]')?.getAttribute('aria-pressed'), status: document.querySelector('.izk-chat-composer > [role="status"]')?.textContent?.trim() || '', tools: getComputedStyle(document.querySelector('.izk-composer-tools-left button[aria-label="Add a picture or file"]')).display }; })()`);
    assert.equal(quiet.tone, 'notice', 'an empty listen is a calm notice, not an error');
    assert.match(quiet.text, /Didn't hear anything/, 'an empty listen says what happened');
    assert.equal(quiet.value, '', 'an empty listen adds no words');
    assert.equal(quiet.pressed, 'false', 'the mic returns to rest after an empty listen');
    assert.match(quiet.status, /Didn't hear anything/, 'screen readers hear the empty-listen note');
    assert.notEqual(quiet.tools, 'none', 'the tools come back after an empty listen');
    await evaluate(`document.querySelector('.izk-chat-mic-dismiss')?.click()`);
    await pause(250);
    assert.equal(await evaluate(`!!document.querySelector('.izk-chat-mic-note')`), false, 'the empty-listen note can be put away');

    // 4) Stopping a listen with real sound: this test browser has no speech
    // model, so transcription fails. The note must stay plain — no raw
    // "Failed to fetch" — and be a calm notice, not a mic problem.
    await evaluate(`window.__setGain(0.12)`);
    await clickMic();
    await wait(`document.querySelector('.izk-chat-composer button[aria-label="Done talking"]')?.getAttribute('aria-pressed') === 'true'`, 8000);
    await pause(700);
    await clickMic();
    await wait(`!!document.querySelector('.izk-chat-mic-note')`, 8000);
    const failedNote = await evaluate(`(() => { const n = document.querySelector('.izk-chat-mic-note'); const t = n?.querySelector('.izk-chat-mic-note-text'); return { text: t?.textContent?.trim() || '', tone: n?.getAttribute('data-tone'), pressed: document.querySelector('.izk-chat-composer button[aria-label="Talk instead"]')?.getAttribute('aria-pressed') }; })()`);
    assert.match(failedNote.text, /try again, or type it/i, `a failed transcription gives plain words (got ${JSON.stringify(failedNote.text)})`);
    assert.ok(!/fetch|error|failed|network/i.test(failedNote.text), `no raw technical error reaches the note (got ${failedNote.text})`);
    assert.equal(failedNote.tone, 'notice', 'a word-model failure is a calm notice, not a mic problem');
    assert.equal(failedNote.pressed, 'false', 'the mic returns to rest after a failed transcription');
    await evaluate(`document.querySelector('.izk-chat-mic-dismiss')?.click()`);
    await pause(250);
    assert.equal(await evaluate(`!!document.querySelector('.izk-chat-mic-note')`), false, 'the failed-transcription note can be put away');

    // Cleanup: close the fake audio and put the real getUserMedia back.
    await evaluate(`(() => { for (const c of window.__micCtxs || []) { try { c.close(); } catch { } } if (window.__micReal) navigator.mediaDevices.getUserMedia = window.__micReal; })()`);
    await setDraft('');
    await wait(`document.querySelectorAll('.izk-composer-modes .izk-mode-chip').length === 3`);

    // --- Settings ---
    await size(1280, 900);
    await pause(900);
    await clickDock('Settings');
    assert.equal(await evaluate(`document.querySelectorAll('.nova-live').length`), 1, 'Settings keeps the stage');
    const settingsSize = await liveWordSize();
    assert.ok(settingsSize > 0 && settingsSize <= 20, `Settings gets the compact live word (got ${settingsSize})`);
    const submit = await evaluate(`(() => { const b = document.querySelector('.nova-ask button[type="submit"]'); if (!b) return null; const s = getComputedStyle(b); return { img: s.backgroundImage, bg: s.backgroundColor, fg: s.color }; })()`);
    assert(submit && /linear-gradient/.test(submit.img), 'the Settings send button wears the theme gradient');
    assert(submit.fg === 'rgb(8, 17, 31)', 'dark glyph on the gradient in Settings');
    await shot('settings-1280.png');
    await noSideways(1280);

    await size(760, 620);
    await pause(900);
    await shot('settings-760.png');
    await noSideways(760);

    console.log('pages-check: Talk box layout and 460 fit pass; the focus ring wears the theme; the mic strip, orb and waveform follow a fake live voice, settle for a soft voice, stop on Esc and note empty, refused or failed mics in plain words (the refused note wraps at 460); Settings Send still wears the theme gradient; 1280/760/460 pass.');
    console.log(`shots in ${out}`);
  } finally {
    try { ws?.close(); } catch { }
    try { browser?.kill(); } catch { }
    if (profile) { try { fs.rmSync(profile, { recursive: true, force: true }); } catch { } }
  }
})().catch((e) => { console.error(e); process.exit(1); });
