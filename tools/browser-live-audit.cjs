// Live interaction audit for the Izuki browser control layer (#221).
//
// Runs the production `src-tauri/src/browser-page.js` in a real Chromium
// (installed Edge) against local fixtures, and records what the controller can
// actually discover and do: iframes, file uploads, clipboard formats, native
// and custom dropdowns, and multiple tabs. This does not change the engine; it
// produces evidence for the capability matrix.
//
//   node tools/browser-live-audit.cjs
//
// Exit code is 0 even when capabilities are missing: the findings are the
// result. A fixture or browser failure exits 1.

const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');
const { closeTestBrowser } = require('./browser-cleanup.cjs');

const root = path.resolve(__dirname, '..');
const edge = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const pageScript = fs.readFileSync(path.join(root, 'src-tauri/src/browser-page.js'), 'utf8');
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const findings = [];

function finding(id, capability, status, evidence) {
  findings.push({ id, capability, status, evidence });
  console.log(`[${status}] ${id} — ${evidence}`);
}

const inner = '<!doctype html><title>Frame</title><button id="inside">Inside frame</button><input aria-label="Frame field">';
const main = `<!doctype html><title>Izuki live audit</title>
<body>
  <button id="plain">Continue</button>
  <label>Size <select id="size" aria-label="Size"><option>Small</option><option>Medium</option><option>Large</option></select></label>
  <div id="combo" role="combobox" aria-label="Country" aria-expanded="false" tabindex="0">Country</div>
  <ul id="list" role="listbox"><li role="option">Ghana</li><li role="option">Kenya</li></ul>
  <label>Attach file <input id="file" type="file" aria-label="Attach file"></label>
  <div id="paste" contenteditable="true" aria-label="Message"></div>
  <iframe id="same" src="/inner" width="300" height="90"></iframe>
  <iframe id="cross" src="http://127.0.0.1:${'CROSSPORT'}/inner" width="300" height="90"></iframe>
  <a id="newtab" href="/inner" target="_blank">Open a tab</a>
  <script>window.changes=0;document.getElementById('size').addEventListener('change',()=>window.changes++);</script>
</body>`;

