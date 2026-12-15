// Native check of PR #357 on a hidden Izuki TEST COPY (IZUKI_INSTANCE, own data, wiped).
// The AI is a fake OpenAI-style server on 127.0.0.1 (nothing leaves the PC; request
// bodies are never logged or stored). Voice: the Windows system voice. Made-up text only.
// usage: npm run build; cd src-tauri; cargo build --features tauri/custom-protocol; node tools/orb-spinner-live-check.mjs <izuki.exe> [label]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const [exe, label = 'run'] = process.argv.slice(2);
const name = 'orbqa';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const t0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);

// ---- fake AI: per-request delay / failure plan ----
const plans = []; let served = 0;
const REPLY = 'This is a made up test answer about paper boats on a calm pond. One, two, three, four, five, six, seven.';
const server = http.createServer((req, res) => {
  let body = ''; req.on('data', (c) => { body += c; });
  req.on('end', async () => {
    if (req.method !== 'POST' || !/chat\/completions/.test(req.url)) { res.writeHead(200, { 'content-type': 'application/json' }); return res.end('{"data":[{"id":"fake"}]}'); }
    // Matched on the made-up question in the LAST user turn; the body itself is never logged or kept.
    const lastUser = (() => { try { const m = JSON.parse(body).messages || []; return String([...m].reverse().find((x) => x.role === 'user')?.content || ''); } catch { return ''; } })();
    const step = plans.find((p) => lastUser.includes(p.match)) || { delay: 300, match: '(none)' };
    const n = ++served; const stream = /"stream"\s*:\s*true/.test(body); body = '';
    log(`fake AI request #${n} (${stream ? 'stream' : 'whole'}) plan=${JSON.stringify(step)}`);
    await pause(step.delay);
    if (step.fail) { res.writeHead(500, { 'content-type': 'application/json' }); return res.end('{"error":{"message":"made-up test failure"}}'); }
    const text = step.text || REPLY;
    if (!stream) { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ choices: [{ message: { role: 'assistant', content: text }, finish_reason: 'stop' }] })); }
    res.writeHead(200, { 'content-type': 'text/event-stream' });
    for (const w of text.match(/\S+\s*/g)) { res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: w } }] })}\n\n`); await pause(15); }
    res.write('data: [DONE]\n\n'); res.end();
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const aiPort = server.address().port;

// ---- the test copy ----
for (const r of [process.env.APPDATA, process.env.LOCALAPPDATA]) for (const d of [`Izuki-${name}`, `com.novaizuki.izuki.${name}`]) fs.rmSync(path.join(r, d), { recursive: true, force: true });
const port = 9300 + Math.floor(Math.random() * 600);
const app = spawn(exe, [], { env: { ...process.env, IZUKI_INSTANCE: name, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}` }, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
const appLog = path.join(os.tmpdir(), `izuki-${name}-${Date.now()}.log`); const out = fs.createWriteStream(appLog); app.stdout.pipe(out); app.stderr.pipe(out);
log(`test copy pid ${app.pid}, log ${appLog}`);

function connect(ws) {
  return new Promise((resolve, reject) => {
    const sock = new WebSocket(ws); let n = 0; const waiting = new Map();
    sock.onmessage = (e) => { const m = JSON.parse(e.data); if (waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } };
    sock.onerror = reject;
    sock.onopen = () => resolve((expression) => new Promise((ok, bad) => {
      const id = ++n; const t = setTimeout(() => { waiting.delete(id); bad(Error('no answer')); }, 30000);
      waiting.set(id, (m) => { clearTimeout(t); m.error || m.result?.exceptionDetails ? bad(Error(JSON.stringify(m.error || m.result.exceptionDetails).slice(0, 400))) : ok(m.result.result.value); });
      sock.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } }));
    }));
  });
}
const results = []; let failed = 0;
const check = (ok, what, detail = '') => { results.push(`${ok ? 'PASS' : 'FAIL'} ${what}${detail ? ` — ${detail}` : ''}`); if (!ok) failed++; log(ok ? 'PASS' : 'FAIL', what, detail); };

