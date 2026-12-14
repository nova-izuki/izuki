// Live router check (docs/SKILLS-ENGINE.md, router): a trusted skill runs from
// its steps with no AI, on the real desktop, through the real chat command.
//
//   node tools/skills-check/live-router.mjs <izuki.exe built with tauri/custom-protocol>
//
// Everything is made up and thrown away afterwards:
// - a TEST COPY of Izuki (IZUKI_INSTANCE=routercheck): its own data, never the installed app;
// - three seeded trusted skills in that copy's own, fresh data folder; one names
//   a button the page doesn't have ("Add to the list"), as if the app renamed it;
// - a scripted AI reply for that one pick (chat.rs `scripted`), never the real AI;
// - a small made-up list window (WinForms, its own hidden PowerShell), for a
//   skill whose app is open but behind;
// - a Chrome app window with a throwaway profile (Chrome doesn't sign in by itself;
//   a fresh Edge profile signs in with the Windows account, so it isn't used);
// - tools/skills-check/live-list.html, a local page with a box and two buttons.
// It types into that window, so run it on a PC nobody is using.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const exe = process.argv[2];
assert(exe && fs.existsSync(exe), 'usage: node tools/skills-check/live-router.mjs <izuki.exe>');
const chrome = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  path.join(process.env.LOCALAPPDATA ?? '', 'Google/Chrome/Application/chrome.exe'),
].find((p) => fs.existsSync(p));
assert(chrome, 'needs Google Chrome');
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const ps = (script) => execFileSync('powershell', ['-NoProfile', '-Command', script], { encoding: 'utf8', windowsHide: true }).trim();
const rm = (d) => fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });

const name = 'routercheck';
const dataDirs = [path.join(process.env.APPDATA, `Izuki-${name}`), path.join(process.env.APPDATA, `com.novaizuki.izuki.${name}`), path.join(process.env.LOCALAPPDATA, `com.novaizuki.izuki.${name}`)];
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'izuki-router-'));
const page = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), 'live-list.html')).href;

// Seed before the copy starts: skills are read once, at first use.
dataDirs.forEach(rm);
fs.mkdirSync(dataDirs[0], { recursive: true });
const skill = (id, task, steps) => ({ id, task, app: 'chrome.exe', steps, at: 1000, version: 1, wins: 3, fails: 0, helped: 0, last_fail: 0, fail_note: '', older: [] });
fs.writeFileSync(path.join(dataDirs[0], 'recipes.json'), JSON.stringify([
  skill(2, 'add milk to my test list', ['in chrome.exe', 'type "milk" into "Shopping item"', 'click the "Add to list" button', 'then the window says "List: milk"']),
  skill(1, 'start a new test list', ['in chrome.exe', 'click the "New list" button', 'then the window says "List: new"']),
  skill(4, 'put eggs on my test list', ['in powershell.exe', 'type "eggs" into "Shopping item"', 'click the "Add to list" button', 'then the window says "List: eggs"']),
  skill(3, 'add bread to my test list', ['in chrome.exe', 'type "bread" into "Shopping item"', 'click the "Add to the list" button', 'then the window says "List: bread"']),
]));
const replies = path.join(work, 'replies.json');
fs.writeFileSync(replies, JSON.stringify([{ if: 'named \u201CAdd to the list\u201D', say: 'Add to list' }]));

