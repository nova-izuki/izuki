// Live Show me once check (watch.rs): only the picked window becomes steps,
// on the real desktop, with real clicks.
//
//   node tools/skills-check/live-recorder.mjs <izuki.exe built with tauri/custom-protocol>
//
// Everything is made up and thrown away afterwards:
// - a TEST COPY of Izuki (IZUKI_INSTANCE=recordercheck): its own data, never the installed app;
// - "Test Calc", the picked window (WinForms, its own hidden PowerShell): digits,
//   a named box, a multi-line box, a card box, a password box, a dialog it owns
//   and a menu;
// - "Test Chat", a made-up assistant window beside it, typed into during the demo;
// - a borderless pop-up from a third process, clicked during the demo.
// It moves the real pointer, so run it on a PC nobody is using. It never uses
// the keyboard: text is posted to the made-up boxes themselves.
// Every click first checks the window under the pointer is one of these;
// otherwise it stops rather than click someone's app.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const exe = process.argv[2];
assert(exe && fs.existsSync(exe), 'usage: node tools/skills-check/live-recorder.mjs <izuki.exe>');
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const rm = (d) => fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
const name = 'recordercheck';
const dataDirs = [path.join(process.env.APPDATA, `Izuki-${name}`), path.join(process.env.APPDATA, `com.novaizuki.izuki.${name}`), path.join(process.env.LOCALAPPDATA, `com.novaizuki.izuki.${name}`)];
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'izuki-recorder-'));
const at = (f) => path.join(work, f);

