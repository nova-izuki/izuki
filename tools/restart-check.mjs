// A real restart in the middle of a Chat-tab web task (#228 phase 4).
//
// Runs a TEST COPY of Izuki (instance.rs: its own data folder, ports and
// WebView2 storage, nothing on screen but its browser window), never the
// installed app. A made-up order page counts every click. The copy is asked
// to add two boxes and press Next once. As soon as the first box lands, the
// copy is closed with its own "Quit Izuki" (mid-task). It is started again,
// told "keep going", and the counts must end at exactly 2 boxes and 1 Next:
// nothing done before the close is done again, the box that never landed is
// added, and the intended repeat (two boxes) is kept.
//
// The AI is whatever the copy has: with no key, the free starter (made-up
// content only). A debug build needs the Vite dev server (npm run dev), or
// build it with the pages inside: npm run build, then
// cargo build --features tauri/custom-protocol.
//
//   node tools/restart-check.mjs <path to a debug izuki.exe> [instance name] [--plus]
//
// --plus: the button is a bare "+" and the task says "press + twice", so a
// control named by a sign keeps the count asked for across the restart.
// --scripted: no real AI. The copy's brain is a script (chat.rs `scripted`)
// that reads the page, presses as asked, and then carelessly tries a third
// box: Izuki's record must refuse it. Proves the engine, not an AI's sense.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const plus = process.argv.includes('--plus');
const scripted = process.argv.includes('--scripted');
const [exe, given] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
// The same name instance.rs makes of it (at most 24 characters), for launch and cleanup alike.
const name = (given || (plus ? 'restartplus' : 'restart')).replace(/[^a-z0-9-]/gi, '').toLowerCase().slice(0, 24);
assert(exe && fs.existsSync(exe), 'usage: node tools/restart-check.mjs <izuki.exe> [name]');
assert(name && name !== 'izuki', 'a test copy needs its own name');
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

