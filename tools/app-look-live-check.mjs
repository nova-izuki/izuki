// What the screen agent sends the AI per look in a Windows app, measured on a
// silent Izuki TEST COPY (IZUKI_INSTANCE, own data, wiped) driving Windows
// Calculator ON THE REAL DESKTOP (it moves the pointer and clicks: run it only
// when nobody is using the PC). The AI is a fake OpenAI-style server on
// 127.0.0.1 that answers from the numbered controls in the request; nothing
// leaves the PC and request bodies are never logged or kept, only their sizes.
// usage: node tools/app-look-live-check.mjs <label=izuki.exe> [<label=izuki.exe> ...]
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const KEYS = ['Seven', 'Plus', 'Eight', 'Equals'];
let looks = [];
let pressed = 0;

const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    if (req.method !== 'POST') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end('{"data":[{"id":"fake"}]}'); }
    const stream = /"stream"\s*:\s*true/.test(body);
    const isLook = /\[\d+\] \w+ \\?"/.test(body);
    let text = 'ok';
    if (isLook) {
      const image = /image_url|inline_data|data:image|"\/9j\//.test(body);
      const key = KEYS[pressed];
      const id = key && body.match(new RegExp(`\\[(\\d+)\\] button \\\\?"${key}\\\\?"`))?.[1];
      if (process.env.DEBUG && !process.env.TIMING && key) console.log('match', key, '→', (body.match(new RegExp(`\\[\\d+\\] button \\\\?"${key}\\\\?"[^\\\\\\n]*`, 'g')) || []).join(' || '), '| display', display());
      looks.push({ bytes: body.length, image, windowOnly: body.includes('READING THE WINDOW ITSELF'), key: key ?? 'done', found: !!id });
      if (!key) text = JSON.stringify({ summary: 'Finished: the made-up sum is on the display.', steps: [], done: true });
      else if (!id) text = JSON.stringify({ summary: `I can't find ${key} in the list; I need to see the screen.`, steps: [] });
      else { pressed++; text = JSON.stringify({ summary: `Pressing ${key}.`, steps: [{ action: 'click', target: Number(id) }] }); }
    }
    body = '';
    if (!stream) { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ choices: [{ message: { role: 'assistant', content: text }, finish_reason: 'stop' }] })); }
    res.writeHead(200, { 'content-type': 'text/event-stream' });
    res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\n`);
    res.end('data: [DONE]\n\n');
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const aiPort = server.address().port;

function connect(ws) {
  return new Promise((resolve, reject) => {
    const sock = new WebSocket(ws); let n = 0; const waiting = new Map();
    sock.onmessage = (e) => { const m = JSON.parse(e.data); if (waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } };
    sock.onerror = reject;
    sock.onopen = () => resolve((expression) => new Promise((ok, bad) => {
      const id = ++n; const t = setTimeout(() => { waiting.delete(id); bad(Error('no answer')); }, 180000);
      waiting.set(id, (m) => { clearTimeout(t); m.error || m.result?.exceptionDetails ? bad(Error(JSON.stringify(m.error || m.result.exceptionDetails).slice(0, 300))) : ok(m.result.result.value); });
      sock.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } }));
    }));
  });
}
const ps = (cmd) => execSync(`powershell -NoProfile -Command "${cmd.replace(/"/g, '\\"')}"`, { encoding: 'utf8' }).trim();
const calcRunning = () => ps('(Get-Process CalculatorApp -ErrorAction SilentlyContinue | Measure-Object).Count') !== '0';
const display = () => ps(`Add-Type -AssemblyName UIAutomationClient; $r=[Windows.Automation.AutomationElement]::RootElement; $c=New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::AutomationIdProperty,'CalculatorResults'); $e=$r.FindFirst([Windows.Automation.TreeScope]::Descendants,$c); if($e){$e.Current.Name}`);

