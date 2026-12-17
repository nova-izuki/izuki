// Native check of the Izuki browser's bookmarks on a hidden Izuki TEST COPY
// (IZUKI_INSTANCE, own data folder, wiped before and after). The pages are a
// made-up site on 127.0.0.1; no AI, no outside site. "Bring my bookmarks"
// reads a made-up Chrome/Edge folder (IZUKI_TEST_BROWSER_DATA): a test copy
// never reads this PC's real browsers.
// usage: npm run build; cd src-tauri; cargo build --features tauri/custom-protocol; node tools/browser-bookmarks-live-check.mjs <izuki.exe>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const [exe] = process.argv.slice(2);
const name = 'marksqa';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const site = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/html' });
  res.end(`<!doctype html><title>Made-up page</title><h1>Made-up ${req.url === '/course' ? 'course' : 'other'} page</h1>`);
});
await new Promise((r) => site.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${site.address().port}`;
const COURSE = `${base}/course`;

const wipe = () => { for (const r of [process.env.APPDATA, process.env.LOCALAPPDATA]) for (const d of [`Izuki-${name}`, `com.novaizuki.izuki.${name}`]) fs.rmSync(path.join(r, d), { recursive: true, force: true }); };
wipe();
// Made-up browsers, laid out like %LOCALAPPDATA%: the course again (already a
// bookmark by then), a new page in a folder, and a javascript: one.
const browsers = fs.mkdtempSync(path.join(os.tmpdir(), 'izuki-marksqa-'));
const profile = (dir, children) => { fs.mkdirSync(path.join(browsers, dir), { recursive: true }); fs.writeFileSync(path.join(browsers, dir, 'Bookmarks'), JSON.stringify({ roots: { bookmark_bar: { children }, other: { children: [] } } })); };
const PAGES = () => [{ type: 'url', name: 'Made-up course', url: COURSE }, { type: 'folder', name: 'School', children: [{ type: 'url', name: 'Made-up other', url: `${base}/other` }] }, { type: 'url', name: 'Run me', url: 'javascript:alert(1)' }];
profile('Google/Chrome/User Data/Default', PAGES());
profile('Microsoft/Edge/User Data/Default', PAGES());
const port = 9300 + Math.floor(Math.random() * 600);
const app = spawn(exe, [], { env: { ...process.env, IZUKI_INSTANCE: name, IZUKI_TEST_BROWSER_DATA: browsers, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}` }, stdio: 'ignore', windowsHide: true });
console.log(`test copy pid ${app.pid}`);

function connect(ws) {
  return new Promise((resolve, reject) => {
    const sock = new WebSocket(ws); let n = 0; const waiting = new Map();
    sock.onmessage = (e) => { const m = JSON.parse(e.data); if (waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } };
    sock.onerror = reject;
    sock.onopen = () => resolve((expression) => new Promise((ok, bad) => {
      const id = ++n; const t = setTimeout(() => { waiting.delete(id); bad(Error('no answer')); }, 30000);
      waiting.set(id, (m) => { clearTimeout(t); m.error || m.result?.exceptionDetails ? bad(Error(JSON.stringify(m.error || m.result.exceptionDetails).slice(0, 300))) : ok(m.result.result.value); });
      sock.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } }));
    }));
  });
}
const pages = () => fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).catch(() => []);
const page = async (re) => { for (let i = 0; i < 120; i++) { const p = (await pages()).find((x) => re.test(x.url)); if (p) return connect(p.webSocketDebuggerUrl); await pause(500); } throw Error(`no page ${re}`); };
let failed = 0;
const check = (ok, what, detail = '') => { if (!ok) failed++; console.log(ok ? 'PASS' : 'FAIL', what, detail); };