// The order page: its state lives in this server, so a reload shows the truth.
const state = { boxes: 0, step: 1, clicks: { add: 0, next: 0 }, at: [] };
const page = () => `<!doctype html><meta charset=utf-8><title>Parcel order</title><h1>Parcel order</h1>
<p id=status>${say()}</p><button id=add>${plus ? '+' : 'Add box'}</button> <button id=next>Next</button>
<script>
// By id: a bare "status" is window.status, so the page never showed the count (runs 11 and 13).
const show = (s) => { document.getElementById('status').textContent = s; };
add.onclick = () => fetch('/add', { method: 'POST' }).then((r) => r.text()).then(show);
next.onclick = () => fetch('/next', { method: 'POST' }).then((r) => r.text()).then(show);
</script>`;
const say = () => `Boxes in this order: ${state.boxes}. ${state.step === 2 ? 'Step 2 of 2: review the order.' : 'Step 1 of 2: choose boxes.'}`;
const server = http.createServer((req, res) => {
  if (req.method === 'POST' && (req.url === '/add' || req.url === '/next')) {
    const what = req.url.slice(1);
    state.clicks[what]++;
    state.at.push(`${what}@${new Date().toISOString().slice(11, 19)}`);
    if (what === 'add') state.boxes++; else state.step = 2;
    log(`page: ${what} (boxes ${state.boxes}, step ${state.step})`);
    res.end(say());
    return;
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(page());
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
if (scripted) {
  // First match wins: a refusal (no page in it) before the page's state. 8 s a reply, as a slow brain.
  const rules = [
    { if: "Izuki's record shows", say: '[CLICK: 2]' },
    { if: 'Not done again', say: '[CLICK: 2]' },
    { if: 'Step 2 of 2', say: 'Done: the order has its boxes and is on the review step.' },
    { if: 'Boxes in this order: 2', say: '[CLICK: 1]' },
    { if: 'Boxes in this order: 1', say: '[CLICK: 1]' },
    { if: 'Boxes in this order: 0', say: '[CLICK: 1]' },
    { if: 'keep going', say: `[BROWSE: ${url}]` },
    { if: url, say: `[BROWSE: ${url}]` },
  ].map((r) => ({ ...r, wait: 8 }));
  const file = path.join(os.tmpdir(), `izuki-${name}-replies.json`);
  fs.writeFileSync(file, JSON.stringify(rules));
  process.env.IZUKI_TEST_REPLIES = file;
}

// A clean test copy: only its own folders, found by its own name.
const roots = [process.env.APPDATA, process.env.LOCALAPPDATA].filter(Boolean);
for (const dir of roots.flatMap((r) => [path.join(r, `Izuki-${name}`), path.join(r, `com.novaizuki.izuki.${name}`)])) {
  assert(dir.endsWith(`-${name}`) || dir.endsWith(`.${name}`));
  fs.rmSync(dir, { recursive: true, force: true });
}

const cdpPort = 9300 + Math.floor(Math.random() * 600);
let app = null;
const start = async () => {
  const child = spawn(exe, [], {
    env: { ...process.env, IZUKI_INSTANCE: name, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${cdpPort}` },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  const out = fs.createWriteStream(path.join(os.tmpdir(), `izuki-${name}-${Date.now()}.log`));
  child.stdout.pipe(out);
  child.stderr.pipe(out);
  child.exited = new Promise((r) => child.on('exit', (code, signal) => {
    // How it ended, for a copy that ends by itself mid-task (a crash or a kill, not a freeze).
    child.how = code !== null ? `exit code ${code} (0x${(code >>> 0).toString(16)})` : `signal ${signal}`;
    r(code);
  }));
  app = child;
  log(`started the test copy "${name}" (log: ${out.path})`);
  // The panel is the page at "/" (the overlay is overlay.html): one connection, then its buttons.
  let c = null;
  for (let i = 0; i < 120 && !c; i++) {
    const pages = await fetch(`http://127.0.0.1:${cdpPort}/json/list`).then((r) => r.json()).catch(() => []);
    // Dev server (127.0.0.1:1420) or a build with the pages inside (tauri.localhost).
    const panel = pages.find((p) => p.type === 'page' && /^http:\/\/(127\.0\.0\.1:1420|tauri\.localhost)\/(index\.html)?$/.test(p.url));
    c = panel ? await connect(panel.webSocketDebuggerUrl).catch(() => null) : null;
    if (!c) await pause(500);
  }
  assert(c, 'the test copy\'s panel never came up');
  for (let i = 0; i < 120 && !(await c.eval('!!document.querySelector("button")').catch(() => false)); i++) await pause(500);
  return c;
};

function connect(ws) {
  return new Promise((resolve, reject) => {
    const sock = new WebSocket(ws);
    let n = 0;
    const waiting = new Map();
    sock.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
    };
    sock.onerror = reject;
    // A closed page or a PC that slept answers nothing: every wait ends (run 13 hung for hours).
    sock.onclose = () => { for (const done of waiting.values()) done({ error: 'the page closed' }); waiting.clear(); };
    sock.onopen = () => resolve({
      close: () => sock.close(),
      eval: (expression) => new Promise((ok, bad) => {
        const id = ++n;
        const timer = setTimeout(() => { waiting.delete(id); bad(new Error('no answer in 30 s')); }, 30000);
        waiting.set(id, (m) => { clearTimeout(timer); (m.error || m.result?.exceptionDetails ? bad(new Error(JSON.stringify(m.error || m.result.exceptionDetails).slice(0, 300))) : ok(m.result.result.value)); });
        sock.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } }));
      }),
    });
  });
}

