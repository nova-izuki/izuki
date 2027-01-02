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
      plugins:[{name:'fixture-air-tour-export',enforce:'pre',transform(code,id){if(id.replace(/\\/g,'/').endsWith('/src/components/AirControl.tsx'))return code+'\nexport { AirTour };';}}],
      cacheDir,
      optimizeDeps: { force: true, entries: [path.join(root, 'tools/fixtures/air-tour.html').split(path.sep).join('/')] },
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
    await call('Page.navigate', { url: origin + '/tools/fixtures/air-tour.html' }, 90000);
    await waitFor('window.airFixtureReady && document.body.innerText.includes("Show your hand")');

    const click = label => evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim().includes(${JSON.stringify(label)})).click()`);
    const step = n => waitFor(`document.body.innerText.includes('Step ${n} of 6')`);
    // RED on actual existing AirTour: skipping every step says All working.
    for(let i=0;i<6;i++){await step(i+1);await click('Skip');}
    await waitFor("document.body.innerText.includes('All done') || document.body.innerText.includes('Test finished')");
    assert(!await evaluate("document.body.innerText.includes('All working')"),'Skipping with no camera/gestures must never claim everything worked');
    assert(await evaluate("document.body.innerText.includes('0 of 6 steps detected')"));
    assert.equal(await evaluate('window.fakeCameraRequests'),0,'Pure guide must not request camera permission');
    await click('Do it again');await step(1);await evaluate('window.showHand()');await step(2);await evaluate('window.setLive({moved:2})');await step(3);
    // A physical click on the demo is not a detected pinch.
    await click('Pinch me');await pause(1300);assert(await evaluate("document.body.innerText.includes('Step 3 of 6')"));
    await evaluate('window.setLive({pinches:1})');await step(4);
    await evaluate('window.setLive({drags:1})');await step(5);
    await click('Back');await step(4);await pause(1200);assert(await evaluate("document.body.innerText.includes('Step 4 of 6')"),'Historical drag cannot pass a new attempt');
    await click('Try again');await evaluate('window.setLive({drags:2})');await step(5);
    await click('Skip');await step(6);await evaluate('window.setLive({pauses:1})');
    await waitFor("document.body.innerText.includes('5 of 6 steps detected')");
    assert(!await evaluate("document.body.innerText.includes('All working')"));
    // Full positive synthetic run: all six independent detections are required.
    await evaluate('window.setLive({lm:null,hand:false,snap:null})');
    await click('Do it again');await step(1);await evaluate('window.showHand()');await step(2);
    assert(await evaluate("document.body.innerText.includes('30 camera FPS') && document.body.innerText.includes('24 tracking checks/s')"),'Show measured camera and tracker rate, not a guessed number');
    await evaluate('window.setLive({moved:4})');await step(3);
    await evaluate('window.setLive({pinches:2})');await step(4);
    await evaluate('window.setLive({drags:3})');await step(5);
    await evaluate('window.setLive({scrolls:3})');await step(6);
    await evaluate('window.setLive({pauses:2})');await waitFor("document.body.innerText.includes('6 of 6 steps detected')");
    assert(await evaluate("document.body.innerText.includes('Try it in the app to check real actions')"),'Detected gestures must not claim verified OS actions');
    // Actual AirControl with reject-only synthetic camera (no MediaPipe start).
    await evaluate('window.mountActual()');await step(1);
    await waitFor("document.body.innerText.includes(\"Air control couldn't start\") || document.body.innerText.includes(\"camera permission\")");
    await click('Skip');await step(2);await evaluate('window.restartActual()');await step(1);
    assert(await evaluate("document.querySelector('[data-air-test-status]')?.textContent.includes(\"couldn't start\")"),'Guide should display tracker/camera startup error');
    assert(await evaluate('window.fakeCameraRequests>=1'));
    // RED on earlier guide: external Settings camera event changes camera
    // generation but leaves old guide step/evidence and can overwrite status.
    await click('Skip');await step(2);await evaluate('window.reopenActual()');
    await pause(500);
    assert(await evaluate("document.body.innerText.includes('Step 1 of 6')"),'External camera event must reset the already-open guide');
    // First camera request still pending, second started by event; after the
    // new error is shown, a late old failure must not replace that status.
    await evaluate('window.mountActual(true)');await step(1);await waitFor('window.pendingCameras.length===1');
    await click('Skip');await step(2);await evaluate('window.reopenActual()');await step(1);await waitFor('window.pendingCameras.length===2');
    await evaluate("window.rejectCamera(1,'new fixture camera denied')");
    await waitFor('document.querySelector("[data-air-test-status]").textContent.includes("couldn\'t start")');
    await evaluate("window.rejectCamera(0,'old synthetic model stalled')");await pause(400);
    assert(await evaluate('document.querySelector("[data-air-test-status]").textContent.includes("couldn\'t start")'),'Late old rejection must not overwrite new camera status');
    // A stale successful open must close its synthetic track without leaking
    // the old camera label into the new guide.
    await evaluate('window.mountActual(true)');await step(1);await waitFor('window.pendingCameras.length===3');
    await evaluate('window.reopenActual()');await waitFor('window.pendingCameras.length===4');
    await evaluate("window.rejectCamera(3,'new fixture camera denied')");
    await waitFor('document.querySelector("[data-air-test-status]").textContent.includes("couldn\'t start")');
    await evaluate('window.resolveOldCamera(2)');await waitFor('window.closedFakeTracks===1');
    assert(!await evaluate("document.body.innerText.includes('OLD camera fixture')"),'Late opened camera label must not replace current status');
    // Actual device removal uses the same restart/revalidation path.
    await evaluate("window.mountActual(true,[{deviceId:'fixture-a',kind:'videoinput',label:'Mock camera A'}])");await step(1);
    await waitFor('window.pendingCameras.length===5');await click('Skip');await step(2);
    await evaluate('window.removeFixtureCamera()');await step(1);await waitFor('window.pendingCameras.length===6');
    await evaluate("window.rejectCamera(5,'new fixture camera denied');window.rejectCamera(4,'old fixture camera gone')");
    await waitFor('document.querySelector("[data-air-test-status]").textContent.includes("couldn\'t start")');
    // Model files from a stale camera must not begin model creation.
    await evaluate('window.mockModelFallback();window.mountActual(true)');await step(1);await waitFor('window.pendingCameras.length===7');
    await evaluate("window.resolveSyntheticCamera(6,'old fallback camera')");await waitFor('window.pendingFilesets.length===1');
    await evaluate('window.reopenActual()');await waitFor('window.pendingCameras.length===8');
    await evaluate("window.rejectCamera(7,'new fixture camera denied')");
    await waitFor('document.querySelector("[data-air-test-status]").textContent.includes("couldn\'t start")');
    await evaluate('window.pendingFilesets[0]({})');await pause(400);
    assert.equal(await evaluate('window.pendingModels.length'),0,'Old fileset completion must not start a stale model');
    // A model already being constructed on the old camera is closed on late
    // success; no stale ready message or engine label can replace new status.
    await evaluate('window.mountActual(true)');await step(1);await waitFor('window.pendingCameras.length===9');
    await evaluate("window.resolveSyntheticCamera(8,'old model camera')");await waitFor('window.pendingFilesets.length===2');
    await evaluate('window.pendingFilesets[1]({})');await waitFor('window.pendingModels.length===1');
    await evaluate('window.reopenActual()');await waitFor('window.pendingCameras.length===10');
    await evaluate("window.rejectCamera(9,'new fixture camera denied')");
    await waitFor('document.querySelector("[data-air-test-status]").textContent.includes("couldn\'t start")');
    await evaluate('window.resolveFakeModel(0)');await waitFor('window.closedFakeModels===1');
    assert(await evaluate('document.querySelector("[data-air-test-status]").textContent.includes("couldn\'t start")'),'Old model completion must not overwrite new status');
    assert.deepEqual(errors,[],'No script errors in isolated fixture');
    console.log('Air guided test: skipped/physical click cannot claim gesture pass; fresh drag retry and actual restart, camera failure surfaced.');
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
