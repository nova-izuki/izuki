// Independent browser QA for the overlay chat / ask bar / caption flow.
// Mounts the real OverlayCanvas (FloatingChat, AskBar, CaptionBox,
// TranscriptBar) with the IPC preview bus and synthetic text only. No mic,
// no TTS, no native desktop control: event timing is driven by the test.
//
// Default: regression checks that pass on main and after Claude's PR #357
// (caption/transcript separation and replacement, close/reopen, rapid toggles,
// timeout recovery, AskBar finish, old chatDone isolation).
// `--expect-pr357`: extra checks for PR #357's spinner rules (spinner stops
// when thinking goes off, before speech/chatDone finishes; stale thinking-off
// ignored; old chatDone does not stop the new spinner) plus a handover check
// for a second request started while the first is still thinking (the fixed
// engine re-announces EV.thinking true for the new owner).
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { closeTestBrowser } = require('./browser-cleanup.cjs');
const root = path.resolve(__dirname, '..');
const expectPr357 = process.argv.includes('--expect-pr357');
let origin = process.env.IZUKI_TEST_ORIGIN;
const edge = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let browser, ws, profile, server, cacheDir;

(async () => {
  if (!origin) {
    const { createServer } = await import('vite');
    fs.mkdirSync(path.join(root, '.work'), { recursive: true });
    cacheDir = fs.mkdtempSync(path.join(root, '.work', 'vite-overlay-qa-'));
    server = await createServer({
      configFile: path.join(root, 'vite.config.ts'),
      cacheDir,
      optimizeDeps: {
        force: true,
        entries: ['overlay-qa.html'].map((name) => path.join(root, 'tools/fixtures', name).split(path.sep).join('/')),
      },
      server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false },
    });
    await server.listen();
    origin = server.resolvedUrls.local[0].replace(/\/$/, '');
  }
  profile = fs.mkdtempSync(path.join(root, '.work', 'overlay-qa-browser-'));
  browser = spawn(edge, [
    '--headless=new', '--disable-gpu', '--disable-extensions', '--disable-background-networking',
    '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0',
    '--user-data-dir=' + profile, 'about:blank',
  ], { windowsHide: true, stdio: 'ignore' });
  const portFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 240 && !fs.existsSync(portFile); i++) await pause(250);
  assert(fs.existsSync(portFile), 'Edge did not start');
  const port = fs.readFileSync(portFile, 'utf8').split('\n')[0].trim();
  const page = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let seq = 0;
  const pending = new Map(), errors = [];
  ws.onmessage = (event) => {
    const m = JSON.parse(String(event.data));
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value || a.description || '').join(' ').slice(0, 1000));
    if (m.method === 'Network.loadingFailed') errors.push(m.params.errorText);
    if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  };
  const call = (method, params = {}, timeout = 30000) => new Promise((resolve, reject) => {
    const id = ++seq;
    const timer = setTimeout(() => { pending.delete(id); reject(Error(`${method} timed out`)); }, timeout);
    pending.set(id, (m) => { clearTimeout(timer); m.error ? reject(Error(m.error.message)) : resolve(m.result); });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => {
    let r;
    try { r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); }
    catch (e) { throw Error(`${e.message}: ${expression.slice(0, 200)}`); }
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const waitFor = async (expression, label = expression) => {
    const until = Date.now() + 20000;
    let last = null;
    while (Date.now() < until) {
      try { if (await evaluate(`Boolean(${expression})`)) return; }
      catch (e) { last = e; }
      await pause(60);
    }
    throw Error(`Timed out: ${label}\n${last ? last.message : ''}\n${errors.join('\n')}`);
  };
  await call('Runtime.enable');
  await call('Page.enable');
  await call('Network.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await call('Page.navigate', { url: origin + '/tools/fixtures/overlay-qa.html' }, 90000);
  await waitFor('window.testReady', 'fixture ready');
  const shot = async (name) => {
    const out = process.env.IZUKI_SHOTS;
    if (!out) return;
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, name), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  };
  const emit = (event, payload) => evaluate(`window.emitEv(${JSON.stringify(event)}, ${JSON.stringify(payload)})`);
  const ui = () => evaluate(`(() => {
    const panel = document.querySelector('textarea[placeholder^="Tell Izuki"]')?.closest('div.fixed.z-50') || null;
    const panelSend = panel?.querySelector('button[aria-label="Send"], button[aria-label="Send again"], button[aria-label="Izuki is working on it"]') || null;
    const bubble = document.querySelector('button[title^="Chat —"], button[title="Close chat"]');
    const bar = document.querySelector('[role="dialog"][aria-label="Ask Izuki"]');
    const tr = document.querySelector('.izk-transcript [role="region"]');
    const capRoot = [...document.querySelectorAll('div.fixed.z-40')].find((el) => {
      const txt = (el.innerText || '').trim();
      return txt.startsWith('IZUKI') && el.querySelector('.izk-scroll');
    });
    const capScroll = capRoot ? capRoot.querySelector('.izk-scroll') : null;
    return {
      chatOpen: !!panel,
      chatText: panel?.querySelector('textarea')?.value ?? null,
      chatSpinner: !!panel?.querySelector('.animate-spin'),
      chatSendDisabled: panelSend ? !!panelSend.disabled : null,
      chatSendLabel: panelSend ? panelSend.getAttribute('aria-label') : null,
      chatStuck: panel ? /didn't answer/i.test(panel.innerText || '') : false,
      bubbleLabel: bubble?.getAttribute('aria-label') || null,
      askOpen: !!bar,
      askInput: !!bar?.querySelector('input'),
      askBusy: !!bar?.querySelector('.izk-ask-ring-busy, .izk-ask-orb-busy'),
      askText: bar ? (bar.innerText || '').trim().replace(/\\s+/g, ' ') : null,
      micText: tr ? (tr.innerText || '') : null,
      micOpacity: tr ? getComputedStyle(tr).opacity : null,
      micCount: document.querySelectorAll('.izk-transcript [role="region"]').length,
      capText: capScroll ? (capScroll.innerText || '').trim() : null,
      capCount: capRoot ? 1 : 0,
    };
  })()`);
  const cell = async (selector) => {
    const p = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; })()`);
    assert(p && p.w > 0 && p.h > 0, `element not visible: ${selector}`);
    return p;
  };
  const clickAt = async (p) => {
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y });
    await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 });
    await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 });
  };
  const clickBubble = async () => {
    // The bubble toggles on pointerdown/up via useFloating; a real mouse click is needed.
    const sel = 'button[title^="Chat —"], button[title="Close chat"]';
    const p = await cell(sel);
    await clickAt(p);
    await pause(60);
  };
  const key = async (key, code, vk) => {
    await call('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, text: key === 'Enter' ? String.fromCharCode(13) : undefined });
    await call('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  };
  const typeChat = async (text) => {
    await evaluate(`(() => { const el = document.querySelector('textarea[placeholder^="Tell Izuki"]'); el.focus(); el.setSelectionRange(0, el.value.length); })()`);
    if (text) await call('Input.insertText', { text });
    else {
      await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8, nativeVirtualKeyCode: 8 });
      await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8, nativeVirtualKeyCode: 8 });
    }
    await pause(60);
  };
  const runs = () => evaluate('window.testCalls.runChat.length');
  const lastRun = () => evaluate('window.testCalls.runChat.at(-1)');
  const openChat = async () => {
    let s = await ui();
    if (!s.chatOpen) { await clickBubble(); await waitFor('!!document.querySelector(\'textarea[placeholder^="Tell Izuki"]\')', 'floating chat panel open'); await pause(220); }
  };
  const closeChat = async () => {
    await evaluate(`(() => { const b = document.querySelector('button[title="Close (Esc)"]'); if (b) b.click(); })()`);
    await waitFor('!document.querySelector(\'textarea[placeholder^="Tell Izuki"]\')', 'floating chat panel closed');
    await pause(220);
  };
  const openAsk = async () => {
    await emit('izuki://ask-bar', null);
    await waitFor('!!document.querySelector(\'[role="dialog"][aria-label="Ask Izuki"] input\')', 'ask bar input');
    await pause(120);
  };
  const closeAskByEscape = async () => {
    const s = await ui();
    if (s.askOpen && s.askInput) {
      await evaluate(`document.querySelector('[role="dialog"][aria-label="Ask Izuki"] input').focus()`);
      await key('Escape', 'Escape', 27);
      await waitFor('!document.querySelector(\'[role="dialog"][aria-label="Ask Izuki"]\')', 'ask bar closed');
    }
  };
  const ask = async (text) => {
    const before = await runs();
    await evaluate(`(() => { const el = document.querySelector('[role="dialog"][aria-label="Ask Izuki"] input'); el.focus(); el.setSelectionRange(0, el.value.length); })()`);
    await call('Input.insertText', { text });
    await pause(50);
    await key('Enter', 'Enter', 13);
    await waitFor(`window.testCalls.runChat.length === ${before + 1}`, 'ask bar sent a request');
    return lastRun();
  };

  // Open the real overlay in follow mode with floating chat + transcript/captions available.
  await pause(400);
  await evaluate('window.openFollowOverlay()');
  await waitFor('!!document.querySelector(\'button[aria-label="Open chat"]\')', 'overlay follow mode with chat bubble');
  await pause(300);
  assert.equal((await ui()).bubbleLabel, 'Open chat');
  console.log(`Overlay fixture open in follow mode (${expectPr357 ? 'with PR #357 spinner expectations' : 'core checks'}).`);

  // ------------------------------------------------------------ FloatingChat spinner / reopen / late events
  await openChat();
  let s = await ui();
  assert(s.chatOpen && !s.chatSpinner, `fresh floating chat should not spin: ${JSON.stringify(s)}`);
  assert.equal(s.chatSendDisabled, true, 'empty input disables Send');

  if (expectPr357) {
    await typeChat('Dummy floating question one');
    const beforeOne = await runs();
    await key('Enter', 'Enter', 13);
    await waitFor(`window.testCalls.runChat.length === ${beforeOne + 1}`, 'floating chat sent question one');
    const q1 = await lastRun();
    assert.equal(q1.text, 'Dummy floating question one');
    s = await ui();
    assert(s.chatSpinner, 'spinner shows while question one is working');
    assert.equal(s.chatSendDisabled, true, 'an empty Send stays off while busy');
    await emit('izuki://thinking', true);
    await pause(60);

    // Answer is in (thinking off) while the request is still speaking (no chatDone yet):
    // the spinner must stop now, not after speech ends.
    await emit('izuki://thinking', false);
    await waitFor('document.querySelector(\'textarea[placeholder^="Tell Izuki"]\')?.closest("div.fixed.z-50")?.querySelector(".animate-spin") === null', 'spinner clears when answer is in');
    await typeChat('Dummy floating question two');
    s = await ui();
    assert.equal(s.chatText, 'Dummy floating question two');
    assert.equal(s.chatSpinner, false, 'no spinner after answer while voice still speaking');
    assert.equal(s.chatSendDisabled, false, 'input accepts the next question while the previous answer is still spoken');
    await pause(250);
    s = await ui();
    assert.equal(s.chatSpinner, false, 'spinner stays off while old request finishes its speech');

    // Send question two before the first chatDone arrives; a late finish of one must
    // not hide question two's spinner, and question two must clear when its own answer is in.
    const beforeTwo = await runs();
    await key('Enter', 'Enter', 13);
    await waitFor(`window.testCalls.runChat.length === ${beforeTwo + 1}`, 'floating chat sent question two');
    const q2 = await lastRun();
    assert.equal(q2.text, 'Dummy floating question two');
    s = await ui();
    assert(s.chatSpinner, 'spinner shows for question two');
    await emit('izuki://chat-done', { id: q1.id });
    await pause(180);
    s = await ui();
    assert(s.chatOpen && s.chatSpinner, `late chatDone from question one must not stop question two's spinner: ${JSON.stringify(s)}`);
    await emit('izuki://thinking', true);
    await emit('izuki://thinking', false);
    await waitFor('document.querySelector(\'textarea[placeholder^="Tell Izuki"]\')?.closest("div.fixed.z-50")?.querySelector(".animate-spin") === null', 'question two spinner clears on answer');
    await emit('izuki://caption', { text: 'Dummy floating answer two.', paced: false });
    await emit('izuki://chat-done', { id: q2.id });
    await pause(180);
    s = await ui();
    assert(s.chatOpen && !s.chatSpinner && s.chatText === '');
    console.log('FloatingChat: spinner clears when answer is in, input accepts next question, late old finish keeps new spinner.');
  } else {
    // Core success path: busy while working, clears on chatDone, input usable after.
    await typeChat('Dummy floating question one');
    const beforeOne = await runs();
    await key('Enter', 'Enter', 13);
    await waitFor(`window.testCalls.runChat.length === ${beforeOne + 1}`, 'floating chat sent question one');
    const q1 = await lastRun();
    assert.equal(q1.text, 'Dummy floating question one');
    s = await ui();
    assert(s.chatSpinner, 'spinner shows while question one is working');
    assert.equal(s.chatSendDisabled, true, 'an empty Send stays off while busy');
    await emit('izuki://caption', { text: 'Dummy floating answer one.', paced: false });
    await pause(120);
    assert((await ui()).chatSpinner, 'spinner still waits for chatDone without a thinking signal');
    await emit('izuki://chat-done', { id: q1.id });
    await waitFor('document.querySelector(\'textarea[placeholder^="Tell Izuki"]\')?.closest("div.fixed.z-50")?.querySelector(".animate-spin") === null', 'spinner clears on chatDone');
    await typeChat('Draft after reply');
    s = await ui();
    assert.equal(s.chatText, 'Draft after reply');
    assert.equal(s.chatSpinner, false);
    assert.equal(s.chatSendDisabled, false, 'input accepts text after a reply');
    await typeChat('');
    console.log('FloatingChat: spinner clears on chatDone, input accepts text after reply.');
  }

  // Close mid-request, reopen before the reply, then let late events arrive.
  const beforeThree = await runs();
  await typeChat('Dummy floating question three');
  await key('Enter', 'Enter', 13);
  await waitFor(`window.testCalls.runChat.length === ${beforeThree + 1}`, 'floating chat sent question three');
  const q3 = await lastRun();
  await emit('izuki://thinking', true);
  await pause(60);
  assert((await ui()).chatSpinner, 'question three is spinning before close');
  await closeChat();
  await openChat();
  s = await ui();
  assert.equal(s.chatSpinner, false, 'reopened chat before reply must not show a stale spinner');
  await typeChat('Draft while waiting');
  s = await ui();
  assert.equal(s.chatText, 'Draft while waiting', 'reopened chat accepts typing before the reply');
  assert.equal(s.chatSendDisabled, false, 'Send is enabled for the typed draft');
  await emit('izuki://thinking', false);
  await emit('izuki://caption', { text: 'Late dummy answer three.', paced: false });
  await emit('izuki://chat-done', { id: q3.id });
  await pause(220);
  s = await ui();
  assert.equal(s.chatSpinner, false, 'late reply events must not resurrect the spinner');
  assert.equal(s.chatText, 'Draft while waiting', 'late reply events do not wipe the reopened draft');
  console.log('FloatingChat: close before reply + reopen + late events leaves no stale spinner and keeps input usable.');

  if (expectPr357) {
    // Close after answer while speaking, reopen while still speaking (no chatDone yet).
    await evaluate(`document.querySelector('textarea[placeholder^="Tell Izuki"]').focus()`);
    await key('Enter', 'Enter', 13); // submit the draft just typed
    await waitFor(`window.testCalls.runChat.length === ${beforeThree + 2}`, 'floating chat sent question four');
    const q4 = await lastRun();
    assert.equal(q4.text, 'Draft while waiting');
    await emit('izuki://thinking', true);
    await emit('izuki://thinking', false);
    await waitFor('document.querySelector(\'textarea[placeholder^="Tell Izuki"]\')?.closest("div.fixed.z-50")?.querySelector(".animate-spin") === null', 'question four spinner clears on answer');
    await closeChat();
    await openChat();
    s = await ui();
    assert.equal(s.chatSpinner, false, 'reopen after answer while still speaking has no spinner');
    await typeChat('Typing after reopen');
    s = await ui();
    assert.equal(s.chatText, 'Typing after reopen', 'reopen after answer accepts typing while voice still speaks');
    assert.equal(s.chatSendDisabled, false);
    await emit('izuki://chat-done', { id: q4.id });
    await pause(180);
    s = await ui();
    assert.equal(s.chatSpinner, false);
    assert.equal(s.chatText, 'Typing after reopen', 'late chatDone does not clear the draft');
  }
  await typeChat('');
  await pause(60);

  // Quick repeated bubble toggles settle cleanly, with no spinner or duplicate panel.
  const startOpen = (await ui()).chatOpen;
  const bubbleSel = 'button[title^="Chat —"], button[title="Close chat"]';
  for (let i = 0; i < 5; i++) {
    const p = await cell(bubbleSel);
    await clickAt(p);
    await pause(25);
  }
  await pause(350);
  s = await ui();
  assert.equal(s.chatOpen, !startOpen, `five bubble toggles should flip the panel state (${JSON.stringify(s)})`);
  assert.equal(s.chatSpinner, false, 'quick toggles do not leave a spinner');
  assert.equal(await evaluate(`document.querySelectorAll('textarea[placeholder^="Tell Izuki"]').length <= 1`), true, 'quick toggles do not duplicate the panel');
  if (!s.chatOpen) { await openChat(); }
  s = await ui();
  assert(s.chatOpen && !s.chatSpinner, 'chat open and clean after rapid toggles');
  console.log('FloatingChat: rapid repeated bubble toggles settle without stale spinner or duplicate panels.');

  // Timeout path: fast-forward sendChatCommand's 180 s timer and check it stops spinning.
  await evaluate(`(() => { window.__realSetTimeout = window.__realSetTimeout || window.setTimeout; window.setTimeout = function (fn, ms, ...args) { return window.__realSetTimeout(fn, ms === 180000 ? 140 : ms, ...args); }; })()`);
  const beforeTimeout = await runs();
  await typeChat('Dummy floating timeout question');
  await key('Enter', 'Enter', 13);
  await waitFor(`window.testCalls.runChat.length === ${beforeTimeout + 1}`, 'floating chat sent timeout question');
  const qTimeout = await lastRun();
  await emit('izuki://thinking', true);
  await pause(60);
  await waitFor(`(() => { const p = document.querySelector('textarea[placeholder^="Tell Izuki"]')?.closest('div.fixed.z-50'); return p && /didn't answer/i.test(p.innerText || ''); })()`, 'timeout notice');
  await evaluate(`window.setTimeout = window.__realSetTimeout`);
  s = await ui();
  assert.equal(s.chatSpinner, false, 'timeout leaves no spinner');
  assert.equal(s.chatStuck, true, 'timeout shows the retry notice');
  assert.equal(s.chatSendDisabled, false, 'timeout restores sendable input');
  assert.equal(s.chatText, 'Dummy floating timeout question', 'timeout restores the question for retry');
  assert.equal(s.chatSendLabel, 'Send again', 'timeout offers Send again');
  await emit('izuki://thinking', false);
  await emit('izuki://chat-done', { id: qTimeout.id });
  await pause(120);
  s = await ui();
  assert.equal(s.chatSpinner, false, 'late timeout request events stay harmless');
  await closeChat();
  await openChat();
  s = await ui();
  assert(s.chatOpen && !s.chatSpinner && !s.chatStuck, `reopen after timeout is clean: ${JSON.stringify(s)}`);
  assert.equal(s.chatSendDisabled, false, 'reopen after timeout keeps the restored question sendable');
  await typeChat('');
  assert.equal((await ui()).chatText, '', 'reopened input can be cleared/edited');
  console.log('FloatingChat: accelerated 180s timeout stops spinner, offers retry, and reopens clean.');

  // ------------------------------------------------------------ AskBar spinner / late events
  await openAsk();
  s = await ui();
  assert(s.askOpen && s.askInput && !s.askBusy, `ask bar opens idle: ${JSON.stringify(s)}`);
  const askOne = await ask('Dummy ask bar question one');
  s = await ui();
  assert(s.askBusy, 'ask bar shows working after send');
  assert.equal(s.askInput, false, 'ask bar replaces input while working');
  if (expectPr357) {
    await emit('izuki://thinking', true);
    await emit('izuki://thinking', false);
    await waitFor('!document.querySelector(\'[role="dialog"][aria-label="Ask Izuki"] .izk-ask-ring-busy, [role="dialog"][aria-label="Ask Izuki"] .izk-ask-orb-busy\')', 'ask bar spinner stops when answer is in');
    s = await ui();
    assert(s.askOpen, 'ask bar stays up after thinking ends (voice still speaking)');
  }
  await emit('izuki://caption', { text: 'Dummy ask bar answer one.', paced: false });
  await waitFor('document.querySelector(\'[role="dialog"][aria-label="Ask Izuki"]\')?.innerText.includes("Dummy ask bar answer one.")', 'ask bar shows answer caption');
  await pause(250);
  s = await ui();
  if (expectPr357) {
    assert(s.askOpen && !s.askBusy, 'ask bar remains open without spinner while waiting for chatDone');
  } else {
    assert(s.askOpen && s.askBusy, 'ask bar waits for chatDone before finishing');
  }
  await emit('izuki://chat-done', { id: askOne.id });
  await waitFor('!document.querySelector(\'[role="dialog"][aria-label="Ask Izuki"] .izk-ask-ring-busy, [role="dialog"][aria-label="Ask Izuki"] .izk-ask-orb-busy\')', 'ask bar finishes on chatDone');
  await pause(150);
  s = await ui();
  assert(s.askOpen && !s.askBusy, 'ask bar stays in finished state until its fade');
  // Reopen into typing, then close with Escape (cancels the fade timer).
  await emit('izuki://ask-bar', null);
  await waitFor('!!document.querySelector(\'[role="dialog"][aria-label="Ask Izuki"] input\')', 'ask bar reopened for next question');
  await pause(150);
  await closeAskByEscape();
  console.log('AskBar: answer shows, chatDone lets it finish, bar stays until its fade.');

  // New request while the old request's chatDone is late.
  await openAsk();
  const askTwo = await ask('Dummy ask bar question two');
  s = await ui();
  assert(s.askBusy, 'ask bar busy for question two');
  if (expectPr357) {
    await emit('izuki://thinking', false); // tail from old request before new one starts
    await pause(120);
    s = await ui();
    assert(s.askBusy, 'stale thinking-off before the new request starts must not stop the spinner');
    await emit('izuki://thinking', true);
    await emit('izuki://thinking', false);
    await waitFor('!document.querySelector(\'[role="dialog"][aria-label="Ask Izuki"] .izk-ask-ring-busy, [role="dialog"][aria-label="Ask Izuki"] .izk-ask-orb-busy\')', 'ask bar question two spinner stops');
  }
  await emit('izuki://chat-done', { id: askOne.id });
  await pause(120);
  s = await ui();
  assert(s.askOpen && s.askText.includes('Dummy ask bar question two'), 'old chatDone does not close or replace the new ask bar request');
  await emit('izuki://chat-done', { id: askTwo.id });
  await waitFor('!document.querySelector(\'[role="dialog"][aria-label="Ask Izuki"] .izk-ask-ring-busy, [role="dialog"][aria-label="Ask Izuki"] .izk-ask-orb-busy\')', 'ask bar question two finishes on own chatDone');
  await pause(150);
  s = await ui();
  assert(s.askOpen, 'ask bar stays after its own chatDone (fade timer)');
  await emit('izuki://ask-bar', null);
  await waitFor('!!document.querySelector(\'[role="dialog"][aria-label="Ask Izuki"] input\')', 'ask bar reopened after question two');
  await pause(150);
  await closeAskByEscape();
  console.log('AskBar: old chatDone from a previous request is ignored.');

  // ------------------------------------------------------------ Transcript / captions
  s = await ui();
  assert(!s.micText && !s.capText, `transcript and caption start hidden: ${JSON.stringify(s)}`);
  await emit('izuki://transcript', { text: '…', final: false });
  await waitFor('document.querySelector(\'.izk-transcript [role="region"]\')?.innerText === "…"', 'initial partial ellipsis');
  await emit('izuki://transcript', { text: 'set a tim', final: false });
  await waitFor('document.querySelector(\'.izk-transcript [role="region"]\')?.innerText === "set a tim"', 'mic partial replaces previous partial');
  await emit('izuki://transcript', { text: 'set a timer for five minutes', final: true });
  await waitFor('document.querySelector(\'.izk-transcript [role="region"]\')?.innerText === "set a timer for five minutes"', 'mic final replaces partial');
  s = await ui();
  assert.equal(s.micCount, 1, 'only one mic transcript box exists');
  assert.equal(s.micOpacity, '1', 'final transcript is full opacity');
  await shot('1-mic-final.png');

  // A half-heard listen clears (drop sends empty), and final words are not left over.
  await emit('izuki://transcript', { text: 'half heard cough', final: false });
  await waitFor('document.querySelector(\'.izk-transcript [role="region"]\')?.innerText === "half heard cough"', 'partial after cough');
  await emit('izuki://transcript', { text: '', final: false });
  await waitFor('!document.querySelector(\'.izk-transcript [role="region"]\')', 'cleared partial transcript removed');
  assert.equal(await evaluate('document.querySelectorAll(".izk-transcript").length'), 0, 'no empty transcript shell left');

  // Newer turn replaces older text; the older final's 4 s clear timer must not wipe
  // the newer partial that arrived before it fired.
  await emit('izuki://transcript', { text: 'first turn final words', final: true });
  await waitFor('document.querySelector(\'.izk-transcript [role="region"]\')?.innerText === "first turn final words"', 'first turn final');
  await pause(800);
  await emit('izuki://transcript', { text: 'second turn draft', final: false });
  await waitFor('document.querySelector(\'.izk-transcript [role="region"]\')?.innerText === "second turn draft"', 'newer partial replaces final');
  await pause(3700); // past the original final's 4 s timer
  s = await ui();
  assert.equal(s.micText, 'second turn draft', `stale final timer wiped a newer partial: ${JSON.stringify(s)}`);
  assert.equal(s.micOpacity, '0.82', 'partial transcript is dimmer than final');
  console.log('Transcript: partial/final replace cleanly, drop clears, newer partial survives old final timer.');

  // Mic text and assistant captions live in separate boxes and never overwrite each other.
  await emit('izuki://caption', { text: 'Assistant answer spoken aloud', paced: false });
  await waitFor('(() => { const els = [...document.querySelectorAll("div.fixed.z-40")]; const cap = els.find((el) => (el.innerText || "").trim().startsWith("IZUKI") && el.querySelector(".izk-scroll")); return cap && cap.querySelector(".izk-scroll").innerText.includes("Assistant answer spoken aloud"); })()', 'assistant caption shows');
  s = await ui();
  assert.equal(s.micText, 'second turn draft', 'assistant caption must not overwrite mic text');
  assert(s.capText.includes('Assistant answer spoken aloud'), `assistant caption box shows assistant text: ${JSON.stringify(s)}`);
  assert(!s.capText.includes('second turn draft'), 'mic text must not appear in assistant caption');
  await emit('izuki://transcript', { text: 'second turn final words', final: true });
  await waitFor('document.querySelector(\'.izk-transcript [role="region"]\')?.innerText === "second turn final words"', 'mic final while caption visible');
  s = await ui();
  assert(s.capText.includes('Assistant answer spoken aloud'), 'mic final does not overwrite assistant caption');
  assert(!s.micText.includes('Assistant answer'), 'assistant text is not shown in the mic box');
  await shot('2-mic-and-caption-separate.png');

  // Rapid newer captions: only the newest line stays, with no stale words from an older one.
  await emit('izuki://caption', { text: 'First older assistant line with several words', paced: false });
  await pause(90);
  await emit('izuki://caption', { text: 'Second newest assistant line with words', paced: false });
  await waitFor('(() => { const els = [...document.querySelectorAll("div.fixed.z-40")]; const cap = els.find((el) => (el.innerText || "").trim().startsWith("IZUKI") && el.querySelector(".izk-scroll")); return cap && cap.querySelector(".izk-scroll").innerText.trim() === "Second newest assistant line with words"; })()', 'newest assistant caption complete');
  await pause(700);
  s = await ui();
  assert.equal(s.capText, 'Second newest assistant line with words', `older caption drifted/duplicated into newer one: ${JSON.stringify(s)}`);
  assert.equal(s.capCount, 1, 'only one caption box exists');
  assert.equal(s.micCount, 1, 'mic box remains one while captions update');
  await shot('3-newest-caption.png');
  // Hide caption leaves mic transcript alone.
  await evaluate(`(() => { const b = document.querySelector('button[aria-label="Hide caption"]'); if (b) b.click(); })()`);
  await waitFor('!([...document.querySelectorAll("div.fixed.z-40")].find((el) => (el.innerText || "").trim().startsWith("IZUKI") && el.querySelector(".izk-scroll")))', 'caption hidden');
  s = await ui();
  assert.equal(s.micCount, 1, 'hiding assistant caption leaves mic transcript visible');

  // Orb close (stopSpeaking) clears both boxes; re-opening shows only fresh text.
  await emit('izuki://caption', { text: 'Old caption before stop', paced: false });
  await waitFor('(() => { const els = [...document.querySelectorAll("div.fixed.z-40")]; const cap = els.find((el) => (el.innerText || "").trim().startsWith("IZUKI") && el.querySelector(".izk-scroll")); return cap && cap.querySelector(".izk-scroll").innerText.includes("Old caption before stop"); })()', 'caption before stop');
  await emit('izuki://stop-speaking', null);
  await waitFor('!document.querySelector(\'.izk-transcript\') && !([...document.querySelectorAll("div.fixed.z-40")].find((el) => (el.innerText || "").trim().startsWith("IZUKI") && el.querySelector(".izk-scroll")))', 'stop clears transcript and caption');
  await emit('izuki://transcript', { text: 'fresh mic after reopen', final: false });
  await waitFor('document.querySelector(\'.izk-transcript [role="region"]\')?.innerText === "fresh mic after reopen"', 'fresh mic transcript after stop');
  await emit('izuki://caption', { text: 'Fresh assistant after reopen', paced: false });
  await waitFor('(() => { const els = [...document.querySelectorAll("div.fixed.z-40")]; const cap = els.find((el) => (el.innerText || "").trim().startsWith("IZUKI") && el.querySelector(".izk-scroll")); return cap && cap.querySelector(".izk-scroll").innerText.includes("Fresh assistant after reopen"); })()', 'fresh caption after stop');
  s = await ui();
  assert.equal(s.micText, 'fresh mic after reopen', 'old transcript/caption text does not return after stop/reopen');
  assert(!s.capText.includes('Old caption'), 'old caption absent after reopen');
  assert(!s.micText.includes('Fresh assistant'), 'fresh assistant caption stays out of mic box');
  console.log('Captions/transcript: separate boxes, newest replaces old, stop clears both, fresh reopen clean.');

  if (expectPr357) {
    // ------------------------------------------- Second request handover (PR #357, fixed in 4b140eae)
    // Reopen ask bar while request A is still thinking, then send request B. The fixed engine
    // re-announces EV.thinking true for the new owner even though the shared flag is already on;
    // B's whenAnswered then sees on->off and clears the spinner when B's answer is in.
    await emit('izuki://stop-speaking', null);
    await pause(120);
    await openAsk();
    await ask('Dummy adjacent ask A');
    await emit('izuki://thinking', true);
    await pause(120);
    let adj = await ui();
    assert(adj.askBusy, 'ask bar busy while A is thinking');
    await emit('izuki://ask-bar', null); // reopen into typing while A is still thinking
    await waitFor('!!document.querySelector(\'[role="dialog"][aria-label="Ask Izuki"] input\')', 'ask bar reopened while A thinking');
    const askB = await ask('Dummy adjacent ask B');
    // Fixed engine handover: new owner re-announces thinking-on while the shared flag is already true.
    await emit('izuki://thinking', true);
    await emit('izuki://thinking', false); // B's answer is in; spinner must clear now, before chatDone
    await pause(200);
    const afterOff = await ui();
    assert.equal(afterOff.askBusy, false, `spinner clears when B answer is in: ${JSON.stringify(afterOff)}`);
    assert.equal(afterOff.askOpen, true, 'ask bar stays open until chatDone');
    await emit('izuki://chat-done', { id: askB.id });
    await pause(150);
    const afterDone = await ui();
    assert.equal(afterDone.askBusy, false, 'ask bar not busy after chatDone');
    console.log('PR357_ADJACENT_FIXED ' + JSON.stringify({
      note: 'AskBar B sent while A still thinking; engine handover re-emits thinking=true, then thinking=false clears spinner before chatDone.',
      spinnerAfterAnswerIn: afterOff.askBusy,
      clearsOnAnswerIn: !afterOff.askBusy,
      askOpenBeforeChatDone: afterOff.askOpen,
      busyAfterChatDone: afterDone.askBusy,
      askOpen: afterDone.askOpen,
    }));
    await emit('izuki://ask-bar', null);
    await waitFor('!!document.querySelector(\'[role="dialog"][aria-label="Ask Izuki"] input\')', 'ask bar cleanup');
    await pause(120);
    await closeAskByEscape();
  }

  await shot('4-final.png');
  assert.equal(errors.length, 0, errors.join('\n'));
  console.log(expectPr357 ? 'Overlay browser QA passed (including PR #357 spinner and handover expectations).' : 'Overlay browser QA core passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => {
  try { ws?.close(); } catch {}
  await closeTestBrowser(browser, profile);
  if (server) await server.close();
  await pause(500);
  if (profile && path.resolve(profile).startsWith(path.join(root, '.work') + path.sep)) try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  if (cacheDir) try { fs.rmSync(cacheDir, { recursive: true, force: true }); } catch {}
});