// Win32 for the scripts: per-monitor-aware coordinates, the window under a point, its process.
const win32 = `Add-Type -Name W -Namespace U -MemberDefinition @'
[DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
[DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
[DllImport("user32.dll")] public static extern bool GetCursorPos(out System.Drawing.Point p);
[DllImport("user32.dll")] public static extern void mouse_event(uint f, int x, int y, uint d, System.UIntPtr e);
[DllImport("user32.dll")] public static extern System.IntPtr WindowFromPoint(System.Drawing.Point p);
[DllImport("user32.dll")] public static extern System.IntPtr GetAncestor(System.IntPtr h, uint f);
[DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(System.IntPtr h, out uint p);
[DllImport("user32.dll")] public static extern System.IntPtr GetForegroundWindow();
[DllImport("user32.dll")] public static extern bool PostMessage(System.IntPtr h, uint m, System.IntPtr w, System.IntPtr l);
'@ -ReferencedAssemblies System.Drawing
[void][U.W]::SetProcessDPIAware()`;
const form = (body) => `param([string]$out)
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
${win32}
function Spot($c, $file) {
  $o = @{}; foreach ($k in $c.Keys) { $p = $c[$k].PointToScreen((New-Object Drawing.Point ([int]($c[$k].Width / 2)), ([int]($c[$k].Height / 2)))); $o[$k] = @($p.X, $p.Y) }
  ($o | ConvertTo-Json -Compress) | Set-Content -Encoding utf8 (Join-Path $out $file)
}
${body}
# Above the owner's own windows once the picker has listed it (the picker leaves out always-on-top windows).
$up = New-Object Windows.Forms.Timer -Property @{ Interval = 200 }; $up.Add_Tick({ if (-not $f.TopMost -and (Test-Path (Join-Path $out 'ontop'))) { $f.TopMost = $true } }); $up.Start()
$f.Show(); $f.Hide(); [Windows.Forms.Application]::Run($f)`;
// (The first Show takes the hidden start windowsHide gives the process; Run then shows it.)
const calc = form(`$f = New-Object Windows.Forms.Form -Property @{ Text = 'Test Calc'; Width = 600; Height = 320; StartPosition = 'Manual'; Left = 1660; Top = 60 }
$disp = New-Object Windows.Forms.Label -Property @{ Left = 10; Top = 10; Width = 200; Text = '0'; AccessibleName = 'Display' }
$c = [ordered]@{}
$x = 10; foreach ($t in @('4', '2', '+', '=', 'Add one', 'Open dialog', 'Menu')) { $w = if ($t.Length -gt 1) { 95 } else { 50 }; $b = New-Object Windows.Forms.Button -Property @{ Left = $x; Top = 50; Width = $w; Height = 34; Text = $t }; $c[$t] = $b; $x += $w + 8 }
$c['Item'] = New-Object Windows.Forms.TextBox -Property @{ Left = 10; Top = 100; Width = 150; AccessibleName = 'Item' }
$c['Card number'] = New-Object Windows.Forms.TextBox -Property @{ Left = 170; Top = 100; Width = 150; AccessibleName = 'Card number' }
$c['Password'] = New-Object Windows.Forms.TextBox -Property @{ Left = 330; Top = 100; Width = 150; AccessibleName = 'Password'; UseSystemPasswordChar = $true }
$c['Notes'] = New-Object Windows.Forms.TextBox -Property @{ Left = 10; Top = 140; Width = 300; Height = 70; Multiline = $true; AccessibleName = 'Notes' }
$script:acc = 0; $script:cur = ''; $script:got = @()
# Every press the app itself received, in order: the ground truth the steps must equal.
$script:down = @()
foreach ($k in @($c.Keys)) { if ($c[$k] -is [Windows.Forms.Button]) { $c[$k].Add_Click({ $script:got += $this.Text }); $c[$k].Add_MouseDown({ $script:down += $this.Text }) } }
foreach ($d in @('4', '2')) { $c[$d].Add_Click({ $script:cur += $this.Text; $disp.Text = $script:cur }) }
$c['+'].Add_Click({ $script:acc = [int]$script:cur; $script:cur = '' })
$c['='].Add_Click({ $disp.Text = [string]($script:acc + [int]$script:cur); $script:cur = $disp.Text })
$c['Add one'].Add_Click({ $disp.Text = [string]([int]$disp.Text + 1) })
$c['Open dialog'].Add_Click({
  $d = New-Object Windows.Forms.Form -Property @{ Text = 'Confirm'; Width = 260; Height = 150; StartPosition = 'Manual'; Left = 1760; Top = 240; TopMost = $true }
  $ok = New-Object Windows.Forms.Button -Property @{ Text = 'OK'; Left = 80; Top = 30; Width = 80; Height = 34 }
  $ok.Add_Click({ $script:got += 'OK'; $f.Tag = 'confirmed'; $d.Close() }); $d.Controls.Add($ok)
  $d.Add_Shown({ Spot ([ordered]@{ OK = $ok }) 'dialog.json' }); [void]$d.ShowDialog($f)
})
$m = New-Object Windows.Forms.ContextMenuStrip; $mark = $m.Items.Add('Mark done'); $mark.Add_Click({ $script:got += 'Mark done'; $disp.Tag = 'marked' })
$c['Menu'].Add_Click({ $m.Show($c['Menu'], (New-Object Drawing.Point 0, $c['Menu'].Height)); $r = $mark.Bounds; $p = $m.PointToScreen((New-Object Drawing.Point ([int]($r.X + $r.Width / 2)), ([int]($r.Y + $r.Height / 2)))); (@{ 'Mark done' = @($p.X, $p.Y) } | ConvertTo-Json -Compress) | Set-Content -Encoding utf8 (Join-Path $out 'menu.json') })
$f.Controls.Add($disp); foreach ($k in $c.Keys) { $f.Controls.Add($c[$k]) }
$f.Add_Shown({ Spot $c 'calc.json' })
# The demo's result, for the check: read beside the demo, never by Izuki.
$t = New-Object Windows.Forms.Timer -Property @{ Interval = 300 }; $t.Add_Tick({ ($disp.Text + '|' + $f.Tag + '|' + $disp.Tag + '|' + ($script:got -join ',') + '|' + ($script:down -join ',')) | Set-Content -Encoding utf8 (Join-Path $out 'state.txt') }); $t.Start()`);
const chat = form(`$f = New-Object Windows.Forms.Form -Property @{ Text = 'Test Chat'; Width = 420; Height = 320; StartPosition = 'Manual'; Left = 1660; Top = 420 }
$msg = New-Object Windows.Forms.TextBox -Property @{ Left = 10; Top = 10; Width = 380; Height = 180; Multiline = $true; AccessibleName = 'Message Test Chat' }
$send = New-Object Windows.Forms.Button -Property @{ Left = 10; Top = 200; Width = 100; Height = 34; Text = 'Send' }
$f.Controls.AddRange(@($msg, $send)); $f.Add_Shown({ Spot ([ordered]@{ Message = $msg; Send = $send }) 'chat.json' })`);
const toast = form(`$f = New-Object Windows.Forms.Form -Property @{ Text = 'Test toast'; Width = 260; Height = 90; StartPosition = 'Manual'; Left = 2120; Top = 420; FormBorderStyle = 'None'; TopMost = $true; ShowInTaskbar = $false }
$v = New-Object Windows.Forms.Button -Property @{ Left = 20; Top = 25; Width = 100; Height = 34; Text = 'View' }
$f.Controls.Add($v); $f.Add_Shown({ Spot ([ordered]@{ View = $v }) 'toast.json' })`);
const apps = Object.entries({ calc, chat, toast }).map(([k, body]) => {
  fs.writeFileSync(at(`${k}.ps1`), body);
  return spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', at(`${k}.ps1`), work], { stdio: 'ignore', windowsHide: true });
});
const ours = new Set(apps.map((a) => a.pid));
const owner = { 'calc.json': apps[0].pid, 'dialog.json': apps[0].pid, 'menu.json': apps[0].pid, 'chat.json': apps[1].pid, 'toast.json': apps[2].pid };

