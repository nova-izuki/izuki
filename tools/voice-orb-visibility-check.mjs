// Offline actual Air guided test fixture. Only synthetic records; no real browser history.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import cleanup from './browser-cleanup.cjs';

const root = path.resolve(import.meta.dirname, '..');
const chrome = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const shots = process.env.IZUKI_SHOTS || '';
let browser, ws, profile, cacheDir, server;

let seq = 0;
const pending = new Map();
const errors = [];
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
const waitFor = async (expression, ms = 30000) => {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    try { if (await evaluate(`Boolean(${expression})`)) return; } catch { /* still rendering */ }
    await pause(150);
  }
  throw Error(`Timed out: ${expression}\n${await evaluate('document.body.innerText')}`);
};
const shot = async (name) => {
  if (!shots) return;
  fs.mkdirSync(shots, { recursive: true });
  fs.writeFileSync(path.join(shots, name), Buffer.from((await call('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).data, 'base64'));
};

// The button and the note beside it inside the Recall row.
(async () => {
  try {
    const { createServer } = await import('vite');
    fs.mkdirSync(path.join(root, '.work'), { recursive: true });
    cacheDir = fs.mkdtempSync(path.join(root, '.work', 'vite-voice-orb-'));
    server = await createServer({
      configFile: path.join(root, 'vite.config.ts'),
      // Test-only export of the real private guide; no production entrypoint change.
      cacheDir,
      optimizeDeps: { force: true, entries: [path.join(root, 'tools/fixtures/voice-orb-visibility.html').split(path.sep).join('/')] },
      server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false },
    });
    await server.listen();
    const origin = server.resolvedUrls.local[0].replace(/\/$/, '');
    profile = fs.mkdtempSync(path.join(root, '.work', 'voice-orb-browser-'));
    browser = spawn(chrome, ['--headless=new', '--disable-gpu', '--disable-extensions', '--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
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
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    };
    await call('Runtime.enable');
    await call('Page.enable');
    await call('Emulation.setDeviceMetricsOverride', { width: 1100, height: 760, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url: origin + '/tools/fixtures/voice-orb-visibility.html' }, 90000);
    await waitFor('window.fixtureReady && counts.paint>1');
    const interval=async(ms=650)=>{const a=await evaluate('({...counts})');await pause(ms);const b=await evaluate('({...counts})');return {raf:b.raf-a.raf,paint:b.paint-a.paint};};
    const visible=await interval();assert(visible.paint>12,'Visible orb must paint normally');
    await evaluate('setHiddenFake(true)');await pause(150);const hidden=await interval();console.log('normal/hidden',visible,hidden);assert.deepEqual(hidden,{raf:0,paint:0},'Hidden document must not schedule or paint the visual');
    await evaluate('fakeLevel(1)');const hiddenEvent=await interval(200);assert.deepEqual(hiddenEvent,{raf:0,paint:0},'Voice event must not wake invisible visual');
    await evaluate('setHiddenFake(false)');await waitFor('counts.paint>2');await pause(100);const resumed=await interval();assert(resumed.paint>12&&resumed.paint<visible.paint*1.6,'One loop resumes');
    await evaluate('moveOffscreen(true)');await pause(200);const offscreen=await interval();assert.deepEqual(offscreen,{raf:0,paint:0},'Offscreen visual should rest');
    await evaluate('moveOffscreen(false)');await pause(200);const onScreen=await interval();assert(onScreen.paint>12&&onScreen.paint<visible.paint*1.6);
    await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await pause(200);const reduced=await interval();console.log('resumed/offscreen/reduced',resumed,offscreen,reduced);assert(reduced.paint>0&&reduced.paint<=8&&reduced.raf<=9&&reduced.paint<visible.paint/2,'Live reduced motion must lower paint and scheduling cadence');
    const before=await evaluate('halo()');for(let i=0;i<5;i++){await evaluate('fakeLevel(1)');await pause(100)}const after=await evaluate('halo()');assert.notEqual(after,before,'Real event-driven visible meter still responds under reduced motion');assert(Number(after.match(/[0-9.]+/)[0])>1.1);
    await pause(1100);const quiet=await evaluate('halo()');for(let i=0;i<4;i++){await evaluate('fakeLocal(1)');await pause(100)}const localAfter=await evaluate('halo()');assert(Number(localAfter.match(/[0-9.]+/)[0])>Number(quiet.match(/[0-9.]+/)[0])+0.1,'Passive local readings still update the meter independently of voice events');
    await evaluate('setHiddenFake(true)');await pause(150);assert.deepEqual(await interval(300),{raf:0,paint:0},'Reduced-mode timer also cancels hidden');await evaluate('setHiddenFake(false)');await pause(150);assert((await interval(350)).paint>0);
    await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});await pause(150);const normalAgain=await interval();assert(normalAgain.paint>12&&normalAgain.paint<visible.paint*1.6);
    await evaluate('setHiddenFake(true);setHiddenFake(false);setHiddenFake(true);setHiddenFake(false)');await pause(150);const rapid=await interval();assert(rapid.paint>12&&rapid.paint<visible.paint*1.6,'Rapid wake cannot create duplicate loops');
    await evaluate('unmountOrb()');await pause(150);await evaluate('setHiddenFake(true);setHiddenFake(false);fakeLevel(1)');await pause(150);assert.deepEqual(await interval(250),{raf:0,paint:0},'Unmount cancels visual listeners');
    assert.deepEqual(errors,[]);console.log('Voice orb visual scheduling verified', {visible,hidden,hiddenEvent,resumed,offscreen,onScreen,reduced,normalAgain,rapid});
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    try { ws?.close(); } catch { /* closed */ }
    await cleanup.closeTestBrowser(browser, profile);
    await pause(600);
    for (const dir of [profile, cacheDir]) {
      if (!dir || path.dirname(dir) !== path.join(root, ".work")) continue;
      try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 12, retryDelay: 250 }); } catch { /* temp */ }
    }
    if (server) { try { await server.close(); } catch { /* closed */ } }
  }
})();
