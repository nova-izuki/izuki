// Offline browser regression of the actual homepage. Fresh profile, mocked
// clipboard, and no third-party requests. Does not touch a user's clipboard.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { closeTestBrowser } = require('./browser-cleanup.cjs');
const root = path.resolve(__dirname, '..');
const docs = path.join(root, 'docs');
const edge = process.env.IZUKI_TEST_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const pause = ms => new Promise(r => setTimeout(r, ms));
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.mp4':'video/mp4'};
let browser, server, ws, profile;
// Frame the shelf itself, not its section heading. Earlier page content may
// still settle after changing emulated width, so require stable in-view bounds.
async function positionPreview(evaluate, pause, attempts=20) {
  let last, bounds;
  for (let i=0;i<attempts;i++) {
    bounds=await evaluate("(()=>{const r=document.querySelector('[data-starter]').getBoundingClientRect(); return {top:r.top,bottom:r.bottom,height:innerHeight}})()");
    const fits=bounds.top>=70&&bounds.bottom<=bounds.height;
    if(fits&&last&&Math.abs(last.top-bounds.top)<1&&Math.abs(last.bottom-bounds.bottom)<1&&last.height===bounds.height) return bounds;
    last=fits?bounds:null;
    if(!fits) await evaluate("(()=>{const r=document.querySelector('[data-starter]').getBoundingClientRect();scrollBy({top:r.top-Math.max(70,(innerHeight-r.height)/2),behavior:'instant'});})()");
    await pause(100);
  }
  assert.fail('preview not visible or stable: '+JSON.stringify(bounds));
}
(async () => {
  server = http.createServer((req,res) => {
    let file;
    try {
      file = path.resolve(docs, '.'+decodeURIComponent(new URL(req.url,'http://local').pathname));
      if (file !== docs && !file.startsWith(docs+path.sep)) { res.writeHead(403).end(); return; }
      if (fs.statSync(file).isDirectory()) file = path.join(file,'index.html');
      if (!fs.statSync(file).isFile()) throw Error('Not a file');
      res.writeHead(200,{'content-type':mime[path.extname(file)] || 'application/octet-stream'});
      fs.createReadStream(file).pipe(res);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(r => server.listen(0,'127.0.0.1',r));
  const origin = 'http://127.0.0.1:'+server.address().port;
  fs.mkdirSync(path.join(root,'.work'),{recursive:true});
  profile = fs.mkdtempSync(path.join(root,'.work','starter-browser-'));
  browser = spawn(edge,['--headless=new','--disable-gpu','--disable-extensions','--disable-background-networking','--no-first-run','--no-default-browser-check','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
  const portFile = path.join(profile,'DevToolsActivePort');
  for(let i=0;i<150&&!fs.existsSync(portFile);i++) await pause(200);
  assert(fs.existsSync(portFile),'Edge did not start');
  const port=fs.readFileSync(portFile,'utf8').split('\n')[0].trim();
  const page = await (await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'})).json();
  ws=new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
  const pending=new Map(); let seq=0;
  const call=(method,params={})=>new Promise((resolve,reject)=>{
    const id=++seq,t=setTimeout(()=>{pending.delete(id);reject(Error(method+' timed out'));},30000);
    pending.set(id,m=>{clearTimeout(t);m.error?reject(Error(m.error.message)):resolve(m.result);});
    ws.send(JSON.stringify({id,method,params}));
  });
  ws.onmessage=e=>{
    const m=JSON.parse(String(e.data));
    if(m.method==='Fetch.requestPaused') {
      const {requestId,request}=m.params;
      const local=request.url.startsWith(origin+'/') || request.url.startsWith('data:') || request.url.startsWith('blob:');
      void call(local?'Fetch.continueRequest':'Fetch.failRequest',local?{requestId}:{requestId,errorReason:'BlockedByClient'}).catch(()=>{});
    }
    if(pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}
  };
  const evaluate=async expression=>{
    const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  };
  const wait=async expression=>{for(let i=0;i<100;i++){if(await evaluate('Boolean('+expression+')'))return;await pause(100);}throw Error('Not ready: '+expression);};
  await call('Page.enable');
  await call('Fetch.enable',{patterns:[{urlPattern:'*'}]});
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await call('Page.addScriptToEvaluateOnNewDocument',{source:
    "Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{if(window.failClipboard)throw Error('denied');window.mockCopied=text}}});"});
  await call('Emulation.setDeviceMetricsOverride',{width:1200,height:900,deviceScaleFactor:1,mobile:false});
  await call('Page.navigate',{url:origin+'/'});
  await wait('document.querySelector(".starter-ready")');
  const selected=()=>evaluate("[...document.querySelectorAll('[data-starter-panel]')].filter(p=>!p.hidden).map(p=>[p.dataset.starterPanel,p.querySelectorAll('[data-starter-text]').length])");
  const choose=async role=>{await evaluate("document.querySelector('input[name=starter-role][value="+role+"]') .click()");assert.deepEqual(await selected(),[[role,5]]);};
  assert.deepEqual(await selected(),[['student',5]]);
  assert.equal(await evaluate("document.querySelectorAll('[data-starter-copy]').length"),20);
  assert(await evaluate("document.querySelector('#stage a[href=\"focus-lock/\"]') !== null && document.querySelector('#try #play-form') !== null"));
  await evaluate("document.querySelector('input[value=student][name=starter-role]').focus()");
  await call('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
  await call('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight'});
  await wait("document.querySelector('input[value=creator]').checked");
  assert.deepEqual(await selected(),[['creator',5]]);
  assert.equal(await evaluate("getComputedStyle(document.activeElement.nextElementSibling).outlineStyle"),'solid');
  const copy=()=>evaluate("document.querySelector('[data-starter-panel]:not([hidden]) [data-starter-copy]').click()");
  await copy();
  await wait("window.mockCopied==='Play the beat'");
  assert.equal(await evaluate("document.querySelector('[data-starter-panel]:not([hidden]) [data-starter-copy]').textContent"),'Copied');
  assert.equal(await evaluate("document.querySelector('[data-starter-status]').textContent"),'Copied: Play the beat');
  await choose('developer');
  await evaluate('window.failClipboard=true');
  await copy();
  await wait("document.querySelector('[data-starter-status]').textContent.includes('Clipboard unavailable')");
  assert.equal(await evaluate('window.getSelection().toString()'),'Save this layout as coding');
  assert.equal(await evaluate('window.mockCopied'),'Play the beat','failed copy must not pretend success');
  await choose('everyday');
  assert.equal(await evaluate("document.querySelector('[data-starter-status]').textContent"),'');
  // Every role and breakpoint: no clipped command or escaped control.
  for(const width of [320,390,768,1200]) {
    await call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    for(const role of ['student','creator','developer','everyday']) {
      await choose(role);
      assert(await evaluate("(()=>{const shelf=document.querySelector('[data-starter]'),r=shelf.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&[...shelf.querySelectorAll('[data-starter-panel]:not([hidden]) li, [data-starter-panel]:not([hidden]) button, .starter-options label')].every(e=>{const b=e.getBoundingClientRect();return b.left>=r.left-1&&b.right<=r.right+1&&e.scrollWidth<=e.clientWidth+1})})()"),role+' at '+width+'px clips');
    }
  }
  // Capture the actual role area (not a reconstruction).
  for (const [width,height,role,name] of [[1200,1150,'student','desktop'],[390,1550,'creator','mobile']]) {
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await choose(role);
    await pause(250);
    const bounds=await positionPreview(evaluate,pause);
    assert(bounds.top>=70&&bounds.bottom<=bounds.height, 'preview not visible: '+JSON.stringify(bounds));
    const shot=await call('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(root,'.work','starter-'+name+'.png'),Buffer.from(shot.data,'base64'));
  }
  // Negative control: scrolling cannot turn a truly over-tall shelf into a pass.
  await evaluate("document.querySelector('[data-starter]').style.minHeight=(innerHeight+100)+'px'");
  try { await assert.rejects(positionPreview(evaluate,pause,3),/preview not visible or stable/); }
  finally { await evaluate("document.querySelector('[data-starter]').style.removeProperty('min-height')"); }
  // No JS: the role content remains usable, no inert copy/select controls.
  await call('Emulation.setScriptExecutionDisabled',{value:true});
  await call('Page.reload');
  await wait('document.querySelector("[data-starter]") && document.readyState !== "loading"');
  assert.equal(await evaluate("document.querySelectorAll('[data-starter-panel]:not([hidden])').length"),4);
  assert.equal(await evaluate("document.querySelectorAll('[data-starter-copy]:not([hidden])').length"),0);
  assert(await evaluate("document.querySelector('[data-starter-roles]').hidden"));
  console.log('Starter commands: four roles × five examples, radio arrow/focus, mocked copy/denial, responsive 320/390/768/1200, no-JS fallback, existing demos retained.');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{
  try{ws?.close();}catch{}
  await closeTestBrowser(browser,profile);
  if(server) await new Promise(r=>server.close(r));
  // Preserve only screenshots; test profile is generated in the isolated worktree.
  if(profile && path.dirname(profile)===path.join(root,'.work') && path.basename(profile).startsWith('starter-browser-')) {
    for(let i=0;i<10;i++){try{fs.rmSync(profile,{recursive:true,force:true});break;}catch{await pause(100);}}
  }
});