// One PowerShell for every click and key, fed line by line: a fresh one per click is ~0.5 s.
fs.writeFileSync(at('hands.ps1'), `Add-Type -AssemblyName System.Windows.Forms, System.Drawing
${win32}
$home0 = New-Object Drawing.Point; [void][U.W]::GetCursorPos([ref]$home0); "home $($home0.X) $($home0.Y)"
while ($null -ne ($line = [Console]::In.ReadLine())) {
  $a = $line -split ' ', 4
  if ($a[0] -eq 'click') {
    $p = New-Object Drawing.Point ([int]$a[1]), ([int]$a[2]); $pid0 = 0
    [void][U.W]::GetWindowThreadProcessId([U.W]::GetAncestor([U.W]::WindowFromPoint($p), 2), [ref]$pid0)
    if (-not ($a[3] -split ',' -contains [string]$pid0)) { "refused $pid0"; continue }
    # The position rides in each event (absolute), so nothing moving the pointer in between can shift the press or the release.
    $sw = [Windows.Forms.Screen]::PrimaryScreen.Bounds; $nx = [int]($p.X * 65535 / ($sw.Width - 1)); $ny = [int]($p.Y * 65535 / ($sw.Height - 1))
    [void][U.W]::SetCursorPos($p.X, $p.Y); Start-Sleep -Milliseconds 60
    [U.W]::mouse_event(0x8003, $nx, $ny, 0, [UIntPtr]::Zero); Start-Sleep -Milliseconds 110; [U.W]::mouse_event(0x8005, $nx, $ny, 0, [UIntPtr]::Zero)
    $now = New-Object Drawing.Point; [void][U.W]::GetCursorPos([ref]$now)
    if ([Math]::Abs($now.X - $p.X) -gt 2 -or [Math]::Abs($now.Y - $p.Y) -gt 2) { "ok drifted to $($now.X),$($now.Y)" } else { "ok" }
  } elseif ($a[0] -eq 'type') {
    # No keyboard: the characters are posted to the box itself, and only if it
    # is this check's. Whatever is in front (someone back at the PC) gets nothing.
    $b = $line -split ' ', 5; $p = New-Object Drawing.Point ([int]$b[1]), ([int]$b[2]); $h = [U.W]::WindowFromPoint($p); $q = 0
    [void][U.W]::GetWindowThreadProcessId($h, [ref]$q)
    if ([string]$q -ne $b[3]) { "refused $q" } else { foreach ($ch in $b[4].ToCharArray()) { [void][U.W]::PostMessage($h, 0x102, [IntPtr][int]$ch, [IntPtr]::Zero) }; "ok" }
  }
  elseif ($a[0] -eq 'front') { $q = 0; [void][U.W]::GetWindowThreadProcessId([U.W]::GetForegroundWindow(), [ref]$q); "front $q" }
  elseif ($a[0] -eq 'raise') { "raised " + (New-Object -ComObject WScript.Shell).AppActivate([int]$a[1]) }
  elseif ($a[0] -eq 'home') { [void][U.W]::SetCursorPos($home0.X, $home0.Y); "ok" }
}`);
const hands = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', at('hands.ps1')], { stdio: ['pipe', 'pipe', 'inherit'], windowsHide: true });
const said = [];
let heard = '';
hands.stdout.on('data', (d) => { heard += d; let i; while ((i = heard.indexOf('\n')) >= 0) { said.push(heard.slice(0, i).trim()); heard = heard.slice(i + 1); } });
const tell = async (line) => {
  const n = said.length; hands.stdin.write(line + '\n');
  for (let i = 0; i < 100 && said.length <= n; i++) await pause(50);
  return said[n];
};
const spot = (file) => JSON.parse(fs.readFileSync(at(file), 'utf8').replace(/^﻿/, ''));
const typeInto = async (file, what, text) => {
  const [x, y] = spot(file)[what];
  const r = await tell(`type ${x} ${y} ${owner[file]} ${text}`);
  assert.equal(r, 'ok', `typing into “${what}”: the box there isn't this check's (${r})`);
  await pause(200);
};
const click = async (file, what) => {
  const [x, y] = spot(file)[what];
  let r = await tell(`click ${x} ${y} ${[...ours].join(',')}`);
  // Behind another window: bring it forward, as a person would, and try once more.
  // (Only when refused: a click that happened is never sent twice.)
  if (r?.startsWith('refused')) {
    await tell(`raise ${owner[file]}`);
    await pause(400);
    r = await tell(`click ${x} ${y} ${[...ours].join(',')}`);
  }
  if (r?.startsWith('ok drifted')) console.log(`  (“${what}”: something moved the pointer: ${r})`), r = 'ok';
  assert.equal(r, 'ok', `clicking “${what}”: the window under the pointer wasn't one of this check's (${r})`);
  await pause(350);
};

