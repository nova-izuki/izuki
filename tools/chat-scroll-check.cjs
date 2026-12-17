// Browser integration test against the real ChatTab (ChatTab.tsx).
// Dummy text only: stream a long reply, scroll 2+ screens up while it is
// still streaming, and check that the reading position is held, a Jump to
// latest control appears, and autoscroll resumes only at the bottom. Also
// check switching chats while scrolled up (the other chat opens at its
// bottom) and a new message arriving while scrolled away (position is held,
// Jump to latest appears, and jumping reaches the new message).
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { closeTestBrowser } = require('./browser-cleanup.cjs');
const root = path.resolve(__dirname, '..');
let origin = process.env.IZUKI_TEST_ORIGIN;
const edge = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let browser, ws, profile, server, cacheDir;

(async () => {
  if (!origin) {
    const { createServer } = await import('vite');
    fs.mkdirSync(path.join(root, '.work'), { recursive: true });
    cacheDir = fs.mkdtempSync(path.join(root, '.work', 'vite-chat-scroll-'));
    server = await createServer({
      configFile: path.join(root, 'vite.config.ts'),
      cacheDir,
      optimizeDeps: {
        force: true,
        entries: ['chat-scroll.html'].map((name) => path.join(root, 'tools/fixtures', name).split(path.sep).join('/')),
      },
      server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false },
    });
    await server.listen();
    origin = server.resolvedUrls.local[0].replace(/\/$/, '');
  }
  profile = fs.mkdtempSync(path.join(root, '.work', 'chat-scroll-browser-'));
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
    catch (e) { throw Error(`${e.message}: ${expression.slice(0, 180)}`); }
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const wait = async (expression) => {
    const until = Date.now() + 120000;
    let last = null;
    while (Date.now() < until) {
      try { if (await evaluate(`Boolean(${expression})`)) return; }
      catch (e) { if (/SyntaxError|not a valid selector/.test(e.message)) throw e; last = e; }
      await pause(100);
    }
    throw Error(`Timed out: ${expression}\n${last ? last.message : ''}\n${errors.join('\n')}`);
  };
  await call('Runtime.enable');
  await call('Page.enable');
  await call('Network.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 1000, height: 720, deviceScaleFactor: 1, mobile: false });
  await call('Page.navigate', { url: origin + '/tools/fixtures/chat-scroll.html' }, 90000);
  await wait('window.testReady && document.querySelector(".izk-chat-card textarea")');
  const shot = async (name) => {
    const out = process.env.IZUKI_SHOTS;
    if (!out) return;
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, name), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  };
  const metrics = () => evaluate(`(() => {
    const s = document.getElementById('chat-scroller');
    const card = document.querySelector('.izk-chat-card');
    const btn = [...document.querySelectorAll('button')].find((b) => /jump to latest/i.test(b.textContent || '') || /jump to latest/i.test(b.getAttribute('aria-label') || ''));
    const r = btn ? btn.getBoundingClientRect() : null;
    const visible = !!(r && r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth);
    return {
      top: Math.round(s.scrollTop * 100) / 100,
      height: s.scrollHeight,
      client: s.clientHeight,
      max: s.scrollHeight - s.clientHeight,
      dist: Math.round((s.scrollHeight - s.scrollTop - s.clientHeight) * 100) / 100,
      cardHeight: card ? Math.round(card.getBoundingClientRect().height) : 0,
      jumpText: btn ? (btn.textContent || '').trim() : null,
      jumpVisible: visible,
      jumpRect: r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height) } : null,
    };
  })()`);

  const scrollUpByWheel = async (screens = 2) => {
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 500, y: 360 });
    for (let i = 0; i < 24; i++) {
      await call('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 500, y: 360, deltaX: 0, deltaY: -260 });
      await pause(60);
      const now = await metrics();
      if (now.dist >= now.client * (screens + 0.15)) break;
    }
    await pause(150);
  };

  // Seed a few dummy turns so this is a normal ongoing chat, not a blank welcome screen.
  const seed = [];
  for (let i = 1; i <= 4; i++) {
    seed.push({ role: 'user', content: `Dummy seeded question ${i}: show me the earlier chat.` });
    seed.push({
      role: 'assistant',
      content: Array.from({ length: 5 }, (_, j) => `Seeded answer ${i}.${j + 1}: this is old dummy text kept above the live reply.`).join('\n'),
    });
  }
  await evaluate(`window.importTurns(${JSON.stringify(seed)})`);
  await wait(`document.querySelectorAll('.izk-chat-card .whitespace-pre-wrap').length >= 8`);
  await pause(700); // let the seeded conversation settle.

  // Send a dummy prompt through the real composer.
  await evaluate(`document.querySelector('.izk-chat-card textarea').focus()`);
  await call('Input.insertText', { text: 'Dummy streaming scroll test: please give a long plain answer.' });
  await pause(80);
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, text: String.fromCharCode(13) });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });
  await wait('window.testCalls.streams.length === 1');
  const id = await evaluate('window.testCalls.streams[0].id');

  // Stream a reply long enough to be several screens tall. Each chunk is deliberately small
  // so the update frequency matches real token streaming.
  const lines = Array.from({ length: 175 }, (_, i) =>
    `Dummy streamed reply line ${String(i + 1).padStart(3, '0')}: plain dummy text for the scroll anchoring check.`);
  const chunks = [];
  for (let i = 0; i < lines.length; i += 6) chunks.push(lines.slice(i, i + 6).join('\n') + '\n');

  const stream = async (from, to) => {
    for (let i = from; i < to; i++) {
      await evaluate(`window.emitDelta(${JSON.stringify({ id, text: chunks[i], done: false, error: null })})`);
      await pause(12);
    }
  };

  // First ~65% of the reply: while at the bottom, the view should follow the new text.
  const firstPhase = Math.floor(chunks.length * 0.65);
  await stream(0, firstPhase);
  await wait(`document.body.innerText.includes("Dummy streamed reply line 114")`);
  await pause(700); // let any follow scroll settle before measuring
  const following = await metrics();

  // Scroll up at least 2 full screens with real wheel input while the reply is still streaming.
  await scrollUpByWheel(2);
  const before = await metrics();
  assert(before.dist >= before.client * 2, `wheel did not move at least 2 screens up: ${JSON.stringify(before)}`);

  // Keep streaming the rest while scrolled up.
  await stream(firstPhase, chunks.length);
  await wait(`document.body.innerText.includes("Dummy streamed reply line 175")`);
  await pause(750); // let any competing smooth-scroll animation finish before measuring
  const after = await metrics();
  const drift = Math.round((after.top - before.top) * 100) / 100;
  const evidence = { viewport: { w: 1000, h: 720 }, followedAtBottom: following, before, after, drift, jumpButton: after.jumpVisible };
  console.log('SCROLL_EVIDENCE ' + JSON.stringify(evidence));
  await shot('1-stream-scrolled-up.png');

  assert(
    Math.abs(after.top - before.top) <= 3,
    `scrolling up 2+ screens during streaming snapped/drifted: scrollTop ${before.top} -> ${after.top} (${drift}px; distance from bottom ${before.dist} -> ${after.dist}px; ${JSON.stringify(evidence)})`
  );
  assert(
    after.dist >= after.client * 1.8,
    `view did not remain well above the latest reply after streaming: distance from bottom ${after.dist}px vs ${after.client}px viewport (${JSON.stringify(evidence)})`
  );
  assert(after.jumpVisible, `a visible Jump to latest control should appear while scrolled away from a streaming reply (${JSON.stringify(after)})`);
  assert(
    following.dist <= 6,
    `autoscroll at the bottom should keep the latest message and composer in view, got distance from bottom ${following.dist}px (${JSON.stringify(following)})`
  );

  // Jump to latest returns to the bottom and hides the control.
  await shot('2-jump-visible.png');
  await evaluate(`(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => /jump to latest/i.test(b.textContent || '') || /jump to latest/i.test(b.getAttribute('aria-label') || ''));
    if (!btn) throw new Error('Jump to latest button missing');
    btn.click();
  })()`);
  await wait(`(() => { const s = document.getElementById('chat-scroller'); return s.scrollHeight - s.scrollTop - s.clientHeight < 8; })()`);
  await wait(`!([...document.querySelectorAll('button')].some((b) => /jump to latest/i.test(b.textContent || '') && b.getBoundingClientRect().width > 0))`);
  const jumped = await metrics();
  assert(jumped.dist <= 8, `Jump to latest did not reach the bottom: ${JSON.stringify(jumped)}`);

  // Once back at the bottom, new chunks autoscroll again, and the reply can finish normally.
  await evaluate(`window.emitDelta(${JSON.stringify({ id, text: 'Dummy tail line: following resumed after jump.\n', done: false, error: null })})`);
  await wait(`document.body.innerText.includes("following resumed after jump")`);
  await wait(`(() => { const s = document.getElementById('chat-scroller'); return s.scrollHeight - s.scrollTop - s.clientHeight < 6; })()`);
  const resumed = await metrics();
  assert(resumed.dist <= 6, `autoscroll did not resume after returning to the bottom: ${JSON.stringify(resumed)}`);
  assert(!resumed.jumpVisible, 'Jump to latest stayed visible at the bottom');

  await evaluate(`window.emitDelta(${JSON.stringify({ id, text: 'Dummy reply complete.', done: true, error: null })})`);
  await wait(`!document.querySelector('.izk-chat-card button[aria-label="Stop"]')`);
  await wait(`document.body.innerText.includes("Dummy reply complete.")`);
  await shot('3-jumped-resumed-done.png');

  // --- Switching chats while scrolled up ---
  // Leaving a chat scrolled 2+ screens up must open the other saved chat at
  // its latest message, with no Jump control left over from the old chat.
  await scrollUpByWheel(2);
  const activeScrolledUp = await metrics();
  assert(
    activeScrolledUp.dist >= activeScrolledUp.client * 2,
    `active chat did not scroll 2+ screens up before switching: ${JSON.stringify(activeScrolledUp)}`
  );
  await evaluate(`(() => {
    const btn = document.querySelector('button[aria-label="Recent chats"]');
    if (!btn) throw new Error('Recent chats button missing');
    btn.click();
  })()`);
  await wait(`!!document.querySelector('#izuki-recent-chats')`);
  await wait(`[...document.querySelectorAll('#izuki-recent-chats button')].some((b) => (b.textContent || '').includes('Saved other chat (dummy)'))`);
  await evaluate(`(() => {
    const btn = [...document.querySelectorAll('#izuki-recent-chats button')].find((b) => (b.textContent || '').includes('Saved other chat (dummy)'));
    if (!btn) throw new Error('Other saved chat button missing');
    btn.click();
  })()`);
  await wait(`document.body.innerText.includes('Other saved answer 6 line 24')`);
  await wait(`localStorage.getItem('izuki.chat.active.v1') === 'qa-other-chat'`);
  await pause(700);
  const switchedChat = await metrics();
  console.log('CHAT_SWITCH_EVIDENCE ' + JSON.stringify({ leftAt: activeScrolledUp, openedAt: switchedChat }));
  await shot('4-switched-chat-bottom.png');
  assert(
    switchedChat.max > activeScrolledUp.top && switchedChat.max > switchedChat.client * 2,
    `switched-to chat should be long enough that a stale scroll position would leave it away from the bottom: ${JSON.stringify({ leftAt: activeScrolledUp, openedAt: switchedChat })}`
  );
  assert(
    switchedChat.dist <= 6,
    `switching chats while scrolled up left the other chat away from its bottom: ${JSON.stringify(switchedChat)}`
  );
  assert(!switchedChat.jumpVisible, `Jump to latest should be hidden after switching chats: ${JSON.stringify(switchedChat)}`);

  // --- A new message arrives while scrolled away ---
  await scrollUpByWheel(2);
  const beforeArrival = await metrics();
  assert(
    beforeArrival.dist >= beforeArrival.client * 2,
    `switched chat did not scroll 2+ screens up before the new message arrived: ${JSON.stringify(beforeArrival)}`
  );
  const incomingLines = Array.from({ length: 18 }, (_, i) =>
    `Incoming dummy follow-up line ${String(i + 1).padStart(2, '0')}: new text arriving below the reader.`);
  await evaluate(`window.importTurns(${JSON.stringify([
    { role: 'user', content: 'Incoming dummy question while scrolled away.' },
    { role: 'assistant', content: incomingLines.join('\n') },
  ])})`);
  await wait(`document.body.innerText.includes('Incoming dummy follow-up line 18')`);
  await pause(700);
  const afterArrival = await metrics();
  const driftOnArrival = Math.round((afterArrival.top - beforeArrival.top) * 100) / 100;
  const incomingBelow = await evaluate(`(() => {
    const s = document.getElementById('chat-scroller');
    const el = [...document.querySelectorAll('.izk-chat-card .whitespace-pre-wrap')].find((n) => (n.textContent || '').includes('Incoming dummy follow-up line 18'));
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const sr = s.getBoundingClientRect();
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), viewportBottom: Math.round(sr.bottom), below: r.top >= sr.bottom };
  })()`);
  const arrivalEvidence = { before: beforeArrival, after: afterArrival, drift: driftOnArrival, jumpButton: afterArrival.jumpVisible, incomingBelow };
  console.log('NEW_MESSAGE_EVIDENCE ' + JSON.stringify(arrivalEvidence));
  await shot('5-new-message-scrolled-away.png');
  assert(
    Math.abs(afterArrival.top - beforeArrival.top) <= 3,
    `a new message arriving while scrolled away moved the reading position: scrollTop ${beforeArrival.top} -> ${afterArrival.top} (${driftOnArrival}px; ${JSON.stringify(arrivalEvidence)})`
  );
  assert(
    afterArrival.height > beforeArrival.height + 100,
    `new message did not grow the chat below the viewport: height ${beforeArrival.height} -> ${afterArrival.height}`
  );
  assert(
    afterArrival.jumpVisible,
    `a visible Jump to latest control should appear when a new message arrives while scrolled away: ${JSON.stringify(afterArrival)}`
  );
  assert(
    incomingBelow && incomingBelow.below,
    `new message should arrive below the viewport while anchored, got ${JSON.stringify(incomingBelow)}`
  );

  // Jumping to latest reaches the new message and hides the control.
  await evaluate(`(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => /jump to latest/i.test(b.textContent || '') || /jump to latest/i.test(b.getAttribute('aria-label') || ''));
    if (!btn) throw new Error('Jump to latest button missing after new message');
    btn.click();
  })()`);
  await wait(`(() => { const s = document.getElementById('chat-scroller'); return s.scrollHeight - s.scrollTop - s.clientHeight < 8; })()`);
  await wait(`!([...document.querySelectorAll('button')].some((b) => /jump to latest/i.test(b.textContent || '') && b.getBoundingClientRect().width > 0))`);
  const afterNewJump = await metrics();
  assert(afterNewJump.dist <= 8, `Jump to latest did not reach the newly arrived message: ${JSON.stringify(afterNewJump)}`);
  await shot('6-new-message-jump.png');

  assert.equal(errors.length, 0, errors.join('\n'));
  console.log('Chat scroll browser: follows at bottom, holds position 2+ screens up while streaming, shows Jump to latest, jumps back, hides it, and resumes following; switching chats while scrolled up opens the other chat at its bottom with no Jump control; a new message arriving while scrolled away keeps position, shows Jump to latest, and jumping reaches the new message.');
})().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => {
  try { ws?.close(); } catch {}
  await closeTestBrowser(browser, profile);
  if (server) await server.close();
  await pause(500);
  if (profile && path.resolve(profile).startsWith(path.join(root, '.work') + path.sep)) try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  if (cacheDir) try { fs.rmSync(cacheDir, { recursive: true, force: true }); } catch {}
});
