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
    cacheDir = fs.mkdtempSync(path.join(root, '.work', 'vite-talk-'));
    server = await createServer({
      configFile: path.join(root, 'vite.config.ts'),
      // Test-only export of the real private guide; no production entrypoint change.
      cacheDir,
      optimizeDeps: { force: true, entries: [path.join(root, 'tools/fixtures/air-arm.html').split(path.sep).join('/')] },
      server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false },
    });
    await server.listen();
    const origin = server.resolvedUrls.local[0].replace(/\/$/, '');
    profile = fs.mkdtempSync(path.join(root, '.work', 'air-tour-browser-'));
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
    await call('Page.navigate', { url: origin + '/tools/fixtures/air-arm.html' }, 90000);
    await waitFor('window.airFixtureReady && document.querySelector("#chip button")');
    const click=(selector)=>evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
    const panel=label=>evaluate(`[...document.querySelectorAll("#chip button")].find(b=>b.textContent.trim()===${JSON.stringify(label)}).click()`);
    const text=(s)=>evaluate(`document.body.innerText.includes(${JSON.stringify(s)})`);
    const test=()=>evaluate('[...document.querySelectorAll("#card button")].find(b=>b.textContent.trim()==="Start the test").click()');
    await click('#card [role=switch]');await waitFor('pendingArms.length===1');await evaluate('rejectArm(0)');await pause(500);
    assert.equal(await evaluate('enabled()'),false,'Rejected Settings arm must never save enabled');
    assert(await text("Couldn't turn Air control on"));
    await test();await waitFor('pendingArms.length===2');assert.equal(await evaluate('localStorage.getItem("izuki.air.tour")'),null);
    await evaluate('rejectArm(1)');await pause(350);assert.equal(await evaluate('localStorage.getItem("izuki.air.tour")'),null);
    await panel('Turn on');await waitFor('pendingArms.length===3');assert(await text('Starting'));
    assert.equal(await evaluate('enabled()'),false);await evaluate('rejectArm(2)');await pause(400);assert(await text("Couldn't turn Air control on"));
    await click('#card [role=switch]');await waitFor('pendingArms.length===4');await panel('Cancel start');await waitFor('stopCount>0');
    await evaluate('resolveArm(3)');await pause(500);assert.equal(await evaluate('enableWrites'),0);assert.equal(await evaluate('enabled()'),false);assert(await evaluate('stopCount>=2'),'Stale successful arm must re-latch stop after cancellation');
    await panel('Turn on');await waitFor('pendingArms.length===5');await evaluate('resolveArm(4)');await waitFor('enabled() && document.querySelector("#chip").innerText.includes("ON")');
    await evaluate('window.failStop=true');await panel('Turn off');await pause(450);assert(await text("Couldn't confirm Air stopped"));assert.equal(await evaluate('enabled()'),true);
    await evaluate('window.failStop=false');await panel('Stop again');await waitFor('!enabled() && document.querySelector("#chip").innerText.includes("OFF")');
    await test();await waitFor('pendingArms.length===6');await evaluate('externalStop()');await waitFor('document.querySelector("#chip").innerText.includes("Stopping")');await evaluate('resolveArm(5)');await waitFor('document.querySelector("#chip").innerText.includes("OFF")');assert.equal(await evaluate('localStorage.getItem("izuki.air.tour")'),null);assert.equal(await evaluate('enableWrites'),1);
    await test();await waitFor('pendingArms.length===7');await evaluate('resolveArm(6)');await waitFor('enabled() && document.querySelector("#chip").innerText.includes("ON")');assert.equal(await evaluate('localStorage.getItem("izuki.air.tour")'),"1",'Only confirmed arm can request test');
    await panel('Turn off');await waitFor('!enabled() && document.querySelector("#chip").innerText.includes("OFF")');
    await click('#privacy [aria-label="Camera (Hand and Eye control)"]');await waitFor('pendingArms.length===8');await evaluate('rejectArm(7)');await pause(500);assert.equal(await evaluate('enabled()'),false,'Rejected Privacy camera arm must never save enabled');
    assert(await text("Couldn't turn Air control on"));
    await click('#privacy [aria-label="Camera (Hand and Eye control)"]');await waitFor('pendingArms.length===9');await evaluate('resolveArm(8)');await waitFor('enabled() && document.querySelector("#chip").innerText.includes("ON")');
    await click('#privacy [aria-label="Camera (Hand and Eye control)"]');await waitFor('!enabled() && document.querySelector("#chip").innerText.includes("OFF")');
    await evaluate('startVoice(true)');await waitFor('pendingArms.length===10');await evaluate('rejectArm(9)');await waitFor('voiceReply!==null');assert(await evaluate('voiceReply.includes("couldn\'t confirm") && !enabled()'));
    await evaluate('startVoice(true)');await waitFor('pendingArms.length===11');await evaluate('window.voiceCurrent=false;resolveArm(10)');await waitFor('voiceReply!==null');assert(await evaluate('voiceReply.includes("couldn\'t confirm") && !enabled()'));
    await evaluate('startVoice(true,true)');await waitFor('pendingArms.length===12');await evaluate('rejectArm(11)');await waitFor('voiceReply!==null');assert(await evaluate('voiceReply.includes("couldn\'t confirm") && !enabled() && !gameEnabled()'));
    await evaluate('window.refuseGame=true;startVoice(true,true)');await waitFor('pendingArms.length===13');await evaluate('resolveArm(12)');await waitFor('voiceReply!==null');assert(await evaluate('voiceReply.includes("couldn\'t confirm") && !enabled() && !gameEnabled()'),'Air on alone must not claim game-on success');
    await evaluate('window.refuseGame=false;startVoice(true,true)');await waitFor('pendingArms.length===14');await evaluate('resolveArm(13)');await waitFor('voiceReply!==null');assert(await evaluate('voiceReply.startsWith("Game controls on") && enabled() && gameEnabled()'));
    await evaluate('startVoice(false,true)');await waitFor('voiceReply!==null');assert(await evaluate('voiceReply.startsWith("Game controls off") && enabled() && !gameEnabled()'),'Game-off must preserve Air control');
    await evaluate('window.failStop=true;startVoice(false)');await waitFor('voiceReply!==null');assert(await evaluate('voiceReply.includes("couldn\'t confirm") && enabled()'));
    await evaluate('window.failStop=false;startVoice(false)');await waitFor('voiceReply!==null');assert(await evaluate('voiceReply.startsWith("Air control is off") && !enabled()'));
    await evaluate('window.holdGameRead=true;startVoice(true,true)');await waitFor('pendingArms.length===15');await evaluate('resolveArm(14)');await waitFor('pendingGameReads.length>0 && gameEnabled()');
    await evaluate('window.voiceCurrent=false;releaseGameReads()');await waitFor('voiceReply!==null');assert(await evaluate('!enabled() && !gameEnabled()'),'A caller superseded after game=true readback started must restore its game preference');
    await evaluate('window.holdGameRead=true;startVoice(true,true)');await waitFor('pendingArms.length===16');await evaluate('resolveArm(15)');await waitFor('pendingGameReads.length>0 && gameEnabled()');
    await evaluate('externalStop()');await waitFor('document.querySelector("#chip").innerText.includes("Stopping")');await evaluate('releaseGameReads()');await waitFor('voiceReply!==null && !enabled() && document.querySelector("#chip").innerText.includes("OFF")');assert(await evaluate('!gameEnabled()'),'Native stopped event must revert own tentative game preference before stop completes');
    await evaluate('window.holdGameRead=true;startVoice(true,true)');await waitFor('pendingArms.length===17');await evaluate('resolveArm(16)');await waitFor('pendingGameReads.length>0 && gameEnabled()');
    await panel('Cancel start');await waitFor('document.querySelector("#chip").innerText.includes("Stopping")');await evaluate('releaseGameReads()');await waitFor('voiceReply!==null && !enabled() && document.querySelector("#chip").innerText.includes("OFF")');assert(await evaluate('!gameEnabled()'),'Visible cancellation must restore game preference');
    await evaluate('window.holdGameRead=true;startVoice(true,true)');await waitFor('pendingArms.length===18');await evaluate('resolveArm(17)');await waitFor('pendingGameReads.length>0 && gameEnabled()');
    await evaluate('explicitGame(true)');await evaluate('releaseGameReads()');await waitFor('voiceReply!==null');assert(await evaluate('!enabled() && gameEnabled()'),'New explicit same-value game preference must survive stale rollback');
    await evaluate('explicitGame(false)');
    await evaluate('window.holdGameRead=true;startVoice(true,true)');await waitFor('pendingArms.length===19');await evaluate('resolveArm(18)');await waitFor('pendingGameReads.length>0 && gameEnabled()');
    await evaluate('explicitGame(false)');await evaluate('releaseGameReads()');await waitFor('voiceReply!==null');assert(await evaluate('!enabled() && !gameEnabled()'),'New explicit changed-value setting must survive stale rollback');
    await evaluate('window.holdGameRead=true;startVoice(true,true)');await waitFor('pendingArms.length===20');await evaluate('resolveArm(19)');await waitFor('pendingGameReads.length>0 && gameEnabled()');
    await evaluate('window.failGameRestore=true;window.voiceCurrent=false;releaseGameReads()');await waitFor('voiceReply!==null && document.body.innerText.includes("Couldn\'t confirm Air stopped")');assert(await evaluate('!enabled() && gameEnabled()'),'Failed rollback must be visibly unconfirmed, not success');
    await evaluate('window.failGameRestore=false');await panel('Stop again');await waitFor('!enabled() && !gameEnabled() && document.querySelector("#chip").innerText.includes("OFF")');
    assert.deepEqual(errors,[]);console.log('Air arm controls: rejected/mocked pending/cancel/stale success/stop failure verified.');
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