const port = 9300 + Math.floor(Math.random() * 600);
dataDirs.forEach(rm);
const app = spawn(exe, [], { env: { ...process.env, IZUKI_INSTANCE: name, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}` }, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
const log = at('copy.log');
const sink = fs.createWriteStream(log); app.stdout.pipe(sink); app.stderr.pipe(sink);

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
  for (let i = 0; i < 40 && !['calc.json', 'chat.json', 'toast.json'].every((f) => fs.existsSync(at(f))); i++) await pause(250);
  await pause(1500);
  const invoke = (cmd, args) => evaluate(`window.__TAURI_INTERNALS__.invoke(${JSON.stringify(cmd)}, ${JSON.stringify(args)})`);
  // Every status line the copy sends, as the panel hears it.
  await evaluate(`(() => { window.__said = []; const I = window.__TAURI_INTERNALS__; return I.invoke('plugin:event|listen', { event: 'izuki://status', target: { kind: 'Any' }, handler: I.transformCallback((e) => window.__said.push(e.payload)) }).then(() => true); })()`);

  const list = await invoke('watch_windows', {});
  const calcWin = list.find((w) => w.title === 'Test Calc');
  assert(calcWin, `the picker lists the made-up calculator (${list.map((w) => w.title).join(', ')})`);
  assert(!list.some((w) => w.title === 'Test toast'), 'a pop-up is not an app to pick');
  fs.writeFileSync(at('ontop'), '');
  await pause(600);
  await assert.rejects(invoke('watch_start', { target: 1 }), /closed|Pick/, 'a window that is not there is refused');
  const frontBefore = await tell('front');
  await invoke('watch_start', { target: calcWin.id });
  const frontAfter = await tell('front');
  assert.equal(frontAfter, frontBefore, 'starting to watch takes no focus');

  const t0 = Date.now();
  // The demo: 4 + 2 = 6, then Add one twice (a repeat is two steps).
  for (const k of ['4', '+', '2', '=']) await click('calc.json', k);
  // Meanwhile, a chat beside it: typed into and sent. None of it may be kept.
  await click('chat.json', 'Message');
  await typeInto('chat.json', 'Message', '31337 dummy chat words');
  await click('chat.json', 'Send');
  await click('toast.json', 'View');
  for (const k of ['Add one', 'Add one']) await click('calc.json', k);
  // Boxes in the picked window: a named one-line box is kept; a card number,
  // a password and a multi-line note are left out.
  await click('calc.json', 'Item');
  await typeInto('calc.json', 'Item', 'milk');
  await click('calc.json', 'Card number');
  await typeInto('calc.json', 'Card number', '4111111111111111');
  await click('calc.json', 'Password');
  await typeInto('calc.json', 'Password', 'dummy-pass-1');
  await click('calc.json', 'Notes');
  await typeInto('calc.json', 'Notes', 'a dummy note');
  // A dialog the picked window owns, and its menu.
  await click('calc.json', 'Open dialog');
  for (let i = 0; i < 20 && !fs.existsSync(at('dialog.json')); i++) await pause(150);
  await click('dialog.json', 'OK');
  await click('calc.json', 'Menu');
  for (let i = 0; i < 20 && !fs.existsSync(at('menu.json')); i++) await pause(150);
  await click('menu.json', 'Mark done');
  const demoMs = Date.now() - t0;
  await pause(600);
  const shown = await invoke('watch_stop', {});
  const said = await evaluate('window.__said');
  const state = fs.readFileSync(at('state.txt'), 'utf8').replace(/^﻿/, '').trim();
  console.log('steps:', JSON.stringify(shown, null, 1));
  console.log('status lines:', said.map((s) => s.message));
  console.log('the calculator says:', state);

  // No false step and no missed one: the steps are exactly the presses the app received.
  const got = state.split('|')[3].split(',').filter(Boolean);
  const pressed = shown.steps.slice(1).filter((s) => s.startsWith('click')).map((s) => s.match(/^click the "(.*)" /)[1]);
  assert.deepEqual(pressed, got, 'every kept click is one the app really received, and none it received is missing');
  assert.equal(state.split('|').slice(0, 3).join('|'), '8|confirmed|marked', `every planned click reached the app (something else on screen took one: ${got.join(', ')})`);
  const want = [
    'click the "4" button', 'click the "+" button', 'click the "2" button', 'click the "=" button',
    'click the "Add one" button', 'click the "Add one" button',
    'type "milk" into "Item"',
    'click the "Open dialog" button', 'click the "OK" button',
    'click the "Menu" button', 'click the "Mark done" menu item',
  ];
  assert.deepEqual(shown.steps.slice(1), want, 'exactly the demo, in order: nothing from the chat, the pop-up or Izuki, no sensitive box, no repeat merged');
  assert.match(shown.steps[0], /^in powershell\.exe$/i);
  assert.equal(shown.app.toLowerCase(), 'powershell.exe');
  assert.equal(shown.ignored, 3, 'the chat box, Send and the pop-up were left out');
  assert(!shown.steps.some((s) => s.startsWith('then the window says')), 'a title that never changed is no check');
  const everything = JSON.stringify([shown, said]);
  for (const secret of ['31337', 'dummy chat', '4111', 'dummy-pass', 'dummy note']) assert(!everything.includes(secret), `“${secret}” is nowhere in the steps or the status lines`);
  assert(!said.some((s) => /milk/.test(s.message)), 'what was typed is never in a status line');
  assert.equal(said.at(-1)?.message, 'Stopped watching.', 'the status is cleared at the end');
  assert.equal(await invoke('task_status', {}).then((s) => JSON.parse(s).message), 'Stopped watching.', 'and nothing older is left to show');
  const again = await invoke('watch_stop', {});
  assert.deepEqual(again, { steps: [], app: '', ignored: 0 }, 'a second stop has nothing left');
  const reads = [...fs.readFileSync(log, 'utf8').matchAll(/\[watch\] press read in (\d+) ms/g)].map((m) => Number(m[1]));
  console.log(`presses read: ${reads.length}, slowest ${Math.max(...reads)} ms, median ${reads.sort((a, b) => a - b)[reads.length >> 1]} ms; demo took ${demoMs} ms`);
  assert(Math.max(...reads) < 1000, 'each press is read in under a second');
  console.log('live recorder check: passed');
} catch (e) {
  failed = true;
  console.error('live recorder check FAILED:', e.message, `\n(test copy log: ${log})`);
} finally {
  await tell('home').catch(() => {});
  if (evaluate) await Promise.race([evaluate(`window.__TAURI_INTERNALS__.invoke('watch_stop')`).catch(() => {}), pause(3000)]);
  if (evaluate) await Promise.race([evaluate(`window.__TAURI_INTERNALS__.invoke('quit_app')`).catch(() => {}), pause(5000)]);
  await pause(3000);
  if (app.exitCode === null) app.kill();
  hands.stdin.end();
  for (const a of [...apps, hands]) if (a.exitCode === null) a.kill();
  await pause(1500);
  dataDirs.forEach(rm);
  if (!failed) rm(work);
  process.exit(failed ? 1 : 0);
}