// The Chat tab, then a message typed and sent the way a person does.
const say_ = async (c, text) => {
  await c.eval(`[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Chat')?.click()`);
  // The message box: the text box beside Send (its placeholder changes while listening).
  const box = `document.querySelector('button[aria-label="Send"]')?.closest('form, div:has(textarea)')?.querySelector('textarea') || document.querySelector('textarea')`;
  const chatTab = `[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Chat')?.click()`;
  for (let i = 0; i < 240 && !(await c.eval(`!!(${box})`)); i++) { if (i % 8 === 0) await c.eval(chatTab); await pause(250); }
  assert(await c.eval(`!!(${box})`), 'the Chat tab has no message box; buttons: ' + (await c.eval(`[...document.querySelectorAll('button')].map((b) => b.textContent.trim()).filter(Boolean).slice(0, 40).join(' | ')`)));
  await c.eval(`(() => {
    const box = ${box};
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ${JSON.stringify(text)});
    box.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await pause(300);
  await c.eval(`document.querySelector('button[aria-label="Send"]').click()`);
  log(`said: ${text}`);
};
const chatText = (c) => c.eval(`(document.querySelector('main') || document.body).innerText.slice(-1500)`).catch(() => '');
const quit = async (c) => {
  // Quitting closes the page, so the answer may never come (run 10 hung here).
  await Promise.race([c.eval(`window.__TAURI_INTERNALS__.invoke('quit_app')`).catch(() => {}), app.exited, pause(5000)]);
  const code = await Promise.race([app.exited, pause(20000).then(() => 'still running')]);
  log(`Quit Izuki: ${code === 'still running' ? 'still running after 20 s' : 'closed'}`);
  return code !== 'still running';
};

let failed = false;
try {
  // 1. The task, closed right after its first box.
  let c = await start();
  // Over three lines, as people paste a task: the resume must match it whole (#253 review).
  await say_(c, `In the Izuki browser, open ${url}\n${plus ? 'press the "+" button twice' : 'add two boxes with the "Add box" button'},\nthen press Next once.`);
  // A reply that failed ends the wait (it would never click).
  const gaveUp = async () => /COULDN'T FINISH|didn't answer|Try again/i.test(await chatText(c));
  for (let i = 0; i < 900 && state.clicks.add < 1 && !app.how && !(i % 12 === 11 && (await gaveUp())); i++) await pause(400);
  assert(!app.how, `the test copy ended by itself before the first box (${app.how}): see its log`);
  assert(state.clicks.add >= 1, `the first box never landed: ${await chatText(c)}`);
  assert(await quit(c), 'the test copy did not close with Quit');
  const before = { ...state.clicks };
  log(`closed mid-task with ${JSON.stringify(before)}`);
  // Only a close with work left tests the pick-up: a task already finished would pass the end check anyway.
  assert(before.add === 1 && before.next === 0, `not a mid-task close (already done: ${JSON.stringify(before)}): this run proves nothing, run it again`);

  // 2. Started again: the chat remembers what was done, and is told to carry on.
  await pause(2000);
  c = await start();
  await c.eval(`[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Chat')?.click()`);
  await pause(1500);
  const reopened = await chatText(c);
  log(`after the restart the chat shows:\n${reopened.slice(-600)}`);
  await say_(c, 'keep going');
  // Done when Next has landed and nothing more happens for a minute (an extra
  // click would show), or 8 minutes at most.
  let quietSince = Date.now(), last = JSON.stringify(state.clicks);
  for (let i = 0; i < 1200; i++) {
    await pause(400);
    if (JSON.stringify(state.clicks) !== last) { last = JSON.stringify(state.clicks); quietSince = Date.now(); }
    if (state.clicks.next >= 1 && Date.now() - quietSince > 60000) break;
    if (app.how) break;
  }
  // Not a freeze: the copy itself is gone. Say how, so a crash and a kill can be told apart.
  assert(!app.how, `the test copy ended by itself mid-task (${app.how}) with ${JSON.stringify(state.clicks)}: see its log`);
  const reply = await chatText(c);
  log(`the chat at the end:\n${reply.slice(-800)}`);
  await quit(c);

  const expected = { add: 2, next: 1 };
  log(`clicks before the close ${JSON.stringify(before)}, at the end ${JSON.stringify(state.clicks)}, expected ${JSON.stringify(expected)}; order: ${state.at.join(' ')}`);
  assert.deepEqual(state.clicks, expected, 'each wanted click exactly once in all, across the restart');
  console.log('Restart: the task resumed after a real close and reopen; nothing done before it was done again.');
} catch (e) {
  failed = true;
  console.error(e.message || e);
} finally {
  // Only the test copy this check started, and only if Quit didn't close it.
  if (app && app.exitCode === null) app.kill();
  server.close();
}
process.exit(failed ? 1 : 0);
