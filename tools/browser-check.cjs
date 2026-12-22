// Real-browser regression checks using the already installed Edge. No downloads.
const fs = require('fs');
const path = require('path');
const os = require('os');
const http = require('http');
const { spawn } = require('child_process');
// The Izuki browser's address box (its own check; CI runs it through this one).
require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'browser-bar-check.mjs')], { stdio: 'inherit' });
const { closeTestBrowser } = require('./browser-cleanup.cjs');
const assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const edge = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let browser, server, ws, profile;
const unfamiliar = '<!doctype html><body>'
  + '<input type=checkbox id=terms><label for=terms>I agree to the terms</label>'
  + '<button style="opacity:0;pointer-events:none" onclick="window.ghost=1">Ghost action</button>'
  + '<label>Receipt <input type=file id=up></label>'
  // The usual upload: a styled button in front of a hidden file input.
  + '<div><button onclick="hiddenup.click()">Attach your essay</button><input type=file id=hiddenup hidden onchange="attached.textContent=\'Attached: \'+this.files[0].name"><p id=attached></p></div>'
  + '<div id=host></div><iframe id=fr srcdoc="<button onclick=parent.framed=1>Framed button</button>"></iframe>'
  + '<iframe id=ghostfr style="opacity:0" srcdoc="<button>Ghost frame button</button>"></iframe>'
  + '<iframe id=clipfr style="height:60px" srcdoc="<div style=height:300px></div><button>Below the frame edge</button>"></iframe>'
  + '<span id=lbl>Continue order</span><button aria-labelledby=lbl onclick="window.labelled=1">Go</button>'
  + '<div role=switch aria-checked=true tabindex=0>Dark mode</div>'
  + '<div role=combobox aria-expanded=false tabindex=0>Country</div>'
  + '<div role=slider aria-valuenow=40 aria-label=Volume tabindex=0 style="width:120px;height:8px"></div>'
  + '<div role=grid><div role=row><div role=gridcell tabindex=0>B2 total</div></div></div>'
  + '<script>host.attachShadow({mode:"open"}).innerHTML="<button onclick=window.shadowed=1>Shadow button</button>"</script>'
  + '<script src="/src-tauri/src/browser-page.js"></script>';
// Controls that do something when operated (#228: found is not done).
const operate = '<!doctype html><body>'
  + '<div id=sw role=switch aria-checked=false tabindex=0 aria-label="Automatic release">Automatic release</div>'
  + '<div id=dead role=switch aria-checked=false tabindex=0 aria-label="Broken switch">Broken switch</div>'
  + '<div id=downsw role=switch aria-checked=false tabindex=0 aria-label="Press switch">Press switch</div>'
  + '<div id=lazy role=checkbox aria-checked=false tabindex=0 aria-label="Late tick">Late tick</div>'
  + '<div id=combo role=combobox aria-expanded=false aria-controls=list tabindex=0 aria-label="Destination depot">Choose depot</div>'
  + '<div id=list role=listbox hidden><div role=option>North depot</div><div role=option>South depot</div></div>'
  + '<div id=sl role=slider aria-label="Load limit" aria-valuemin=0 aria-valuemax=100 aria-valuenow=30 tabindex=0 style="width:200px;height:10px"></div>'
  + '<select id=sel aria-label=Size><option value=s>Small</option><option value=l>Large</option></select>'
  + '<div role=grid><div role=row><div role=gridcell tabindex=0>A1</div><div role=gridcell tabindex=0>B2</div></div></div>'
  + '<button aria-label="Does nothing">Does nothing</button><div id=out>none</div>'
  + '<button id=addbox>Add box</button><p id=boxes>Boxes in this order: 0.</p>'
  + '<script>const flip=(e)=>e.setAttribute("aria-checked",e.getAttribute("aria-checked")==="true"?"false":"true");window.n={sw:0,down:0,lazy:0,box:0};'
  + 'addbox.onclick=()=>setTimeout(()=>{boxes.textContent="Boxes in this order: "+(++n.box)+"."},120);'
  + 'sw.onclick=()=>{n.sw++;flip(sw)};downsw.onmousedown=()=>{n.down++;flip(downsw)};lazy.onclick=()=>{n.lazy++;setTimeout(()=>flip(lazy),60)};'
  + 'combo.onclick=()=>{list.hidden=false;combo.setAttribute("aria-expanded","true")};'
  + 'for(const o of list.children)o.onclick=()=>{combo.textContent=o.textContent;list.hidden=true;combo.setAttribute("aria-expanded","false")};'
  + 'sl.onkeydown=(e)=>{const v=+sl.getAttribute("aria-valuenow"),d=e.key==="ArrowRight"?5:e.key==="ArrowLeft"?-5:0;sl.setAttribute("aria-valuenow",Math.max(0,Math.min(100,v+d)))};'
  + 'for(const c of document.querySelectorAll("[role=gridcell]"))c.onclick=()=>{out.textContent=c.textContent};</script>'
  + '<script src="/src-tauri/src/browser-page.js"></script>';
// The phone's mission list (#254): one mission in each state the buttons depend on.
const pcAsked = [];
const pcMissions = [
  { id: 'run', text: 'Book the van', state: 'running', result: '' },
  { id: 'wait', text: 'Check the depot hours', state: 'waiting', result: '' },
  { id: 'held', text: 'Send the invoice', state: 'paused', result: '' },
  { id: 'done', text: 'Read the timetable', state: 'done', result: 'Opens 07:40' },
];
// Dragging and selecting (#228): a list reordered by pointer, a card moved
// with the page's drag-and-drop onto a column that isn't a control, and text.
const move = '<!doctype html><body><style>.grab{cursor:grab;padding:6px}</style>'
  + '<ul id=route><li class=grab data-stop=blue><b>Blue</b> stop</li><li class=grab data-stop=red>Red stop</li><li class=grab data-stop=green>Green stop</li></ul>'
  + '<div id=todo><h3>To do</h3><div draggable=true id=card>Invoice card</div></div><div id=done style="min-height:60px"><h3>Done</h3></div>'
  + '<div id=ref>Consignment reference ND-4821 is ready\n for collection.</div><div id=sel>Nothing selected</div>'
  + '<input id=codes aria-label="Codes" value="alpha beta gamma">'
  + '<div id=panel style="position:relative;width:200px;height:100px;border:1px solid">Notes panel<span id=grip aria-label="Resize notes" style="position:absolute;right:0;bottom:0;width:12px;height:12px;cursor:nwse-resize"></span></div>'
  + '<div id=files><div role=option tabindex=0>a.txt</div><div role=option tabindex=0>b.txt</div><div role=option tabindex=0>c.txt</div><div role=option tabindex=0>d.txt</div></div><div id=picked></div>'
  + '<canvas id=sketch aria-label="Sketch pad" width=300 height=150></canvas><div role=application aria-label="Depot map" style="position:relative;width:200px;height:100px"><span id=pin style="position:absolute;left:150px;top:60px;width:20px;height:20px"></span></div>'
  + '<script>window.cvLog=[];const at=(e)=>{const r=sketch.getBoundingClientRect();return Math.round(e.clientX-r.left)+" "+Math.round(e.clientY-r.top)};sketch.addEventListener("pointerdown",(e)=>cvLog.push("down "+at(e)));sketch.addEventListener("pointerup",(e)=>cvLog.push("up "+at(e)));sketch.addEventListener("click",()=>cvLog.push("click"));pin.addEventListener("click",()=>cvLog.push("pin"));</script>'
  + '<button id=hold>Hold to record</button><div id=menu hidden>Rename</div>'
  + '<script>let dragging=null;'
  + 'let downAt=0;route.addEventListener("pointerdown",(e)=>{dragging=e.target.closest("li");downAt=performance.now()});'
  + 'route.addEventListener("pointermove",(e)=>{if(performance.now()-downAt<120)return;const over=document.elementFromPoint(e.clientX,e.clientY)?.closest("li");if(dragging&&over&&over!==dragging&&over.parentElement===route)route.insertBefore(dragging,over)});'
  + 'route.addEventListener("pointerup",()=>{dragging=null});'
  + 'card.addEventListener("dragstart",(e)=>e.dataTransfer.setData("text/plain","card"));'
  + 'for(const col of [todo,done]){col.addEventListener("dragover",(e)=>e.preventDefault());col.addEventListener("drop",(e)=>{e.preventDefault();if(e.dataTransfer.getData("text/plain")==="card")col.append(card)})}'
  + 'let grab=null;grip.addEventListener("pointerdown",(e)=>{grab={x:e.clientX,y:e.clientY,w:panel.offsetWidth,h:panel.offsetHeight}});'
  + 'document.addEventListener("pointermove",(e)=>{if(grab){panel.style.width=(grab.w+e.clientX-grab.x-2)+"px";panel.style.height=(grab.h+e.clientY-grab.y-2)+"px"}});'
  + 'document.addEventListener("pointerup",()=>{grab=null});'
  + 'let last=null;const opts=[...files.children];files.addEventListener("click",(e)=>{const o=e.target.closest("[role=option]");if(!o)return;'
  + 'if(e.shiftKey&&last){const [i,j]=[opts.indexOf(last),opts.indexOf(o)].sort((x,y)=>x-y);opts.forEach((x,k)=>x.setAttribute("aria-selected",k>=i&&k<=j))}'
  + 'else if(e.ctrlKey){o.setAttribute("aria-selected",o.getAttribute("aria-selected")!=="true");last=o}'
  + 'else{opts.forEach((x)=>x.setAttribute("aria-selected",x===o));last=o}'
  + 'picked.textContent="Picked: "+opts.filter((x)=>x.getAttribute("aria-selected")==="true").map((x)=>x.textContent).join(", ")});'
  + 'files.addEventListener("dblclick",(e)=>{picked.textContent="Opened "+e.target.textContent});'
  + 'files.addEventListener("contextmenu",(e)=>{e.preventDefault();menu.hidden=false});'
  + 'let pressed=0;hold.addEventListener("pointerdown",()=>{pressed=performance.now()});hold.addEventListener("pointerup",()=>{hold.textContent=performance.now()-pressed>500?"Recorded":"Held too briefly"});'
  + 'document.addEventListener("selectionchange",()=>{const t=String(getSelection()).trim();if(t)sel.textContent="Selected: "+t});</script>'
  + '<script src="/src-tauri/src/browser-page.js"></script>';