if (calcRunning()) { console.log('Calculator is already open (maybe yours): not touching it. Close it and run again.'); process.exit(2); }
let failed = 0;
const rows = [];
for (const arg of process.argv.slice(2)) {
  const [label, exe] = arg.split(/=(.*)/s);
  looks = []; pressed = 0;
  const name = 'applook';
  const wipe = () => { for (const r of [process.env.APPDATA, process.env.LOCALAPPDATA]) for (const d of [`Izuki-${name}`, `com.novaizuki.izuki.${name}`]) fs.rmSync(path.join(r, d), { recursive: true, force: true }); };
  wipe();
  const port = 9300 + Math.floor(Math.random() * 600);
  const app = spawn(exe, [], { env: { ...process.env, IZUKI_INSTANCE: name, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}` }, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  // Only Izuki's own step lines are kept (never window titles or screen words).
  const steps = [];
  for (const s of [app.stdout, app.stderr]) s.on('data', (d) => { for (const l of String(d).split('\n')) if (/^\[(hands|agent|brain|vision|timing)\]/.test(l)) steps.push(l.trim().slice(0, 160)); });
  try {
    let p;
    for (let i = 0; i < 120 && !p; i++) { p = (await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).catch(() => [])).find((x) => /tauri\.localhost\/(index\.html)?$/.test(x.url)); if (!p) await pause(500); }
    let panel = await connect(p.webSocketDebuggerUrl);
    await pause(3000);
    await panel(`(async () => {
      const I = window.__TAURI_INTERNALS__; const s = await I.invoke('get_settings');
      const fake = { id: 'custom', label: 'Fake test AI', base_url: 'http://127.0.0.1:${aiPort}/v1', model: 'fake', api_key: 'test', enabled: true };
      s.providers = [...s.providers.filter((x) => x.id !== 'custom'), fake];
      s.active_provider = 'custom'; s.fallback_provider = null; s.brain_mode = 'one'; s.speak_responses = false; s.voice_engine = 'system';
      await I.invoke('save_settings', { settings: s }); return true;
    })()`);
    execSync('cmd /c start "" calculator:');
    for (let i = 0; i < 40 && !display(); i++) await pause(500);
    await pause(1500);
    const before = display();
    const t = Date.now();
    const plan = await panel(`window.__TAURI_INTERNALS__.invoke('submit_voice_command', { prompt: 'In the Calculator window, click the buttons seven, plus, eight and then equals.' })`).catch((e) => ({ summary: `error: ${e.message}` }));
    const ms = Date.now() - t;
    const after = display();
    const ok = /15/.test(after) && pressed === KEYS.length;
    if (!ok) failed++;
    const pics = looks.filter((l) => l.image).length;
    rows.push({ label, looks: looks.length, pics, windowOnly: looks.filter((l) => l.windowOnly).length, bytes: looks.reduce((a, l) => a + l.bytes, 0), ms, ok, before, after });
    if (process.env.DEBUG) console.log(steps.join('\n'));
    console.log(label, JSON.stringify(looks), '|', String(plan?.summary ?? '').slice(0, 80));
    await panel(`window.__TAURI_INTERNALS__.invoke('quit_app', {})`).catch(() => {});
  } catch (e) {
    failed++;
    console.log(`FAIL ${label}: ${e.message}`);
  } finally {
    try { ps('Stop-Process -Name CalculatorApp -ErrorAction SilentlyContinue'); } catch {}
    await pause(1500);
    try { process.kill(app.pid); } catch {}
    await pause(1000);
    wipe();
  }
}
server.close();
console.log('build      | AI looks | with screenshot | window only | bytes sent to AI | task ms | 7+8=15 on display');
for (const r of rows) console.log(`${r.label.padEnd(10)} | ${String(r.looks).padStart(8)} | ${String(r.pics).padStart(15)} | ${String(r.windowOnly).padStart(11)} | ${String(r.bytes).padStart(16)} | ${String(r.ms).padStart(7)} | ${r.ok} (${r.before} → ${r.after})`);
process.exit(failed ? 1 : 0);
