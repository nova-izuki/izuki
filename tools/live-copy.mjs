// A TEST COPY of Izuki for live chat checks (instance.rs): its own data,
// ports and WebView2 storage, wiped first; never the installed app. Needs a
// build with the pages inside (npm run build, then cargo build --features
// tauri/custom-protocol). The AI is the copy's own: with no key, the free
// starter (made-up content only).
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const pause = (ms) => new Promise((r) => setTimeout(r, ms));
export const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

function connect(ws) {
  return new Promise((resolve, reject) => {
    const sock = new WebSocket(ws); let n = 0; const waiting = new Map();
    sock.onmessage = (e) => { const m = JSON.parse(e.data); if (waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } };
    sock.onerror = reject;
    sock.onclose = () => { for (const d of waiting.values()) d({ error: 'closed' }); waiting.clear(); };
    sock.onopen = () => resolve((expression) => new Promise((ok, bad) => {
      const id = ++n; const t = setTimeout(() => { waiting.delete(id); bad(Error('no answer')); }, 30000);
      waiting.set(id, (m) => { clearTimeout(t); m.error || m.result?.exceptionDetails ? bad(Error(JSON.stringify(m.error || m.result.exceptionDetails).slice(0, 300))) : ok(m.result.result.value); });
      sock.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } }));
    }));
  });
}

/** Starts the copy and opens its Chat tab: { evaluate, invoke, say, ask, close }. */
export async function startCopy(exe, name) {
  assert(exe && fs.existsSync(exe), 'usage: node <check> <izuki.exe>');
  for (const r of [process.env.APPDATA, process.env.LOCALAPPDATA]) {
    for (const d of [path.join(r, `Izuki-${name}`), path.join(r, `com.novaizuki.izuki.${name}`)]) fs.rmSync(d, { recursive: true, force: true });
  }
  const port = 9300 + Math.floor(Math.random() * 600);
  const app = spawn(exe, [], { env: { ...process.env, IZUKI_INSTANCE: name, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}` }, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  const out = fs.createWriteStream(path.join(os.tmpdir(), `izuki-${name}-${Date.now()}.log`));
  app.stdout.pipe(out); app.stderr.pipe(out);
  // How it ended, if it ends by itself (a crash or a kill): checks stop waiting and say so.
  let how = null;
  const exited = new Promise((r) => app.on('exit', (code, signal) => {
    how = code !== null ? `exit code ${code} (0x${(code >>> 0).toString(16)})` : `signal ${signal}`;
    r(code);
  }));
  log(`test copy "${name}" started, log`, out.path);
  // Only the copy this check started, and only if Quit didn't close it.
  const close = async (evaluate) => {
    if (evaluate) await Promise.race([evaluate(`window.__TAURI_INTERNALS__.invoke('quit_app')`).catch(() => {}), exited, pause(5000)]);
    await Promise.race([exited, pause(15000)]);
    if (app.exitCode === null) app.kill();
  };
  let evaluate = null;
  try {
    for (let i = 0; i < 120 && !evaluate; i++) {
      const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).catch(() => []);
      const panel = pages.find((p) => p.type === 'page' && /^http:\/\/tauri\.localhost\/(index\.html)?$/.test(p.url));
      evaluate = panel ? await connect(panel.webSocketDebuggerUrl).catch(() => null) : null;
      if (!evaluate) await pause(500);
    }
    assert(evaluate, 'the test copy\'s panel never came up');
  } catch (e) { await close(null); throw e; }
  const box = `document.querySelector('textarea')`;
  for (let i = 0; i < 240 && !(await evaluate(`!!(${box})`).catch(() => false)); i++) {
    if (i % 8 === 0) await evaluate(`[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Chat')?.click()`).catch(() => {});
    await pause(250);
  }
  const invoke = (cmd, args = {}) => evaluate(`window.__TAURI_INTERNALS__.invoke(${JSON.stringify(cmd)}, ${JSON.stringify(args)})`);
  const chat = () => evaluate(`(document.querySelector('main') || document.body).innerText.slice(-1500)`).catch(() => '');
  const say = async (text) => {
    await evaluate(`(() => { const b = ${box}; Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(b, ${JSON.stringify(text)}); b.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await pause(300);
    await evaluate(`document.querySelector('button[aria-label="Send"]').click()`);
    log('said:', text);
  };
  // The reply to `text`, once it has ended and `ready()` holds (minutes at most).
  const ask = async (text, ready = () => true, minutes = 6) => {
    await say(text);
    let reply = '';
    // A deadline in time, not turns: a slow page read can't stretch it.
    const until = Date.now() + minutes * 60_000;
    const within = (p, fallback) => Promise.race([p, pause(Math.max(0, until - Date.now())).then(() => fallback)]);
    for (let i = 0; Date.now() < until; i++) {
      await pause(500);
      // Never a partial reply as if it were the answer: the caller reports it and cleans up.
      if (how) throw new Error(`the test copy ended by itself (${how})`);
      reply = await within(chat(), reply);
      const busy = await within(evaluate(`!!document.querySelector('button[aria-label="Stop"]')`).catch(() => true), true);
      if (!busy && i > 10 && (ready() || /COULDN'T FINISH|didn't answer|Try again/i.test(reply))) return reply.split(text).pop();
    }
    // Still going at the deadline: a timeout, never a partial reply passed off as the answer.
    throw new Error(`no finished reply in ${minutes} min; the chat shows: ${reply.split(text).pop().slice(-300)}`);
  };
  return { evaluate, invoke, say, ask, ended: () => how, close: () => close(evaluate) };
}