const browser = spawn(chrome, [`--user-data-dir=${path.join(work, 'chrome')}`, '--no-first-run', '--no-default-browser-check', '--disable-sync', '--force-renderer-accessibility', `--app=${page}`, '--window-size=700,400', '--window-position=80,80'], { stdio: 'ignore' });
const form = `Add-Type -AssemblyName System.Windows.Forms
$f = New-Object Windows.Forms.Form -Property @{ Text = 'Test list'; Width = 420; Height = 160; StartPosition = 'Manual'; Left = 820; Top = 80 }
$t = New-Object Windows.Forms.TextBox -Property @{ Left = 10; Top = 10; Width = 200; AccessibleName = 'Shopping item' }
$b = New-Object Windows.Forms.Button -Property @{ Left = 220; Top = 8; Width = 120; Text = 'Add to list' }
$b.Add_Click({ $f.Text = 'List: ' + $t.Text })
$f.Controls.AddRange(@($t, $b)); $f.Show(); $f.Hide(); [Windows.Forms.Application]::Run($f)`;
// (The first Show takes the hidden start windowsHide gives the process; Run then shows it.)
const listApp = spawn('powershell.exe', ['-NoProfile', '-Command', form], { stdio: 'ignore', windowsHide: true });
const port = 9300 + Math.floor(Math.random() * 600);
const app = spawn(exe, [], { env: { ...process.env, IZUKI_INSTANCE: name, IZUKI_TEST_REPLIES: replies, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}` }, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
const log = path.join(work, 'copy.log');
const sink = fs.createWriteStream(log); app.stdout.pipe(sink); app.stderr.pipe(sink);

function connect(ws) {
  return new Promise((resolve, reject) => {
    const sock = new WebSocket(ws); let n = 0; const waiting = new Map();
    sock.onmessage = (e) => { const m = JSON.parse(e.data); if (waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } };
    sock.onerror = reject;
    sock.onopen = () => resolve((expression) => new Promise((ok, bad) => {
      const id = ++n; const t = setTimeout(() => { waiting.delete(id); bad(Error('no answer')); }, 90000);
      waiting.set(id, (m) => { clearTimeout(t); m.error || m.result?.exceptionDetails ? bad(Error(JSON.stringify(m.error || m.result.exceptionDetails).slice(0, 400))) : ok(m.result.result.value); });
      sock.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } }));
    }));
  });
}

let evaluate = null;
let failed = false;
try {
  for (let i = 0; i < 120 && !evaluate; i++) {
    const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).catch(() => []);
    const panel = pages.find((p) => p.type === 'page' && /^http:\/\/tauri\.localhost\/(index\.html)?$/.test(p.url));
    evaluate = panel ? await connect(panel.webSocketDebuggerUrl).catch(() => null) : null;
    if (!evaluate) await pause(500);
  }
  assert(evaluate, `the test copy's panel never came up (log: ${log})`);
  await pause(2500);
  const invoke = (cmd, args) => evaluate(`window.__TAURI_INTERNALS__.invoke(${JSON.stringify(cmd)}, ${JSON.stringify(args)})`);
  // Any short request gets the chat added once there is one: the router must still match.
  const chat = [{ role: 'user', content: "what's the weather like", images: [] }, { role: 'assistant', content: 'Sunny and 21 degrees.', images: [] }];
  const ask = async (prompt) => {
    // By process: the page's title changes with each run.
    assert.equal(ps(`(New-Object -ComObject WScript.Shell).AppActivate(${browser.pid})`), 'True', 'the test page is in front');
    await pause(500);
    const t = Date.now();
    const plan = await invoke('submit_voice_command', { prompt, recent: chat });
    console.log(`"${prompt}" -> ${plan.model} in ${Date.now() - t} ms\n  ${plan.summary}`);
    return plan;
  };
  const one = await ask('add milk to my test list');
  assert.equal(one.model, 'skill-replay', 'one trusted skill: replayed, no AI');
  assert.match(one.summary, /^Done, with your saved skill .* the window says “List: milk”/);
  const two = await ask('start a new test list, then add milk to my test list');
  assert.equal(two.model, 'skill-replay', 'two parts, two skills: chained, no AI');
  assert.match(two.summary, /List: new.*List: milk/);
  const three = await ask('add bread to my test list');
  assert.equal(three.model, 'skill-replay', 'a renamed button: one AI pick, then the replay goes on');
  assert.match(three.summary, /List: bread.*\u201CAdd to the list\u201D is called \u201CAdd to list\u201D now, so I updated your skill/);
  // Its app open but behind the page in front: it runs in that window from
  // behind, and the window in front stays in front.
  const four = await ask('put eggs on my test list');
  assert.equal(four.model, 'skill-replay', 'an app open behind: replayed there, no AI');
  assert.match(four.summary, /List: eggs/);
  const front = ps(`Add-Type -Name W -Namespace U -MemberDefinition '[DllImport("user32.dll")] public static extern System.IntPtr GetForegroundWindow(); [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(System.IntPtr h, out uint p);'; $p = 0; [void][U.W]::GetWindowThreadProcessId([U.W]::GetForegroundWindow(), [ref]$p); "$p " + (Get-Process -Id $p).ProcessName`);
  assert.notEqual(Number(front.split(' ')[0]), listApp.pid, `the list window stayed behind (in front: ${front})`);
  const skills = await invoke('skills_list', {});
  const wins = Object.fromEntries(skills.map((s) => [s.task, s.wins]));
  assert.deepEqual(wins, { 'add milk to my test list': 5, 'start a new test list': 4, 'add bread to my test list': 4, 'put eggs on my test list': 4 }, 'each checked run is a win');
  const bread = skills.find((s) => s.id === 3);
  assert.deepEqual([bread.version, bread.steps[2], bread.older[0]?.[2]], [2, 'click the "Add to list" button', 'click the "Add to the list" button'], 'the checked fix is the next version; the old one stays for undo');
  console.log('live router check: passed (4 requests, 5 skill runs, 1 AI pick for a renamed button, 1 run from behind)');
} catch (e) {
  failed = true;
  console.error('live router check FAILED:', e.message, `\n(test copy log: ${log})`);
} finally {
  if (evaluate) await Promise.race([evaluate(`window.__TAURI_INTERNALS__.invoke('quit_app')`).catch(() => {}), pause(5000)]);
  await pause(3000);
  if (app.exitCode === null) app.kill();
  if (listApp.exitCode === null) listApp.kill();
  // Only this check's own Chrome: the one using its throwaway profile.
  ps(`Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object { $_.CommandLine -like '*${path.basename(work)}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`);
  await pause(2000);
  dataDirs.forEach(rm);
  if (!failed) rm(work);
  process.exit(failed ? 1 : 0);
}