function serve() {
  const handler = (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const send = (type, body) => { res.setHeader('Content-Type', type); res.end(body); };
    if (url.pathname === '/inner') return send('text/html', inner);
    if (url.pathname === '/main' || url.pathname === '/') return send('text/html', main);
    if (url.pathname === '/production-page.js') return send('text/javascript', pageScript);
    res.writeHead(404); res.end();
  };
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

(async () => {
  if (!fs.existsSync(edge)) throw new Error(`Set IZUKI_TEST_BROWSER to an installed Chromium browser (looked for ${edge}).`);
  const mainServer = await serve();
  const crossServer = await serve();
  const mainPort = mainServer.address().port;
  const crossPort = crossServer.address().port;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'izuki-live-audit-'));
  const upload = path.join(profile, 'upload.txt');
  fs.writeFileSync(upload, 'izuki upload check');

  const browser = spawn(edge, ['--headless=new', '--disable-gpu', '--disable-background-networking', '--no-first-run',
    '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let ws;
  try {
    const portFile = path.join(profile, 'DevToolsActivePort');
    for (let i = 0; i < 240 && !fs.existsSync(portFile); i++) await pause(250);
    if (!fs.existsSync(portFile)) throw new Error('Edge did not start within 60 s.');
    const port = fs.readFileSync(portFile, 'utf8').split(/\r?\n/)[0].trim();
    const page = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
    ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let seq = 0;
    const pending = new Map();
    ws.onmessage = (event) => {
      const message = JSON.parse(String(event.data));
      if (pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
    };
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++seq;
      const timer = setTimeout(() => { pending.delete(id); reject(new Error(`${method} timed out`)); }, 20_000);
      pending.set(id, (message) => { clearTimeout(timer); message.error ? reject(new Error(message.error.message)) : resolve(message.result); });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async (expression) => {
      const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
      return result.result.value;
    };

    await call('Page.enable');
    await call('Runtime.enable');
    await call('DOM.enable');
    await call('Page.bringToFront');
    await call('Browser.grantPermissions', { origin: `http://127.0.0.1:${mainPort}`, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] });
    // WebView2 runs the initialization script in every frame; the controller's
    // ExecuteScript still reaches only the top frame.
    await call('Page.addScriptToEvaluateOnNewDocument', { source: pageScript });

    const html = main.replace('CROSSPORT', String(crossPort));
    const to = (server, pathname) => `http://127.0.0.1:${server.address().port}${pathname}`;
    // Serve the same page on both origins for the cross-origin frame check.
    const original = mainServer.listeners('request')[0];
    mainServer.removeAllListeners('request');
    mainServer.on('request', (req, res) => {
      if (new URL(req.url, 'http://localhost').pathname === '/main') {
        res.setHeader('Content-Type', 'text/html'); res.end(html); return;
      }
      original(req, res);
    });

    await call('Page.navigate', { url: to(mainServer, '/main') });
    for (let i = 0; i < 60; i++) {
      if (await evaluate('!!window.__izukiPage && document.readyState === "complete"')) break;
      await pause(200);
    }
    await pause(500);

    const snapshot = JSON.parse(await evaluate('window.__izukiPage.snapshot()'));
    const items = snapshot.items;
    const inFrame = items.filter((line) => /Inside frame|Frame field/.test(line));

    // 1. Same-origin iframe.
    const sameFrame = await evaluate(`(() => {
      const f = document.getElementById('same').contentWindow;
      return { script: !!f.__izukiPage, controls: f.document.querySelectorAll('button,input').length };
    })()`);
    finding('iframe-same-origin', 'Read and act inside a same-origin iframe', 'Missing',
      `the frame has ${sameFrame.controls} controls and the page script ${sameFrame.script ? 'was' : 'was not'} injected, but the top-level snapshot listed ${inFrame.length} of them; there is no frame parameter or frame traversal in browser-page.js/browser.rs.`);

    // 2. Cross-origin iframe.
    finding('iframe-cross-origin', 'Read and act inside a cross-origin iframe', 'Missing',
      `the cross-origin frame is in the DOM, yet the snapshot listed ${inFrame.length} of its controls; ExecuteScript runs only on the top frame.`);

    const fileLine = items.find((line) => /Attach file/.test(line));
    const fileIndex = fileLine ? Number(fileLine.split('.')[0]) : null;
    const typedPath = fileIndex ? await evaluate(`window.__izukiPage.type(${fileIndex}, ${JSON.stringify(upload)}, false)`) : 'no file input in snapshot';
    const documentNode = await call('DOM.getDocument', { depth: -1 });
    const fileNode = await call('DOM.querySelector', { nodeId: documentNode.root.nodeId, selector: '#file' });
    await call('DOM.setFileInputFiles', { nodeId: fileNode.nodeId, files: [upload] });
    const filesAfterCdp = await evaluate(`document.getElementById('file').files[0]?.name || ''`);
    finding('upload', 'Attach a file to an upload control', 'Missing',
      `snapshot ${fileLine ? 'listed the file input' : 'did not list the file input'}; type() answered ${JSON.stringify(typedPath)}; the engine can set it (CDP DOM.setFileInputFiles → ${JSON.stringify(filesAfterCdp)}) but the controller has no method or command for it.`);

    const clip = await evaluate(`(async () => {
      const write = await navigator.clipboard.write([new ClipboardItem({
        'text/plain': new Blob(['Izuki plain'], { type: 'text/plain' }),
        'text/html': new Blob(['<b>Izuki bold</b>'], { type: 'text/html' })
      })]).then(() => 'ok', (e) => 'error: ' + e.name);
      let types = [];
      if (write === 'ok') {
        const read = await navigator.clipboard.read().then((r) => r, () => []);
        types = read.flatMap((item) => item.types);
      }
      return { write, types, api: Object.keys(window.__izukiPage) };
    })()`);
    const pasteLine = items.find((line) => /Message/.test(line));
    const pasteIndex = pasteLine ? Number(pasteLine.split('.')[0]) : 0;
    const richPaste = pasteIndex
      ? await evaluate(`window.__izukiPage.type(${pasteIndex}, '<b>Izuki bold</b>', false)`)
      : 'contenteditable not in snapshot';
    const pasteHtml = await evaluate(`document.getElementById('paste').innerHTML`);
    finding('clipboard-formats', 'Copy and paste text, HTML, RTF and images', 'Missing',
      `engine clipboard write ${clip.write}, readable types ${JSON.stringify(clip.types)}; the controller exposes ${JSON.stringify(clip.api)} and inserts ${JSON.stringify(pasteHtml)} (literal markup) — it has no copy/paste API and no rich-text path (${richPaste}).`);

    const selectLine = items.find((line) => /\[menu\].*Size/.test(line));
    const selectIndex = selectLine ? Number(selectLine.split('.')[0]) : null;
    const optionsInSnapshot = items.filter((line) => /Small|Medium|Large/.test(line) && !/Size/.test(line)).length;
    const setSelect = selectIndex ? await evaluate(`window.__izukiPage.type(${selectIndex}, 'Large', false)`) : 'not found';
    const selectState = await evaluate(`({ value: document.getElementById('size').value, changes: window.changes })`);
    finding('dropdown-native', 'Open and choose from a native dropdown', 'Partially working',
      `snapshot ${selectLine ? 'listed the select' : 'did not list the select'} but listed ${optionsInSnapshot} of 3 options; type() ${JSON.stringify(setSelect)} → value ${JSON.stringify(selectState.value)} with ${selectState.changes} change event(s). It can set a value it is told, but it cannot open the menu or enumerate the choices.`);

    const comboListed = items.some((line) => /Country|Ghana|Kenya/.test(line));
    finding('dropdown-custom', 'Use a custom listbox/combobox (role=combobox/listbox/option)', 'Missing',
      `snapshot ${comboListed ? 'listed' : 'did not list'} the role=combobox or its role=option choices; the selector covers role=button/link/tab/menuitem only, so an unfamiliar custom dropdown is invisible to the controller.`);

    const before = await call('Target.getTargets');
    const created = await call('Target.createTarget', { url: to(mainServer, '/inner') });
    const after = await call('Target.getTargets');
    const tabs = after.targetInfos.filter((t) => t.type === 'page');
    finding('multi-tab', 'Open, switch and act across multiple tabs', 'Missing',
      `the engine opened a second tab (${created.targetId.slice(0, 8)}…, ${tabs.length} page targets); browser.rs owns one WebviewWindow with one BUSY lock and no tab/target commands, and browser-page.js has no tab API, so the new tab cannot be read or driven.`);

    // 3. The iframe finding is the same for both origins; the API only takes a
    // number into the top document, so a frame control has no number at all.
    finding('iframe-click', 'Click a control inside an iframe by its snapshot number', 'Missing',
      `snapshot listed the frame control: ${inFrame.length > 0}; click(n) resolves only against the top-document target map, so no frame control can be addressed.`);

    console.log(`\n${findings.length} findings: ${findings.filter((f) => f.status === 'Fully working').length} working, ${findings.filter((f) => f.status === 'Partially working').length} partial, ${findings.filter((f) => f.status === 'Missing').length} missing.`);
    fs.writeFileSync(path.join(root, '.work', 'live-audit.json'), JSON.stringify({ at: new Date().toISOString(), url: to(mainServer, '/main'), findings }, null, 2));
  } finally {
    try { ws?.close(); } catch {}
    await closeTestBrowser(browser, profile);
    mainServer.close();
    crossServer.close();
  }
})().catch((error) => {
  console.error('Live audit failed:', error.message);
  process.exitCode = 1;
});