try {
  const panel = await page(/tauri\.localhost\/(index\.html)?$/);
  await pause(3000);
  const invoke = (cmd, args) => panel(`window.__TAURI_INTERNALS__.invoke(${JSON.stringify(cmd)}, ${JSON.stringify(args)})`);

  const added = await invoke('browser_bookmarks', { action: 'toggle', url: COURSE, title: 'Made-up Course' });
  check(added.saved === true && added.list.length === 1, 'the star command saves a bookmark', JSON.stringify(added.list.map((m) => m.title)));
  const bad = await invoke('browser_bookmarks', { action: 'toggle', url: 'javascript:alert(1)', title: 'x' }).then(() => 'saved', (e) => String(e));
  check(/Only web pages/.test(bad), 'a javascript: bookmark is refused', bad);

  await invoke('browser_bar', { action: 'go', url: `${base}/other` }); // makes the window, hidden
  const bar = await page(/browserbar\.html/);
  const strip = () => bar(`[...document.querySelectorAll('#marks button:not(#import)')].map((b) => b.textContent)`);
  const starOn = () => bar(`document.getElementById('star').getAttribute('aria-pressed')`);
  const addr = () => bar(`document.getElementById('address').value`);
  const waitFor = async (fn, want, ms = 15000) => { const until = Date.now() + ms; let v; while (Date.now() < until) { v = await fn(); if (want(v)) return v; await pause(200); } return v; };

  check((await waitFor(strip, (s) => s.includes('Made-up Course'))).includes('Made-up Course'), 'the strip shows the saved bookmark');
  check((await waitFor(starOn, (s) => s === 'false')) === 'false', 'the star is off on a page that is not bookmarked');

  // The chat opens a bookmark by its name ([BROWSE: name]), as the chat runs it.
  const read = await invoke('test_browser_step', { tag: '[BROWSE: made-up course]' });
  check(/Made-up course page/i.test(read), 'chat [BROWSE: made-up course] opens the bookmark', read.slice(0, 80).replace(/\s+/g, ' '));
  check((await waitFor(addr, (a) => a === COURSE)) === COURSE, 'the address bar follows', await addr());
  check((await waitFor(starOn, (s) => s === 'true')) === 'true', 'the star is on for a bookmarked page');

  // The star takes it off again, then puts it back (named by the page's own title).
  await bar(`document.getElementById('star').click()`);
  check((await waitFor(strip, (s) => s.length === 0)).length === 0, 'the star removes it from the strip');
  check((await starOn()) === 'false', 'and the star turns off');
  await bar(`document.getElementById('star').click()`);
  check((await waitFor(strip, (s) => s.length === 1)).join() === 'Made-up page', 'the star saves the open page, named by its own title', (await strip()).join());

  // Typing a bookmark's name in the address box opens it.
  await invoke('browser_bar', { action: 'go', url: `${base}/other` });
  await waitFor(addr, (a) => a.endsWith('/other'));
  await bar(`(() => { const a = document.getElementById('address'); a.value = 'made-up page'; document.getElementById('go').requestSubmit(); })()`);
  check((await waitFor(addr, (a) => a === COURSE)) === COURSE, 'typing a bookmark name in the address box opens it', await addr());

  const kept = await invoke('browser_bookmarks', { action: 'list' });
  check(kept.list.length === 1 && kept.list[0].url === COURSE, 'bookmarks are kept in the copy\'s own folder', String(fs.existsSync(path.join(process.env.APPDATA, `Izuki-${name}`, 'bookmarks.json'))));
  // The bar's own "Bring my bookmarks" button, pressed for real.
  await bar(`document.getElementById('import').click()`);
  check((await waitFor(strip, (s) => s.length === 2)).join() === 'Made-up page,Made-up other', 'pressing Bring my bookmarks adds only the new page to the strip', (await strip()).join());
  const imported = await invoke('browser_bookmarks', { action: 'list' });
  check(!imported.list.some((m) => m.url.startsWith('javascript:')) && imported.list.length === 2, 'an imported javascript: bookmark is left out', JSON.stringify(imported.list.map((m) => m.url)));
  const again = await invoke('browser_bookmarks', { action: 'import' });
  check(again.added === 0 && again.profiles === 2 && again.list.length === 2, 'both made-up profiles are read, and importing again adds nothing', `added ${again.added}, profiles ${again.profiles}`);
  await invoke('browser_bar', { action: 'hide' });
  await invoke('quit_app', {}).catch(() => {});
} catch (e) {
  failed++;
  console.log('FAIL harness', e.message);
} finally {
  await pause(1500);
  try { process.kill(app.pid); } catch {}
  site.close();
  fs.rmSync(browsers, { recursive: true, force: true });
  await pause(1000);
  wipe();
  console.log(failed ? `${failed} FAILED` : 'all passed');
  process.exit(failed ? 1 : 0);
}