let panel, overlay;
try {
  let pages = [];
  for (let i = 0; i < 120; i++) {
    pages = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).catch(() => []);
    if (pages.some((p) => /tauri\.localhost\/(index\.html)?$/.test(p.url)) && pages.some((p) => /overlay/i.test(p.url))) break;
    await pause(500);
  }
  log('pages:', pages.filter((p) => p.type === 'page').map((p) => p.url).join(' | '));
  panel = await connect(pages.find((p) => /tauri\.localhost\/(index\.html)?$/.test(p.url)).webSocketDebuggerUrl);
  overlay = await connect(pages.find((p) => /overlay/i.test(p.url)).webSocketDebuggerUrl);

  // Settings of the COPY only: the fake AI, only that brain, the system voice, follow mode on.
  await pause(3000);
  const saved = await panel(`(async () => {
    const I = window.__TAURI_INTERNALS__; const s = await I.invoke('get_settings');
    const fake = { id: 'custom', label: 'Fake test AI', base_url: 'http://127.0.0.1:${aiPort}/v1', model: 'fake', api_key: 'test', enabled: true };
    s.providers = [...s.providers.filter((p) => p.id !== 'custom'), fake];
    s.active_provider = 'custom'; s.fallback_provider = null; s.brain_mode = 'one';
    s.voice_engine = 'system'; s.follow_mode_enabled = true;
    const r = await I.invoke('save_settings', { settings: s });
    return { active: r.active_provider, mode: r.brain_mode, voice: r.voice_engine, follow: r.follow_mode_enabled };
  })()`);
  log('copy settings:', JSON.stringify(saved));
  await panel(`location.reload()`).catch(() => {});
  await pause(4000);
  panel = await connect((await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json())).find((p) => /tauri\.localhost\/(index\.html)?$/.test(p.url)).webSocketDebuggerUrl);

  // Record the request events as the overlay receives them (real Tauri events between the two webviews).
  await overlay(`(() => {
    const I = window.__TAURI_INTERNALS__; window.__ev = []; const T0 = performance.now();
    for (const e of ['izuki://thinking', 'izuki://chat-done', 'izuki://run-chat', 'izuki://caption']) {
      const h = I.transformCallback((x) => window.__ev.push([Math.round(performance.now() - T0), e.slice(8), JSON.stringify(x.payload).slice(0, 40)]));
      I.invoke('plugin:event|listen', { event: e, target: { kind: 'Any' }, handler: h });
    }
    window.__t = () => Math.round(performance.now() - T0);
    return true;
  })()`);

  const Q = {
    bubbleOpen: `!!document.querySelector('button[aria-label="Open chat"],button[aria-label="Close chat"][data-izk-hit]')`,
    isOpen: `!!document.querySelector('textarea[placeholder^="Tell Izuki"]')`,
    spinning: `!!document.querySelector('textarea[placeholder^="Tell Izuki"]')?.parentElement?.querySelector('.animate-spin')`,
    sendDisabled: `!!document.querySelector('textarea[placeholder^="Tell Izuki"]')?.parentElement?.querySelector('button[aria-label^="Send"]')?.disabled`,
  };
  const ov = (k) => overlay(Q[k] ?? k);
  const type = (t) => overlay(`(() => { const b = document.querySelector('textarea[placeholder^="Tell Izuki"]'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(b, ${JSON.stringify(t)}); b.dispatchEvent(new Event('input', { bubbles: true })); return b.value; })()`);
  const send = () => overlay(`document.querySelector('textarea[placeholder^="Tell Izuki"]').parentElement.querySelector('button[aria-label^="Send"]').click()`);
  // The bubble toggles on a pointer press and release (a drag helper): synthetic page events, never the real pointer.
  const bubble = () => overlay(`(() => { const b = document.querySelector('button[data-izk-hit][aria-label$="chat"]'); const r = b.getBoundingClientRect(); const o = { bubbles: true, pointerId: 1, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, button: 0, buttons: 1, isPrimary: true, pointerType: 'mouse' }; b.dispatchEvent(new PointerEvent('pointerdown', o)); window.dispatchEvent(new PointerEvent('pointerup', { ...o, buttons: 0 })); b.dispatchEvent(new PointerEvent('pointerup', { ...o, buttons: 0 })); return b.getAttribute('aria-label'); })()`);
  const events = () => overlay(`window.__ev`);
  const evSince = async (n) => (await events()).slice(n);
  const waitFor = async (expr, ms, step = 50) => { const until = Date.now() + ms; while (Date.now() < until) { if (await overlay(expr).catch(() => false)) return true; await pause(step); } return false; };

  for (let i = 0; i < 60 && !(await ov('bubbleOpen')); i++) await pause(500);
  check(await ov('bubbleOpen'), 'floating chat bubble is up in the hidden overlay (native show_follow)');
  const toggleOpen = async (want) => { for (let i = 0; i < 3 && (await ov('isOpen')) !== want; i++) { await bubble(); await pause(400); } return (await ov('isOpen')) === want; };

  // ---- A: answer arrives while closed; reopen while Izuki is still speaking ----
  let mark = (await events()).length;
  check(await toggleOpen(true), 'A: bubble opens the chat');
  plans.push({ match: 'paper boats', delay: 800 });
  await type('Made-up test: tell me about paper boats'); await send();
  await pause(150);
  check(await ov('spinning'), 'A: spinner shows while thinking');
  check(await toggleOpen(false), 'A: bubble closes the chat mid-request');
  const answerIn = await waitFor(`window.__ev.slice(${mark}).some((e) => e[1] === 'thinking' && e[2] === 'false')`, 30000);
  const doneAlready = await overlay(`window.__ev.slice(${mark}).some((e) => e[1] === 'chat-done')`);
  check(answerIn, 'A: thinking goes off when the answer is in');
  check(!doneAlready, 'A: Izuki is still speaking (chat-done not yet sent)', doneAlready ? 'speech ended before reopen: reopen-during-speech not exercised' : '');
  check(await toggleOpen(true), 'A: bubble reopens the chat');
  await pause(200);
  const spinA = await ov('spinning'); await type('next made-up question'); await pause(100);
  const disA = await ov('sendDisabled');
  const stillSpeaking = !(await overlay(`window.__ev.slice(${mark}).some((e) => e[1] === 'chat-done')`));
  check(!spinA, 'A: reopened during speech: no spinner', `still speaking=${stillSpeaking}`);
  check(!disA, 'A: reopened during speech: Send accepts text');
  await waitFor(`window.__ev.slice(${mark}).some((e) => e[1] === 'chat-done')`, 60000, 200);
  const evA = await evSince(mark);
  const tOff = evA.find((e) => e[1] === 'thinking' && e[2] === 'false')?.[0]; const tDone = evA.find((e) => e[1] === 'chat-done')?.[0];
  log('A events:', JSON.stringify(evA.filter((e) => e[1] !== 'caption')));
  check(tOff != null && tDone != null && tDone - tOff > 1000, 'A: answer-in came well before the end of speech', `thinking off→chat-done ${tDone - tOff} ms`);
  check(!(await ov('spinning')), 'A: after chat-done: no spinner');
  await type('');

  // ---- B: second question while the first is still thinking (PR-Agent c85612989e4d) ----
  mark = (await events()).length;
  plans.push({ match: 'slow question one', delay: 5000 }, { match: 'quick question two', delay: 700 });
  await type('Made-up slow question one'); await send(); await pause(400);
  check(await ov('spinning'), 'B: first question spinning');
  check(await toggleOpen(false) && await toggleOpen(true), 'B: bubble closes and reopens while the first is thinking');
  await pause(200);
  check(await ov('spinning'), 'B: bubble reopen while still thinking keeps the honest spinner');
  await overlay(`document.querySelector('button[aria-label="Close chat"]:not([data-izk-hit])').click()`); await pause(300);
  check(await toggleOpen(true), 'B: X closes (cancels) and the bubble reopens'); await pause(200);
  check(!(await ov('spinning')), 'B: after X, reopened while the first was thinking: no spinner');
  await type('Made-up quick question two'); await send(); const sentAt = await overlay('window.__t()');
  await pause(150);
  check(await ov('spinning'), 'B: second question spinning');
  // Its spinner must end when ITS answer is in (thinking off), not wait for chat-done.
  const clearedEarly = await waitFor(`!(${Q.spinning})`, 20000, 50);
  const tClear = await overlay('window.__t()');
  const evB = await evSince(mark);
  const idOf = (e) => (e[2].match(/"id":([\d.]+)/) || [])[1];
  const q2 = idOf(evB.filter((e) => e[1] === 'run-chat').pop());
  const doneB = evB.filter((e) => e[1] === 'chat-done' && idOf(e) === q2);
  log('B events:', JSON.stringify(evB.filter((e) => e[1] !== 'caption')));
  check(clearedEarly && (doneB.length === 0 || doneB[0][0] > tClear), 'B: second spinner ends when its answer is in, before its speech ends', `spinner cleared at ${tClear}, chat-done ${doneB[0]?.[0] ?? 'not yet'}`);
  await waitFor(`window.__ev.slice(${mark}).filter((e) => e[1] === 'chat-done').length >= 2`, 30000, 200);
  check(!(await ov('spinning')), 'B: late finish of question one leaves no spinner');

  // ---- C: failing AI, and Esc mid-request ----
  mark = (await events()).length;
  plans.push({ match: 'question that fails', delay: 300, fail: true });
  await type('Made-up question that fails'); await send(); await pause(150);
  const clearedFail = await waitFor(`!(${Q.spinning})`, 60000, 100);
  check(clearedFail, 'C: failing AI: spinner ends with no extra clicks');
  await waitFor(`window.__ev.slice(${mark}).some((e) => e[1] === 'chat-done')`, 60000, 200);
  log('C events:', JSON.stringify((await evSince(mark)).filter((e) => e[1] !== 'caption')));
  mark = (await events()).length;
  plans.push({ match: 'cancelled with Esc', delay: 6000 });
  await type('Made-up question cancelled with Esc'); await send(); await pause(400);
  await overlay(`document.querySelector('textarea[placeholder^="Tell Izuki"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
  await pause(300);
  check(!(await ov('isOpen')), 'C: Esc closes the chat mid-request');
  await toggleOpen(true); await pause(200);
  check(!(await ov('spinning')), 'C: reopen after Esc: no spinner');
  await pause(8000);
  check(!(await ov('spinning')), 'C: the cancelled request finishing late leaves no spinner');
  log('C2 events:', JSON.stringify((await evSince(mark)).filter((e) => e[1] !== 'caption')));

  // ---- D: the Alt+Space ask bar (the event Rust's hotkey sends; a test copy has no global keys) ----
  // Taking the mouse also focuses the overlay window: a hidden test copy must never take focus from the
  // person's own window, so only that one window call is skipped here (the bar's own logic still runs).
  await overlay(`(() => { const I = window.__TAURI_INTERNALS__; const real = I.invoke.bind(I); I.invoke = (cmd, ...a) => cmd === 'set_overlay_interactive' ? Promise.resolve(null) : real(cmd, ...a); return true; })()`);
  const bar = `document.querySelector('[role="dialog"][aria-label="Ask Izuki"]')`;
  const barBusy = `!!document.querySelector('.izk-ask-orb-busy')`;
  const barAnswer = `(document.querySelector('[role="dialog"][aria-label="Ask Izuki"] [aria-live="polite"]')?.innerText || '')`;
  const altSpace = () => overlay(`window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event: 'izuki://ask-bar', payload: null })`);
  const ask = (q) => overlay(`(async () => { for (let i = 0; i < 40 && !document.querySelector('input[aria-label^="Ask Izuki anything"]'); i++) await new Promise((r) => setTimeout(r, 50)); const b = document.querySelector('input[aria-label^="Ask Izuki anything"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(b, ${JSON.stringify(q)}); b.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((r) => setTimeout(r, 50)); b.form.requestSubmit(); return true; })()`);
  await toggleOpen(false);
  mark = (await events()).length;
  plans.push({ match: 'ask bar question', delay: 800 });
  await altSpace(); await pause(300);
  check(await overlay(`!!${bar}`), 'D: Alt+Space event opens the ask bar');
  await ask('Made-up ask bar question about kites'); await pause(150);
  check(await overlay(barBusy), 'D: ask bar busy while thinking');
  const dIn = await waitFor(`window.__ev.slice(${mark}).some((e) => e[1] === 'thinking' && e[2] === 'false')`, 20000);
  await pause(150);
  const dDoneYet = await overlay(`window.__ev.slice(${mark}).some((e) => e[1] === 'chat-done')`);
  check(dIn && !(await overlay(barBusy)), 'D: busy ends when the answer is in', `speech still going=${!dDoneYet}`);
  check(await overlay(`!!${bar}`) && (await overlay(barAnswer)).trim().length > 0, 'D: bar stays up with the answer while Izuki speaks', JSON.stringify((await overlay(barAnswer)).slice(0, 60)));
  await waitFor(`window.__ev.slice(${mark}).some((e) => e[1] === 'chat-done')`, 60000, 200);
  await pause(1000);
  check(await overlay(`!!${bar}`), 'D: bar still up right after the voice ends (it fades later)');
  check(await waitFor(`!${bar}`, 40000, 250), 'D: bar fades by itself afterwards');
  log('D events:', JSON.stringify((await evSince(mark)).filter((e) => e[1] !== 'caption')));

  // ---- E: a second ask while the first is still thinking (Freebuff's ADJACENT_FINDING repro, natively) ----
  mark = (await events()).length;
  plans.push({ match: 'slow ask one', delay: 5000 }, { match: 'quick ask two', delay: 700 });
  await altSpace(); await pause(300); await ask('Made-up slow ask one'); await pause(600);
  check(await overlay(barBusy), 'E: first ask busy');
  await altSpace(); await pause(300);
  check(await overlay(`!!document.querySelector('input[aria-label^="Ask Izuki anything"]')`), 'E: Alt+Space while the first is thinking opens a fresh box');
  await ask('Made-up quick ask two'); await pause(150);
  check(await overlay(barBusy), 'E: second ask busy');
  const eIdOf = (e) => (e[2].match(/"id":([\d.]+)/) || [])[1];
  check(await waitFor(`!(${barBusy})`, 20000, 50), 'E: second ask busy clears');
  const evE = await evSince(mark);
  const q2E = eIdOf(evE.filter((e) => e[1] === 'run-chat').pop());
  const doneE = evE.find((e) => e[1] === 'chat-done' && eIdOf(e) === q2E);
  check(!doneE, 'E: ...when its answer is in, before its own voice ends', doneE ? `chat-done already at ${doneE[0]}` : '');
  await waitFor(`!${bar}`, 60000, 250);
  check(!(await overlay(barBusy)), 'E: the first ask finishing late leaves no busy bar');
  log('E events:', JSON.stringify((await evSince(mark)).filter((e) => e[1] !== 'caption')));
} catch (e) {
  failed++; log('ERROR', e.message);
} finally {
  await (panel ? panel(`window.__TAURI_INTERNALS__.invoke('quit_app')`).catch(() => {}) : null);
  await Promise.race([new Promise((r) => app.on('exit', r)), pause(15000)]);
  if (app.exitCode === null) { app.kill(); log('killed test copy', app.pid); }
  server.close();
  console.log(`\n== ${label}: ${results.length - failed} passed, ${failed} failed`); for (const r of results) console.log(r);
  process.exit(failed ? 1 : 0);
}