const fixture = '<!doctype html><body><button id="target">Continue</button><form id="form"><input id="name" aria-label="Name"><input type="password" value="private-test-value"><button>Submit</button></form><form id="shop"><input type="search" aria-label="Search the shop"><button>Search</button></form><video style="width:320px;height:180px"></video><script>window.submits=0;window.searches=0;form.onsubmit=e=>{e.preventDefault();window.submits++};shop.onsubmit=e=>{e.preventDefault();window.searches++}</script><script src="/src-tauri/src/browser-page.js"></script>';

(async () => {
  assert(fs.existsSync(edge), 'Set IZUKI_TEST_BROWSER to an installed Chromium browser.');
  server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    // A stand-in PC for the phone's mission list (touchgrass.js): what the phone asks for is kept.
    if (pathname.startsWith('/pc/')) {
      if (req.headers.authorization !== 'Bearer test-pass') { res.writeHead(401); res.end(); return; }
      res.setHeader('Content-Type', 'application/json');
      if (pathname === '/pc/touch/status') { res.end(JSON.stringify({ missions: pcMissions, approvals: [], running: true })); return; }
      if (pathname === '/pc/touch' && req.method === 'POST') {
        let body = '';
        req.on('data', (c) => { body += c; });
        req.on('end', () => { pcAsked.push(JSON.parse(body)); res.end(JSON.stringify({ ok: true })); });
        return;
      }
      res.end('{}');
      return;
    }
    if (pathname === '/unfamiliar') { res.setHeader('Content-Type', 'text/html'); res.end(unfamiliar); return; }
    if (pathname === '/operate') { res.setHeader('Content-Type', 'text/html'); res.end(operate); return; }
    if (pathname === '/move') { res.setHeader('Content-Type', 'text/html'); res.end(move); return; }
    if (pathname === '/fixture') { res.setHeader('Content-Type', 'text/html'); res.end(fixture); return; }
    let file = path.resolve(root, '.' + pathname);
    if (pathname.startsWith('/assets/')) file = path.resolve(root, 'dist', '.' + pathname);
    if (!file.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    try {
      res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' })[path.extname(file)] || 'application/octet-stream');
      res.end(fs.readFileSync(file));
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  profile = fs.mkdtempSync(path.join(os.tmpdir(), 'izuki-browser-check-'));
  browser = spawn(edge, ['--headless=new', '--disable-gpu', '--disable-background-networking', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  const portFile = path.join(profile, 'DevToolsActivePort');
  // A busy CI machine can take a while to start a browser: up to a minute.
  for (let i = 0; i < 240 && !fs.existsSync(portFile); i++) await pause(250);
  if (!fs.existsSync(portFile)) throw new Error('the browser did not start within 60 s (' + edge + ')');
  const port = fs.readFileSync(portFile, 'utf8').split('\n')[0].trim();
  const page = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, reject) => { ws.onopen = r; ws.onerror = reject; });
  let seq = 0; const pending = new Map(), errors = [];
  ws.onmessage = (e) => {
    const message = JSON.parse(String(e.data));
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
    if (pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
  };
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq, timeout = setTimeout(() => { pending.delete(id); reject(Error(method + ' timed out')); }, 20_000);
    pending.set(id, (m) => { clearTimeout(timeout); m.error ? reject(Error(m.error.message)) : resolve(m.result); });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => {
    const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const navigate = async (route, ready) => {
    const nav = await call('Page.navigate', { url: `http://127.0.0.1:${server.address().port}${route}` });
    if (nav.errorText) throw Error(nav.errorText);
    for (let i = 0; i < 50; i++) { if (await evaluate(ready)) return; await pause(200); }
    throw Error('Page did not become ready: ' + route + ' ' + JSON.stringify({ errors, page: await evaluate('({url:location.href,title:document.title,text:document.body?.innerText?.slice(0,500)})') }));
  };
  await call('Runtime.enable'); await call('Page.enable');
  await navigate('/fixture', '!!window.__izukiPage');
  const snap = JSON.parse(await evaluate('window.__izukiPage.snapshot()'));
  assert(!JSON.stringify(snap).includes('private-test-value'), 'password leaked into snapshot');
  assert(snap.password);
  // Izuki's bar is its own view above the page now: nothing of Izuki is put into the website.
  assert(!(await evaluate('!!document.getElementById("__izuki_nav")')), 'the website must not get an Izuki toolbar');
  const field = Number(snap.items.find((x) => x.includes('[field] Name')).split('.')[0]);
  // Typing never sends a form other than a search: its own button is pressed, and asked about.
  assert.match(await evaluate(`window.__izukiPage.type(${field}, 'Solomon', true)`), /not sent.*Submit/);
  assert.equal(await evaluate('window.submits'), 0, 'a form was sent by typing');
  const search = Number(snap.items.find((x) => x.includes('Search the shop')).split('.')[0]);
  assert.equal(await evaluate(`window.__izukiPage.type(${search}, 'kettle', true)`), 'ok');
  assert.equal(await evaluate('window.searches'), 1, 'a search is sent once');
  await evaluate('window.__izukiPage.snapshot(); document.getElementById("target").textContent="Delete"');
  assert.match(await evaluate('window.__izukiPage.click(1)'), /page changed/i);

  // #228: a page nobody wrote Izuki's selectors for (Freebuff's audit fixture).
  await navigate('/unfamiliar', '!!window.__izukiPage && ["fr","ghostfr","clipfr"].every((f) => !!document.getElementById(f).contentDocument?.querySelector("button"))');
  const odd = JSON.parse(await evaluate('window.__izukiPage.snapshot()')).items;
  const item = (re) => odd.find((line) => re.test(line));
  const num = (re) => Number(item(re).split('.')[0]);
  assert(item(/\[checkbox, not checked\] I agree to the terms$/), 'a label-for checkbox shows its label and state: ' + odd.join(' | '));
  assert(!item(/Ghost action/), 'a hover-only (see-through, no pointer) button is not offered');
  assert(!item(/Ghost frame button/), 'a button in a see-through frame is not offered');
  assert(item(/\[file upload\] Receipt/), 'a file input is listed as an upload');
  assert.match(await evaluate(`window.__izukiPage.type(${num(/file upload/)}, 'C:/x.pdf')`), /\[UPLOAD: n/);
  // [UPLOAD:] through its button: the hidden input behind it gets the file, as browser.rs hands it over.
  const attach = num(/\[button\] Attach your essay/);
  assert(item(/\[file upload\] Attach your essay/), 'a hidden upload is named after its button (not "(empty)" on the approval card)');
  assert.equal(await evaluate(`window.__izukiPage.fileInput(${attach}).id`), 'hiddenup', 'the button finds its hidden input');
  await assert.rejects(evaluate(`window.__izukiPage.fileInput(${num(/Shadow button/)})`), /not a file upload/);
  const essay = path.join(profile, 'essay draft.txt');
  fs.writeFileSync(essay, 'made up');
  const input = await call('Runtime.evaluate', { expression: `window.__izukiPage.fileInput(${attach}, true)` });
  await call('DOM.setFileInputFiles', { files: [essay], objectId: input.result.objectId });
  await pause(200);
  assert.equal(await evaluate(`window.__izukiPage.fileNames(${attach})`), 'essay draft.txt', 'the field holds the file');
  await evaluate('window.__izukiPage.verify()');
  assert.equal(await evaluate('window.__izukiPage.lastChange()'), 'Attached: essay draft.txt', 'and says what the page did');
  assert(item(/\[switch, checked\] Dark mode/) && item(/\[menu, closed\] Country/) && item(/\[slider\] Volume = 40/) && item(/\[cell\] B2 total/), 'ARIA switch, combobox, slider and grid cell: ' + odd.join(' | '));
  assert.equal(await evaluate(`window.__izukiPage.click(${num(/Shadow button/)})`), 'ok');
  assert.equal(await evaluate('window.shadowed'), 1, 'a button in an open shadow part is clicked');
  assert.equal(await evaluate(`window.__izukiPage.click(${num(/Framed button/)})`), 'ok');
  assert.equal(await evaluate('window.framed'), 1, 'a button in a same-site frame is clicked');
  assert.equal(await evaluate(`window.__izukiPage.click(${num(/I agree/)})`), 'ok');
  assert(JSON.parse(await evaluate('window.__izukiPage.snapshot()')).items.some((l) => /\[checkbox, checked\] I agree/.test(l)), 'the tick shows after clicking');
  // The browser extension's own reader and clicker (background.js runs them
  // inside the page), on the same unfamiliar page.
  const bg = fs.readFileSync(path.join(root, 'extension', 'background.js'), 'utf8');
  const fn = (name) => { const at = bg.indexOf(`function ${name}(`); const end = bg.indexOf('\nfunction ', at + 10); return bg.slice(at, end); };
  const ext = JSON.parse(await evaluate(`JSON.stringify((${fn('snapshot')})())`)).elements;
  const extEl = (name) => ext.find((e) => e.name === name);
  assert.equal(extEl('Dark mode')?.state, 'checked', 'extension: a switch reports its state');
  assert.equal(extEl('Volume')?.kind, 'Slider', 'extension: an ARIA slider is listed');
  assert(!extEl('Ghost action'), 'extension: a hover-only button is not listed');
  assert(!extEl('Ghost frame button'), 'extension: a button in a see-through frame is not listed');
  assert(!extEl('Below the frame edge'), 'extension: a button scrolled out of its frame is not listed');
  const extSnap = JSON.parse(await evaluate(`JSON.stringify((${fn('snapshot')})())`));
  assert(extSnap.frames.some((f) => /Framed button/.test(f.text)) && !extSnap.frames.some((f) => /Ghost frame/.test(f.text)), 'extension: shown frames send their own words: ' + JSON.stringify(extSnap.frames));
  const labelled = extEl('Continue order');
  assert(labelled, 'extension: aria-labelledby names a button');
  assert.equal(await evaluate(`(${fn('clickEl')})(${JSON.stringify(labelled.id)}, null, ${JSON.stringify(labelled.name)})`), true, 'extension: clicks it by the same name it listed');
  assert.equal(await evaluate('window.labelled'), 1);
  const framed = extEl('Framed button'), frame = await evaluate('JSON.stringify(document.getElementById("fr").getBoundingClientRect())');
  assert(framed && framed.rect.y >= JSON.parse(frame).top, 'extension: a frame button is placed inside its frame on the page');
  await evaluate('window.framed = 0; window.shadowed = 0');
  assert.equal(await evaluate(`(${fn('clickEl')})(${JSON.stringify(framed.id)})`), true, 'extension: clicks a button in a same-site frame');
  assert.equal(await evaluate('window.framed'), 1);
  assert.equal(await evaluate(`(${fn('clickEl')})(${JSON.stringify(extEl('Shadow button').id)})`), true, 'extension: clicks a button in a shadow part');
  assert.equal(await evaluate('window.shadowed'), 1);

  // Operated, then checked (#228). The in-app browser does what browser.rs
  // does: click, let the page settle, verify, and press only if a control
  // that shows its state didn't change.
  await navigate('/operate', '!!window.__izukiPage');
  let items = JSON.parse(await evaluate('window.__izukiPage.snapshot()')).items;
  const at = (re) => { const line = items.find((l) => re.test(l)); assert(line, String(re) + ' in ' + items.join(' | ')); return Number(line.split('.')[0]); };
  // A step is recorded by its control's name (kept with the chat for "keep going").
  assert.equal(await evaluate(`window.__izukiPage.named(${at(/Load limit/)})`), 'slider “Load limit”');
  assert.equal(await evaluate('window.__izukiPage.named(999)'), '', 'an unknown number names nothing');
  const clickVerified = async (re) => {
    const r = await evaluate(`window.__izukiPage.click(${at(re)})`);
    if (r !== 'ok') return r;
    await pause(450);
    let v = await evaluate('window.__izukiPage.verify()');
    if (v === 'retry') { await evaluate('window.__izukiPage.press()'); await pause(450); v = await evaluate('window.__izukiPage.verify()'); }
    return v;
  };
  assert.equal(await clickVerified(/Automatic release/), 'ok');
  assert.equal(await evaluate('sw.getAttribute("aria-checked") + n.sw'), 'true1', 'a switch is turned on once');
  assert.equal(await clickVerified(/Late tick/), 'ok', 'a control that updates a moment later is seen as done');
  assert.equal(await evaluate('lazy.getAttribute("aria-checked") + n.lazy'), 'true1', 'and is not clicked twice');
  assert.equal(await clickVerified(/Press switch/), 'ok', 'a switch that acts on mousedown is pressed');
  assert.equal(await evaluate('downsw.getAttribute("aria-checked") + n.down'), 'true1');
  assert.equal(await clickVerified(/Broken switch/), 'unchanged', 'a switch that never changes is reported, not called done');
  assert.equal(await clickVerified(/Does nothing/), 'unchanged', 'a button that changes nothing is reported');
  assert.equal(await evaluate('window.__izukiPage.lastChange()'), '', 'and no change is claimed');
  // What changed, in words: a weak AI read "1 box" on a page saying 2 and clicked a third time (#228, restart run 11).
  assert.equal(await clickVerified(/Add box/), 'ok', 'a page that answers a moment later');
  assert.equal(await evaluate('window.__izukiPage.lastChange()'), 'Boxes in this order: 1.');
  assert.equal(await clickVerified(/Destination depot/), 'ok', 'a custom drop-down opens');
  items = JSON.parse(await evaluate('window.__izukiPage.snapshot()')).items;
  assert.equal(await clickVerified(/\[option\] North depot/), 'ok', 'its option is chosen');
  assert.equal(await evaluate('combo.textContent'), 'North depot');
  assert(!items.some((l) => /North depot South depot/.test(l)), 'a list box with no name of its own is not listed (its options are)');
  // Chosen by name in one step: opened, picked, checked.
  assert.equal(await evaluate(`window.__izukiPage.type(${at(/Destination depot/)}, 'south')`), 'ok', 'TYPE picks a drop-down option by name');
  await pause(450);
  assert.equal(await evaluate('window.__izukiPage.verify()'), 'ok');
  assert.equal(await evaluate('combo.textContent'), 'South depot');
  assert.match(await evaluate(`window.__izukiPage.type(${at(/Destination depot/)}, 'west')`), /No option called "west"/);
  items = JSON.parse(await evaluate('window.__izukiPage.snapshot()')).items;
  assert(items.some((l) => /\[slider\] Load limit = 30 \(0 to 100\)/.test(l)), 'a slider shows its range: ' + items.join(' | '));
  assert.equal(await evaluate(`window.__izukiPage.type(${at(/Load limit/)}, '70')`), 'ok', 'a custom slider is set with its keys');
  assert.equal(await evaluate('sl.getAttribute("aria-valuenow")'), '70');
  assert.match(await evaluate(`window.__izukiPage.type(${at(/Load limit/)}, '72')`), /at 70, not 72/, 'a value between its steps is reported, closest kept');
  assert.equal(await evaluate(`window.__izukiPage.type(${at(/\] Size/)}, 'Large')`), 'ok', 'a list option is chosen by name');
  assert.equal(await evaluate('sel.value'), 'l');
  assert.match(await evaluate(`window.__izukiPage.click(${at(/\] Size/)})`), /drop-down list/);
  assert.equal(await clickVerified(/\] B2$/), 'ok', 'a grid cell is chosen');
  assert.equal(await evaluate('out.textContent'), 'B2');
  // The extension, on a fresh copy of the same page.
  await navigate('/operate', '!!window.__izukiPage');
  const ops = JSON.parse(await evaluate(`JSON.stringify((${fn('snapshot')})())`)).elements;
  const op = (name) => { const e = ops.find((x) => x.name === name); assert(e, 'extension lists ' + name + ': ' + ops.map((x) => x.name).join(' | ')); return JSON.stringify(e.id); };
  assert.equal(await evaluate(`(${fn('clickEl')})(${op('Automatic release')})`), true);
  assert.equal(await evaluate(`(${fn('clickEl')})(${op('Late tick')})`), true);
  assert.equal(await evaluate(`(${fn('clickEl')})(${op('Press switch')})`), true);
  assert.equal(await evaluate('[sw, lazy, downsw].map((e) => e.getAttribute("aria-checked")).join() + JSON.stringify(n)'), 'true,true,true{"sw":1,"down":1,"lazy":1,"box":0}', 'extension: each once, each on');
  assert.equal(await evaluate(`(${fn('clickEl')})(${op('Broken switch')})`), 'unchanged', 'extension: a switch that never changes is reported');
  assert.equal(await evaluate(`(${fn('typeEl')})(${op('Load limit')}, '70')`), true, 'extension: a custom slider is set');
  assert.equal(await evaluate('sl.getAttribute("aria-valuenow")'), '70');
  assert.equal(await evaluate(`(${fn('typeEl')})(${op('Size')}, 'Large')`), true, 'extension: a list option is chosen by name');
  assert.equal(await evaluate('sel.value'), 'l');
  assert.equal(await evaluate(`(${fn('typeEl')})(${op('Size')}, 'Huge')`), 'no_choice');
  assert(!ops.some((e) => /North depot South depot/.test(e.name)), 'extension: a list box with no name of its own is not listed');
  assert.match(ops.find((e) => e.name === 'Load limit').state, /0 to 100/, 'extension: a slider shows its range');
  assert.equal(await evaluate(`(${fn('typeEl')})(${op('Destination depot')}, 'North depot')`), true, 'extension: TYPE picks a drop-down option by name');
  assert.equal(await evaluate('combo.textContent'), 'North depot');
  assert.equal(await evaluate(`(${fn('typeEl')})(${op('Destination depot')}, 'west')`), 'no_choice');
  // Dragging and selecting (#228).
  await navigate('/move', '!!window.__izukiPage');
  const moving = JSON.parse(await evaluate('window.__izukiPage.snapshot()')).items;
  const mv = (re) => { const l = moving.find((x) => re.test(x)); assert(l, 'listed: ' + re + ' in ' + moving.join(' | ')); return Number(l.split('.')[0]); };
  assert.equal(moving.filter((l) => /Blue/.test(l)).length, 1, 'a draggable item is listed once, not again for its inside: ' + moving.join(' | '));
  mv(/\[draggable\] Blue stop/); mv(/\[draggable\] Invoice card/);
  const order = () => evaluate('[...route.children].map((li) => li.dataset.stop).join()');
  // As browser.rs drives it: the press, a short hold, then a step every frame or two.
  const dragAll = async (expr) => {
    let r = await evaluate(expr), gap = 200;
    while (r === 'more') { await pause(gap); gap = 25; r = await evaluate('window.__izukiPage.dragOn()'); }
    return r;
  };
  assert.match(await dragAll(`window.__izukiPage.drag(${mv(/Red stop/)}, ${mv(/Blue stop/)})`), /^ok/);
  assert.equal(await order(), 'red,blue,green', 'pointer drag puts the red stop before the blue one');
  assert.equal(await evaluate('window.__izukiPage.verify()'), 'ok', 'and the move is seen');
  assert.match(await dragAll(`window.__izukiPage.drag(${mv(/Invoice card/)}, "Done")`), /^ok/);
  assert.equal(await evaluate('card.parentElement.id'), 'done', 'drag-and-drop moves the card onto the column named by its words');
  assert.equal(await evaluate('window.__izukiPage.verify()'), 'ok');
  // Something else covers the place mid-drag (a banner, a pop-up): nothing is dropped on it.
  let r = await evaluate(`window.__izukiPage.drag(${mv(/Invoice card/)}, "To do")`);
  await evaluate(`document.body.insertAdjacentHTML('beforeend', '<div id=cover style="position:fixed;inset:0;background:#fff">Sale!</div>')`);
  while (r === 'more') r = await evaluate('window.__izukiPage.dragOn()');
  assert.match(r, /moved or is gone/, 'a covered place refuses the drop: ' + r);
  assert.equal(await evaluate('card.parentElement.id'), 'done', 'and the card stayed where it was');
  await evaluate('cover.remove()');
  assert.match(await evaluate(`window.__izukiPage.drag(${mv(/Green stop/)}, "Archive")`), /Nothing on the page says/);
  assert.match(await evaluate('window.__izukiPage.dragOn()'), /interrupted/, 'a refused drag leaves nothing half-done');
  // Resizing by a distance, with a handle the page draws with a resize pointer.
  const grip = mv(/\[draggable\] Resize notes/);
  const size = () => evaluate('panel.offsetWidth + "x" + panel.offsetHeight');
  assert.equal(await size(), '202x102');
  assert.equal(await dragAll(`window.__izukiPage.drag(${grip}, "right 120 down 40")`), 'ok 120 40 0 0', 'the handle moved as far as asked');
  assert.equal(await size(), '322x142', 'and the panel grew by that much');
  assert.match(await evaluate(`window.__izukiPage.drag(${grip}, "up 0")`), /how far/);
  // Clicking several ways: ctrl and shift to pick, double to open, right for the menu, hold for a long press.
  const opt = (name) => mv(new RegExp('\\[option\\] ' + name));
  const how = (n, w) => evaluate(`window.__izukiPage.clickWith(${n}, "${w}")`);
  assert.equal(await evaluate(`window.__izukiPage.click(${opt('a.txt')})`), 'ok');
  assert.equal(await how(opt('c.txt'), 'ctrl'), 'ok');
  assert.equal(await evaluate('picked.textContent'), 'Picked: a.txt, c.txt', 'ctrl adds to the selection');
  assert.equal(await evaluate('window.__izukiPage.verify()'), 'ok', 'and the pick is seen');
  assert.equal(await how(opt('d.txt'), 'shift'), 'ok');
  assert.equal(await evaluate('picked.textContent'), 'Picked: c.txt, d.txt', 'shift picks the range from the last one');
  assert.equal(await how(opt('b.txt'), 'double'), 'ok');
  assert.equal(await evaluate('picked.textContent'), 'Opened b.txt');
  assert.equal(await how(opt('a.txt'), 'right'), 'ok');
  assert.equal(await evaluate('menu.hidden'), false, 'a right click opens its menu');
  assert.match(await how(opt('a.txt'), 'gently'), /Say how to click/);
  assert.equal(await how(mv(/Hold to record/), 'hold'), 'hold');
  await pause(800);
  assert.equal(await evaluate('window.__izukiPage.release()'), 'ok');
  assert.equal(await evaluate('hold.textContent'), 'Recorded', 'a long press is held, then let go');
  assert.match(await evaluate('window.__izukiPage.release()'), /Nothing was held/);
  // Stopped while held: let go without the click.
  await evaluate('hold.textContent="Hold to record"');
  assert.equal(await how(mv(/Hold to record/), 'hold'), 'hold');
  assert.match(await evaluate('window.__izukiPage.release(true)'), /stopped while it was held/);
  assert.equal(await evaluate('hold.textContent'), 'Hold to record', 'a stopped hold is never let go as a click');
  assert.match(await evaluate(`window.__izukiPage.drag(${mv(/Green stop/)}, ${mv(/Green stop/)})`), /two different things/);
  assert.equal(await evaluate('window.__izukiPage.select(0, "nd-4821")'), 'ok');
  assert.equal(await evaluate('window.__izukiPage.selected()'), 'ND-4821', 'text is selected anywhere on the page, whatever its case');
  await pause(100);
  assert.equal(await evaluate('sel.textContent'), 'Selected: ND-4821', 'and the page sees the selection');
  assert.equal(await evaluate('window.__izukiPage.select(0, "ready for collection")'), 'ok');
  assert.equal(await evaluate('window.__izukiPage.selected()'), 'ready for collection', 'across a line break, as it reads');
  assert.equal(await evaluate(`window.__izukiPage.select(${mv(/Codes/)}, "beta")`), 'ok');
  assert.equal(await evaluate('window.__izukiPage.selected()'), 'beta', 'inside a field');
  assert.match(await evaluate('window.__izukiPage.select(0, "ZZ-0000")'), /isn't on the page/);
  // A drawing area (a canvas, a map) has nothing inside to list: it is
  // listed with its size and acted on at points from its top-left.
  const drawn = JSON.parse(await evaluate('window.__izukiPage.snapshot()')).items;
  const spot = (re) => Number((drawn.find((l) => re.test(l)) || assert.fail(`${re} isn't listed: ${drawn.join(' | ')}`)).split('.')[0]);
  assert(drawn.some((l) => /\[drawing area, 300\u00D7150, points from its top-left\] Sketch pad$/.test(l)), 'a canvas is listed with its size');
  assert.equal(await how(spot(/Sketch pad/), 'at 40 30'), 'ok');
  assert.deepEqual(await evaluate('cvLog.splice(0)'), ['down 40 30', 'up 40 30', 'click'], 'clicked at that point of the canvas');
  assert.match(await dragAll(`window.__izukiPage.drag(${spot(/Sketch pad/)}, "from 10 10 to 200 120")`), /^ok/);
  const stroke = await evaluate('cvLog.splice(0)');
  assert.deepEqual([stroke[0], stroke.at(-1)], ['down 10 10', 'up 200 120'], 'a stroke from one point to the other');
  // Something covers the end of the stroke mid-way: it is let go, not finished on the cover.
  r = await evaluate(`window.__izukiPage.drag(${spot(/Sketch pad/)}, "from 10 10 to 200 120")`);
  await evaluate(`document.body.insertAdjacentHTML('beforeend', '<div id=cover style="position:fixed;inset:0;background:#fff">Sale!</div>')`);
  while (r === 'more') r = await evaluate('window.__izukiPage.dragOn()');
  assert.match(r, /moved or is gone/, 'a covered drawing area refuses the end of the stroke: ' + r);
  assert(!(await evaluate('cvLog.splice(0)')).some((l) => /^up /.test(l)), 'and nothing was let go on it');
  await evaluate('cover.remove()');
  // A drag that changes nothing reads as nothing.
  assert.match(await dragAll(`window.__izukiPage.drag(${spot(/Sketch pad/)}, "right 1")`), /^ok/);
  await evaluate('cvLog.splice(0)');
  assert.equal(await evaluate('window.__izukiPage.verify()'), 'unchanged', 'a drag of nothing is not the page changing');
  assert.match(await how(spot(/Sketch pad/), 'at 400 10'), /outside it: it is 300\u00D7150/, 'a point off the canvas is refused, not clamped');
  assert.equal(await how(spot(/Depot map/), 'at 160 70'), 'ok');
  assert.deepEqual(await evaluate('cvLog.splice(0)'), ['pin'], 'at a point, the part of it that is there gets the click');
  // The phone runs the PC's missions: each state has its own buttons, and each sends what it says.
  await navigate('/docs/app/', '!!window.IzukiTouch');
  await evaluate("IzukiTouch.open(location.origin + '/pc/', { pass: 'test-pass' })");
  for (let i = 0; i < 50 && !(await evaluate("document.querySelectorAll('.izt .ms .m').length === 4")); i++) await pause(100);
  const row = (text) => `[...document.querySelectorAll('.izt .ms .m')].find((m) => m.innerText.includes(${JSON.stringify(text)}))`;
  const buttons = async (text) => JSON.parse(await evaluate(`JSON.stringify([...${row(text)}.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || b.textContent))`));
  assert.deepEqual(await buttons('Book the van'), ['Cancel this mission'], 'a running mission can only be cancelled');
  assert.deepEqual(await buttons('Check the depot hours'), ['Do this one first', 'Pause this mission', 'Remove this mission']);
  assert.deepEqual(await buttons('Send the invoice'), ['Resume this mission', 'Remove this mission']);
  assert.match((await buttons('Read the timetable')).join(), /Try again/, 'a finished one is tried again, not cancelled');
  assert.match(await evaluate(`${row('Send the invoice')}.innerText`), /Paused/);
  const tap = async (text, label) => { await evaluate(`${row(text)}.querySelector('[aria-label="${label}"]').click()`); await pause(150); return pcAsked.at(-1); };
  assert.deepEqual(await tap('Book the van', 'Cancel this mission'), { op: 'cancel', id: 'run' });
  assert.deepEqual(await tap('Check the depot hours', 'Do this one first'), { op: 'first', id: 'wait' });
  assert.deepEqual(await tap('Check the depot hours', 'Pause this mission'), { op: 'pause', id: 'wait' });
  assert.deepEqual(await tap('Send the invoice', 'Resume this mission'), { op: 'resume', id: 'held' });
  assert.equal(pcAsked.length, 4, 'one request per tap');
  await evaluate('IzukiTouch.close()');
  console.log('Phone missions: cancel, first, pause and resume show for the right states and send what they say.');
  console.log('Browser: drag to reorder after a hold, drag-and-drop onto a named column, resize by a distance, ctrl/shift/double/right/hold clicks and text selection pass.');
  await navigate('/fixture', '!!window.__izukiPage');
  assert.equal(JSON.parse(await evaluate('window.__izukiPage.video("slow")')).rate, 0.75);
  assert.equal(JSON.parse(await evaluate('window.__izukiPage.video("pause")')).paused, true);
  const oldVideo = JSON.parse(await evaluate('window.__izukiPage.video("read")'));
  assert(oldVideo.bounds.w > 0 && oldVideo.bounds.h > 0, 'video bounds missing');
  await evaluate('document.querySelector("video").replaceWith(document.querySelector("video").cloneNode())');
  assert.match(JSON.parse(await evaluate(`window.__izukiPage.video('play', ${JSON.stringify(oldVideo.videoId)})`)).error, /video changed/i);
  await evaluate('document.querySelector("video").volume=.8; window.__izukiPage.duckMedia(true); window.__izukiPage.duckMedia(true)');
  assert(Math.abs(await evaluate('document.querySelector("video").volume') - .16) < .0001, 'duck heartbeat compounded volume');
  await evaluate('window.__izukiPage.duckMedia(false)');
  assert.equal(await evaluate('document.querySelector("video").volume'), .8, 'original volume not restored');
  await evaluate('window.__izukiPage.duckMedia(true); document.querySelector("video").volume=.4; window.__izukiPage.duckMedia(false)');
  assert.equal(await evaluate('document.querySelector("video").volume'), .4, 'user volume adjustment was overwritten');
  console.log('Browser: private fields, stale targets, one submission, no toolbar in the page and video controls pass.');
  await evaluate(`(async () => {
    const { drawWaterOrb } = await import('/docs/app/water-orb.js');
    document.body.innerHTML = '<main style="display:flex;gap:24px;padding:30px;background:#333"><canvas width="320" height="320" style="background:#0c141d"></canvas><canvas width="320" height="320" style="background:#e9eef1"></canvas></main>';
    for (const c of document.querySelectorAll('canvas')) drawWaterOrb(c.getContext('2d'), 320, 1.8, .35, .15, true);
  })()`);
  assert(await evaluate('document.querySelector("canvas").getContext("2d").getImageData(160,160,1,1).data[3] < 60'), 'water centre is too opaque');
  const preview = await call('Page.captureScreenshot', { format: 'png' });
  const previewPath = path.join(os.tmpdir(), 'izuki-water-preview.png');
  fs.writeFileSync(previewPath, Buffer.from(preview.data, 'base64'));
  console.log('Water preview: ' + previewPath);
  await call('Emulation.setDeviceMetricsOverride', {width:1000,height:700,deviceScaleFactor:1,mobile:false});
  const materials = await evaluate(`(async()=>{
    const water=await import('/docs/app/water-orb.js'), looks=await import('/docs/app/orb-materials.js'), motion=await import('/docs/app/orb-motion.js');
    document.body.innerHTML='<main style="display:flex;flex-wrap:wrap;background:#0c141d;padding:20px;color:white">'+['Fluid / voice','Star crystal','Tidal pearl'].map(t=>'<section><h3>'+t+'</h3><canvas width="280" height="280"></canvas></section>').join('')+'</main>';
    const canvases=[...document.querySelectorAll('canvas')],s=motion.createOrbMotion();
    for(let i=0;i<90;i++)motion.stepOrbMotion(s,1/60,.85,'speaking');
    water.drawWaterOrb(canvases[0].getContext('2d'),280,1,.8,0,false,s);
    looks.drawConstellationOrb(canvases[1].getContext('2d'),280,1,.8);
    looks.drawRippleOrb(canvases[2].getContext('2d'),280,1,.8);
    return canvases.map(c=>{const d=c.getContext('2d').getImageData(0,0,280,280).data;return d.filter((v,i)=>i%4===3&&v>20).length});
  })()`);
  assert(materials.every(n=>n>1500),'premium materials failed to render');
  fs.writeFileSync(path.join(os.tmpdir(),'izuki-orb-materials.png'),Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
  await navigate('/docs/app/', '!!window.izukiApps && !!document.getElementById("open-settings")');
  assert(await evaluate('!!document.getElementById("go-home") && !!document.getElementById("new-chat")'), 'phone home/new-chat controls missing');
  await evaluate('localStorage.setItem("izuki.history", JSON.stringify([{role:"user",text:"Keep this conversation"},{role:"model",text:"I will."}]))');
  await navigate('/docs/app/', '!!document.body && document.body.innerText.includes("Keep this conversation")');
  await evaluate('document.getElementById("go-home").click()');
  assert(await evaluate('document.body.innerText.includes("Resume your last chat")'), 'home did not preserve the active chat');
  await evaluate('document.getElementById("new-chat").click()');
  assert(!await evaluate('document.body.innerText.includes("Resume your last chat")'), 'new chat did not clear the active chat');
  await evaluate('document.getElementById("open-settings").click()');
  for (const style of ['liquid', 'ferrofluid', 'ripple', 'constellation']) {
    await evaluate(`document.getElementById('orb-style').value='${style}';document.getElementById('orb-style').dispatchEvent(new Event('change'))`);
    assert.equal(await evaluate('localStorage.getItem("izuki.orbStyle")'), style);
  }
  // A 3D face: the picker shows the faces and the customise panel.
  await evaluate(`document.getElementById('orb-style').value='model:holo-female';document.getElementById('orb-style').dispatchEvent(new Event('change'))`);
  assert.equal(await evaluate('localStorage.getItem("izuki.orbStyle")'), 'model:holo-female');
  for (let i = 0; i < 120 && !(await evaluate('document.querySelectorAll("#face-grid .face-tile").length >= 5')); i++) await pause(250);
  assert(await evaluate('document.querySelectorAll("#face-grid .face-tile").length >= 5'), '3D face grid did not appear');
  assert(await evaluate('!document.getElementById("face-tune").hidden'), 'face customise panel did not appear');
  await evaluate(`document.getElementById('orb-style').value='liquid';document.getElementById('orb-style').dispatchEvent(new Event('change'))`);
  assert(await evaluate('!!document.getElementById("apps-refresh")'));
  // Phone settings fold their later sections. Open the real heading first;
  // scrolling a display:none preview cannot render it.
  await evaluate(`(()=>{const section=document.getElementById('orb-preview').closest('section');const head=section.querySelector('.fold-head');if(head?.getAttribute('aria-expanded')==='false')head.click();})()`);
  assert(await evaluate('document.getElementById("orb-preview").checkVisibility()'), 'opening the orb section should reveal its preview');
  await evaluate('document.getElementById("orb-preview").scrollIntoView({block:"center"})');
  await pause(250);
  assert(await evaluate('document.getElementById("orb-preview").getContext("2d").getImageData(0,0,100,100).data.some((v,i)=>i%4===3&&v>0)'), 'visible Orb Studio should render');
  await evaluate('document.getElementById("orb-response").value="0.7";document.getElementById("orb-response").dispatchEvent(new Event("input"))');
  assert.equal(await evaluate('localStorage.getItem("izuki.orbResponse")'),'0.7');
  await evaluate('document.getElementById("orb-surface").click()');
  assert(await evaluate('document.getElementById("orb-studio").classList.contains("light")'));
  await call('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:false});
  await evaluate('document.getElementById("orb-studio").scrollIntoView({block:"center"})');
  await pause(250);
  assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'Orb Studio must fit a phone');
  fs.writeFileSync(path.join(os.tmpdir(),'izuki-orb-studio-phone.png'),Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
  assert.deepEqual(errors, [], 'browser JavaScript errors');
  console.log('Phone: home/new chat, settings, four orb preferences and account controls pass without JavaScript exceptions.');
  // The chat's own waveform, driven by measured events (no microphone needed):
  // it must open out of the composer, draw real ink, follow the level, decay in
  // silence and close again. ?audio-debug exposes the same state a device would.
  for (const [width, height] of [[390, 844], [320, 720]]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
    await navigate('/docs/app/?audio-debug', '!!window.__izukiAudioDebug && !!document.getElementById("chat-wave")');
    const rest = await evaluate(`(() => { const w=document.getElementById('chat-wave'); const r=w.getBoundingClientRect(); return { height:r.height, live:w.classList.contains('live'), overflow:document.documentElement.scrollWidth>innerWidth+1 }; })()`);
    assert.equal(rest.height, 0, 'the chat waveform must be closed at rest at ' + width);
    assert(!rest.live && !rest.overflow, 'resting chat waveform or layout is wrong at ' + width + ': ' + JSON.stringify(rest));
    await evaluate(`(() => { const d=window.__izukiAudioDebug; d.setOrb('listening'); for (let i=0;i<8;i++) d.level(0.18+i*0.08,'mic'); })()`);
    await pause(450);
    const live = await evaluate(`(() => {
      const d=window.__izukiAudioDebug, s=d.state(), w=document.getElementById('chat-wave');
      const c=document.getElementById('chat-wave-canvas'), px=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      let ink=0; for (let i=3;i<px.length;i+=4) if (px[i]>8) ink++;
      const cr=w.getBoundingClientRect(), form=document.getElementById('form').getBoundingClientRect();
      return { live:w.classList.contains('live'), height:cr.height, ink, level:s.level, frames:s.frames, events:s.events.mic, dpr:Math.min(2,devicePixelRatio||1), ribbons:s.ribbons, overflow:document.documentElement.scrollWidth>innerWidth+1, aboveComposer:cr.bottom<=form.top+1, width:cr.width };
    })()`);
    assert(live.live && live.height >= 24 && live.width > 200, 'chat waveform did not open at ' + width + ': ' + JSON.stringify(live));
    assert(live.ink > 200, 'chat waveform drew no ink at ' + width + ': ' + JSON.stringify(live));
    assert(live.level > 0.15 && live.events >= 8 && live.frames > 0, 'chat waveform does not follow measured events at ' + width + ': ' + JSON.stringify(live));
    assert(live.ribbons.some(r => r.w > 0 && r.h > 0 && r.dpr > 1), 'chat wave canvas is not DPR-sharp at ' + width + ': ' + JSON.stringify(live.ribbons));
    assert(live.ribbons.some(r => r.look === 'flow'), 'chat waveform uses the voice flow at ' + width + ': ' + JSON.stringify(live.ribbons));
    assert(!live.overflow && live.aboveComposer, 'chat waveform breaks the phone layout at ' + width + ': ' + JSON.stringify(live));
    await evaluate(`(() => { const d=window.__izukiAudioDebug; for (let i=0;i<48;i++) d.level(0,'mic'); })()`);
    await pause(1400);
    const quiet = await evaluate('window.__izukiAudioDebug.state().level');
    assert(quiet < 0.08, 'silence still shows sound at ' + width + ': ' + quiet);
    await evaluate(`(() => { const d=window.__izukiAudioDebug; d.setOrb('speaking'); for (let i=0;i<10;i++) d.level(0.55+i*0.03,'voice'); })()`);
    await pause(350);
    const speaking = await evaluate(`(() => { const s=window.__izukiAudioDebug.state(); return { voice:s.voice, level:s.level, events:s.events.voice, source:s.source }; })()`);
    assert(speaking.voice > 0.5 && speaking.level > 0.15 && speaking.source === 'voice', 'Izuki\'s voice does not move the chat waveform at ' + width + ': ' + JSON.stringify(speaking));
    await evaluate(`window.__izukiAudioDebug.setOrb('')`);
    await pause(420);
    const closed = await evaluate(`(() => { const w=document.getElementById('chat-wave'); return { height:w.getBoundingClientRect().height, opacity:getComputedStyle(w).opacity, live:w.classList.contains('live') }; })()`);
    assert(!closed.live && (closed.height === 0 || closed.opacity === '0'), 'the chat waveform stayed open after the turn at ' + width + ': ' + JSON.stringify(closed));
  }
  console.log('Phone chat waveform: opens out of the composer, draws measured ink, follows mic and voice, decays to silence and closes at 390 and 320.');
  // A short screen (landscape, or a phone with the keyboard up) keeps the
  // call's listening flow small, so the stop key and the button row stay on
  // screen while the mic listens.
  for (const [width, height, maxFlow] of [[844, 390, 24], [640, 320, 24], [320, 568, 40]]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
    await navigate('/docs/app/?audio-debug', '!!window.__izukiAudioDebug && !!document.getElementById("live")');
    await evaluate(`(() => { const live = document.getElementById('live'); live.hidden = false; const d = window.__izukiAudioDebug; d.setOrb('listening'); for (let i = 0; i < 10; i++) d.level(0.35 + (i % 5) * 0.1, 'mic'); })()`);
    await pause(450);
    const shortCall = await evaluate(`(() => { const orb = document.getElementById('live-orb').getBoundingClientRect(); const wave = document.querySelector('.live-wave').getBoundingClientRect(); const buttons = [...document.querySelectorAll('.live-bar .round')].map((b) => b.getBoundingClientRect()); return { orb: Math.round(orb.height), waveH: Math.round(wave.height), waveW: Math.round(wave.width), buttonsIn: buttons.every((r) => r.top >= -0.5 && r.bottom <= innerHeight + 0.5 && r.left >= -0.5 && r.right <= innerWidth + 0.5), overflow: document.documentElement.scrollWidth > innerWidth + 1 }; })()`);
    assert(shortCall.waveH <= maxFlow, 'the listening flow stays small on a short screen ' + width + 'x' + height + ': ' + JSON.stringify(shortCall));
    assert(shortCall.buttonsIn && !shortCall.overflow, 'the listening call fits the screen at ' + width + 'x' + height + ': ' + JSON.stringify(shortCall));
    await evaluate(`window.__izukiAudioDebug.setOrb('')`);
  }
  console.log('Phone call listening on short screens: the flow stays small and the button row fits at 844x390, 640x320 and 320x568.');
  const nativeMock = await call('Page.addScriptToEvaluateOnNewDocument', { source: `window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>"ios",Plugins:{IzukiDevice:{takeLaunchPrompt:async()=>({prompt:"A draft from Siri"}),haptic:async()=>({done:true})}}};` });
  await navigate('/docs/app/', 'document.getElementById("text")?.value === "A draft from Siri"');
  await evaluate('document.getElementById("open-settings").click()');
  assert(await evaluate('document.getElementById("native-controls").hidden && !document.getElementById("native-device").hidden && document.getElementById("web-install").hidden'), 'iPhone must not show Android controls or PWA installation');
  assert.equal(await evaluate('document.getElementById("siri-url").textContent'), 'izuki://ask?q=');
  await evaluate('document.getElementById("test-haptic").click()');
  await pause(100);
  assert(await evaluate('document.getElementById("native-feedback").textContent.startsWith("Tap sent")'));
  await evaluate('document.getElementById("close-settings").click()');
  for (const width of [320, 390, 768, 1024]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: false });
    await pause(150);
    assert(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), 'phone layout overflow at ' + width);
    assert(await evaluate('[...document.querySelectorAll("header button")].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})'), 'phone toolbar overflow at ' + width);
  }
  fs.writeFileSync(path.join(os.tmpdir(), 'izuki-phone-glass-preview.png'), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  for (const phoneOS of ['ios', 'android']) {
    await navigate('/docs/app/?os=' + phoneOS, '!!document.getElementById("open-settings")');
    for (const width of [320, 390, 768, 1024]) {
      await call('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: false });
      await pause(150);
      const toolbar = await evaluate(`(() => {
        const rects = [...document.querySelectorAll('header .tools > button')].map(b => b.getBoundingClientRect());
        return {
          fits: rects.length === 6 && rects.every(r => r.left >= 0 && r.right <= innerWidth),
          touchable: rects.every(r => r.width >= 44 && r.height >= 44),
          iconsVisible: [...document.querySelectorAll('header .tools > button svg')].every(svg => svg.getBoundingClientRect().width >= 17),
          separate: rects.every((r, i) => rects.slice(i + 1).every(s => r.right <= s.left || s.right <= r.left || r.bottom <= s.top || s.bottom <= r.top)),
          commands: ['go-drive', 'go-remote', 'go-lecture', 'go-touch'].every(id => !!document.querySelector('#tools-sheet #' + id)),
          more: !!document.getElementById('more-tools'),
          sizes: rects.map(r => r.width.toFixed(1) + 'x' + r.height.toFixed(1)),
          iconWidths: [...document.querySelectorAll('header .tools > button svg')].map(svg => svg.getBoundingClientRect().width.toFixed(1))
        };
      })()`);
      assert(toolbar.fits && toolbar.touchable && toolbar.iconsVisible && toolbar.separate && toolbar.commands && toolbar.more, phoneOS + ' toolbar must fit with separate touch targets and reachable commands at ' + width + ': ' + JSON.stringify(toolbar));
      fs.writeFileSync(path.join(os.tmpdir(), 'izuki-toolbar-' + phoneOS + '-' + width + '.png'), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    }
    fs.writeFileSync(path.join(os.tmpdir(), 'izuki-toolbar-' + phoneOS + '.png'), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  }
  console.log('Phone toolbar: six controls and the four Command Centre actions fit iOS and Android at 320, 390, 768 and 1024 with separate 44px touch targets.');
  await call('Page.removeScriptToEvaluateOnNewDocument', { identifier: nativeMock.identifier });
  await navigate('/dist/index.html', '!!document.querySelector(".izk-finder-trigger")');
  assert(await evaluate('(() => { const bar=document.getElementById("draw-command");return !!bar && !bar.closest("main") && bar.getBoundingClientRect().top<innerHeight*0.4; })()'), 'the Draw command bar must stay in the header, at the top — not scroll away with the page');
  await evaluate('document.querySelector(".izk-finder-trigger").click()');
  await evaluate(`const input=document.querySelector('.izk-finder input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'screen');input.dispatchEvent(new Event('input',{bubbles:true}));`);
  await pause(150);
  assert(await evaluate('document.querySelector(".izk-finder-results").textContent.includes("Screen control")'));
  await evaluate('[...document.querySelectorAll(".izk-finder-results button")].find(b=>b.textContent.startsWith("Screen control")).click()');
  // The settings tab loads lazily: wait for it (a busy PC can take a few seconds).
  let focused = '';
  for (let i = 0; i < 60 && focused !== 'settings-execution'; i++) { await pause(100); focused = await evaluate('document.activeElement.id'); }
  assert.equal(focused, 'settings-execution', 'feature finder must navigate and focus the section');
  // Sections stay compact, but finding a setting must reveal its controls.
  const sectionToggle = (id) => `document.querySelector('#${id} > div [data-izk-section-toggle]')`;
  const expanded = async (id) => evaluate(`${sectionToggle(id)}?.getAttribute('aria-expanded')`);
  assert.equal(await expanded('settings-execution'), 'true', 'finder left the destination closed');
  assert.equal(await expanded('settings-brain'), 'false', 'new sections should start compact');
  assert(await evaluate(`[...document.querySelectorAll('[data-izk-section-scope] [data-izk-section]')].every(el=>el.hasAttribute('data-izk-foldable'))`), 'every Settings card should fold');
  await evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent==='Expand all').click()`);
  assert(await evaluate(`[...document.querySelectorAll('[data-izk-section-toggle]')].every(b=>b.getAttribute('aria-expanded')==='true')`), 'Expand all missed a section');
  await evaluate(`window.settingsDraft=document.querySelector('#settings-brain input');[...document.querySelectorAll('button')].find(b=>b.textContent==='Collapse all').click()`);
  assert(await evaluate(`[...document.querySelectorAll('[data-izk-section-toggle]')].every(b=>b.getAttribute('aria-expanded')==='false')`), 'Collapse all missed a section');
  const compactHeight = await evaluate('document.querySelector("main").scrollHeight');
  await evaluate(`${sectionToggle('settings-brain')}.click()`);
  assert(await evaluate(`window.settingsDraft===document.querySelector('#settings-brain input')`), 'folding replaced the form and lost its draft');
  assert.equal(await evaluate(`localStorage.getItem('izk.fold.settings-brain')`), '0', 'open choice was not saved');
  await evaluate(`${sectionToggle('settings-brain')}.focus()`);
  await call('Input.dispatchKeyEvent', {type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13,text:'\r'});
  await call('Input.dispatchKeyEvent', {type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
  assert.equal(await expanded('settings-brain'), 'false', 'keyboard could not close a section');
  assert.equal(await evaluate(`localStorage.getItem('izk.fold.settings-brain')`), '1', 'closed choice was not saved');
  // Search finds words inside closed, nested sections and restores choices.
  await evaluate(`(()=>{const input=document.querySelector('[aria-label="Search settings"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'liquid glass');input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await pause(150);
  assert(await evaluate(`document.getElementById('settings-orbs').checkVisibility()`), 'closed orb settings disappeared from search');
  assert.equal(await expanded('settings-look'), 'true', 'search did not open the matching parent');
  assert.equal(await evaluate(`localStorage.getItem('izk.fold.settings-look')`), '1', 'search changed saved folding choices');
  await evaluate(`document.querySelector('[aria-label="Clear the search"]').click()`);
  await pause(100);
  assert.equal(await expanded('settings-look'), 'false', 'clearing search did not restore folding');
  await evaluate(`[...document.querySelectorAll('.izk-jumpbar button')].find(b=>b.textContent.trim().endsWith('Glow')).click()`);
  assert.equal(await expanded('settings-glow'), 'true', 'jump did not open a nested section');
  assert.equal(await expanded('settings-look'), 'true', 'jump did not open the parent');
  await evaluate(`[...document.querySelectorAll('.izk-jumpbar button')].find(b=>b.textContent.trim().endsWith('Phone')).click()`);
  assert.equal(await evaluate(`document.querySelector('#settings-phone [data-izk-section-toggle]').getAttribute('aria-expanded')`), 'true', 'wrapper jump did not open its card');
  await evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent==='Expand all').click()`);
  assert(await evaluate('document.querySelector("main").scrollHeight') > compactHeight * 2, 'folding did not reduce scrolling');
  await evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent==='Collapse all').click()`);
  assert.deepEqual(errors, [], 'settings JavaScript errors');
  console.log('Settings: every card folds; keyboard, saved choices, draft identity, expand/collapse all, nested search and jumps pass.');
  await evaluate('window.dispatchEvent(new KeyboardEvent("keydown",{key:"k",ctrlKey:true,bubbles:true}))');
  assert(await evaluate('document.querySelector(".izk-finder").open'), 'Ctrl+K should open the finder');
  fs.writeFileSync(path.join(os.tmpdir(), 'izuki-desktop-glass-preview.png'), Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  console.log('Native iPhone settings, Siri draft, small-phone glass layout and desktop feature finder pass.');
  await navigate('/docs/', 'document.readyState === "complete" && !!document.getElementById("features")');
  assert(await evaluate('document.getElementById("features").textContent.includes("Two ways to take control")'));
  assert(await evaluate('[...document.querySelectorAll("a.dl")].every(a => a.href.endsWith("/releases/latest/download/Izuki-Setup.exe"))'));
  assert(await evaluate('!!document.getElementById("wake-demo")'), 'phone wake preview missing');
  await evaluate('document.querySelector("[data-wake=\\"locked\\"]").click()');
  await pause(800);
  assert.equal(await evaluate('document.getElementById("wake-demo-status").textContent'), 'LOCKED', 'wake preview did not show the lock hand-off');
  await pause(1200);
  assert.equal(await evaluate('document.getElementById("wake-demo-status").textContent'), 'UNLOCKED', 'wake preview did not continue after unlock');
  assert(await evaluate('document.getElementById("wake-demo-lock").hidden'), 'lock overlay stayed after unlock');
  console.log('Website: phone wake preview shows the lock-screen hand-off.');
  for (const width of [390, 1280]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: false });
    await pause(300);
    const layout = await evaluate('({ scrollWidth: document.documentElement.scrollWidth, innerWidth, offenders: [...document.querySelectorAll("body *")].map(el => { const r = el.getBoundingClientRect(); return { tag: el.tagName, id: el.id, className: String(el.className), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), overflow: getComputedStyle(el).overflowX }; }).filter(x => x.right > innerWidth + 1 || x.left < -1).slice(0, 12) })');
    assert(layout.scrollWidth <= layout.innerWidth + 1, 'landing page horizontal overflow at ' + width + ': ' + JSON.stringify(layout));

    // The public demo is local: every result says preview/simulation, the
    // composer is labelled and submits from the keyboard, and nothing is written.
    await navigate('/docs/', 'document.readyState === "complete" && !!document.getElementById("features")');
    await evaluate('document.getElementById("play-form").scrollIntoView({ block: "center", behavior: "instant" })');
    await pause(400);
    const copy = await evaluate(`(() => {
      const input = document.getElementById("play-in");
      const label = input && document.querySelector('label[for="play-in"]');
      const form = document.getElementById("play-form");
      const button = form && form.querySelector('button[type="submit"]');
      const noteId = input && input.getAttribute("aria-describedby");
      const notes = noteId ? [...document.querySelectorAll("[id]")].filter((el) => el.id === noteId) : [];
      const note = notes[0] || null;
      const shown = (el) => {
        if (!el) return false;
        const r = el.getBoundingClientRect(), s = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= -1 && r.right <= innerWidth + 1 && s.display !== "none" && s.visibility !== "hidden";
      };
      const demo = document.getElementById("demo");
      const screen = document.getElementById("screen");
      return {
        label: label && label.textContent.trim(),
        labelShown: shown(label),
        labelFor: label && label.htmlFor,
        labelControl: !!(label && label.control === input),
        button: button && button.textContent.trim(),
        buttonShown: shown(button),
        noteId: noteId || "",
        noteMatches: notes.length,
        noteShown: shown(note),
        noteText: note && note.textContent.trim(),
        describedBy: !!input && (input.getAttribute("aria-describedby") || "").split(/\\s+/).includes(noteId),
        inputAriaLabel: input && input.getAttribute("aria-label"),
        demoKicker: demo && demo.querySelector(".kicker") ? demo.querySelector(".kicker").textContent.trim() : "",
        demoSub: demo && demo.querySelector(".sub") ? demo.querySelector(".sub").textContent.trim() : "",
        screenLabel: screen && screen.getAttribute("aria-label"),
        formFits: !!form && form.scrollWidth <= form.clientWidth + 1
      };
    })()`);
    assert.equal(copy.label, "Sample request", "composer label at " + width);
    assert(copy.labelShown && copy.labelFor === "play-in" && copy.labelControl, "composer label is not a visible label for the input at " + width);
    assert.equal(copy.button, "Run example", "composer button at " + width);
    assert(copy.buttonShown, "Run example button not visible at " + width);
    assert(copy.noteId && copy.noteMatches === 1 && copy.noteShown && copy.describedBy && /no reminders or events are created/i.test(copy.noteText), "visible composer note is missing or not linked at " + width + ": " + JSON.stringify(copy));
    assert.equal(copy.inputAriaLabel, null, "input aria-label overrides the Sample request label at " + width);
    assert(/simulation/i.test(copy.demoSub) && /simulation/i.test(copy.screenLabel || ""), "scroll/YouTube demo is not called a simulation at " + width + ": " + JSON.stringify(copy));
    assert(copy.formFits, "composer form overflows at " + width);

    const before = await evaluate(`(() => {
      window.__demoCalls = [];
      const origFetch = window.fetch;
      window.fetch = (...a) => { window.__demoCalls.push({ kind: "fetch", url: String(a[0]), method: (a[1] && a[1].method) || "GET" }); return origFetch(...a); };
      const open = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function (method, url, ...rest) { window.__demoCalls.push({ kind: "xhr", url: String(url), method }); return open.call(this, method, url, ...rest); };
      if (navigator.sendBeacon) { const beacon = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = (...a) => { window.__demoCalls.push({ kind: "beacon", url: String(a[0]), method: "POST" }); return beacon(...a); }; }
      return JSON.stringify({ storage: { local: Object.entries(localStorage), session: Object.entries(sessionStorage), cookie: document.cookie }, href: location.href });
    })()`);
    const demoState = () => evaluate(`(() => {
      const done = document.getElementById("play-done");
      return {
        doneOn: done.classList.contains("on"),
        done: done.textContent,
        input: document.getElementById("play-in").value,
        replies: [...document.querySelectorAll("#play-log .bubble.iz")].map((b) => b.textContent),
        sent: [...document.querySelectorAll("#play-log .bubble.you")].map((b) => b.textContent)
      };
    })()`);
    const submit = async (text, expected) => {
      await evaluate('document.getElementById("play-in").focus()');
      await call('Input.insertText', { text });
      await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, text: '\r' });
      await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });
      for (let i = 0; i < 120; i++) {
        const now = await demoState();
        if (now.doneOn && now.done === expected) return now;
        await pause(100);
      }
      throw new Error("demo did not finish " + expected + " at " + width + ": " + JSON.stringify(await demoState()));
    };

    const rem = await submit("Remind me in 20 minutes to stretch", "Reminder preview");
    assert(rem.sent.includes("Remind me in 20 minutes to stretch"), "keyboard did not send the reminder request at " + width);
    assert.equal(rem.input, "", "reminder request did not clear the input at " + width);
    assert(/no reminder was scheduled/i.test(rem.replies.at(-1) || ""), "reminder preview does not say no reminder was scheduled at " + width + ": " + rem.replies.at(-1));
    const cal = await submit("Block those times", "Calendar preview");
    assert(cal.sent.includes("Block those times"), "keyboard did not send the calendar request at " + width);
    assert(/nothing was added/i.test(cal.replies.at(-1) || ""), "calendar preview does not say nothing was added at " + width + ": " + cal.replies.at(-1));

    const after = JSON.parse(await evaluate(`JSON.stringify({ calls: window.__demoCalls, storage: { local: Object.entries(localStorage), session: Object.entries(sessionStorage), cookie: document.cookie }, href: location.href })`));
    const prior = JSON.parse(before);
    assert.deepEqual(after.calls, [], "demo made a network request at " + width + ": " + JSON.stringify(after.calls));
    assert.equal(JSON.stringify(after.storage), JSON.stringify(prior.storage), "demo wrote storage or cookies at " + width);
    assert.equal(after.href, prior.href, "demo navigated at " + width);
    console.log("Website demo at " + width + "px: labels, keyboard submission, preview responses and no writes pass.");
  }
  assert.deepEqual(errors, [], 'landing page JavaScript errors');
  console.log('Website: updated feature cards, download links, local demo and mobile/desktop widths pass.');
})().catch((e) => { console.error(e); process.exitCode = 1; }).finally(async () => {
  ws?.close();
  await closeTestBrowser(browser, profile);
  server?.closeAllConnections(); server?.close();
  // Only our freshly generated, empty-credential test profile is eligible.
  if (profile && path.resolve(profile).startsWith(path.join(os.tmpdir(), 'izuki-browser-check-'))) {
    await pause(500);
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 }); } catch { console.log('Test profile retained at ' + profile); }
  }
});
