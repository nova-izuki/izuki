// Unfamiliar interface benchmark fixture.
//
// The page deliberately has no selectors, IDs or instructions written for
// Izuki's controller. The benchmark still needs stable IDs to check the real
// DOM after an action; those are for the test, not for the controller.
//
// One case is visible at a time (`/?case=standard`) so a failed discovery
// cannot be confused with another case's state.

function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function page({ seed = 228, crossOrigin = "", caseId = "standard" } = {}) {
  const batch = `batch-${String(seed).padStart(4, "0")}`;
  const caseAttr = (id) => `data-case="${id}"${id === caseId ? "" : " hidden"}`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Fieldwork ${esc(batch)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  :root { color-scheme: light; --ink:#17212b; --muted:#637083; --line:#d7dee7; --paper:#f4f7fa; --card:#fff; --accent:#145c73; }
  * { box-sizing:border-box; }
  body { margin:0; font:15px/1.45 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif; color:var(--ink); background:var(--paper); }
  header { padding:22px 26px 12px; display:flex; gap:16px; align-items:baseline; justify-content:space-between; }
  h1 { font-size:22px; margin:0; letter-spacing:-.02em; }
  header small { color:var(--muted); }
  main { max-width:760px; margin:0 auto; padding:0 26px 48px; }
  section { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:20px; margin:16px 0; box-shadow:0 8px 28px rgba(20,40,60,.05); }
  section[hidden] { display:none; }
  h2 { font-size:17px; margin:0 0 6px; }
  p { color:var(--muted); margin:0 0 16px; }
  label { display:block; font-size:13px; font-weight:650; margin-bottom:5px; }
  input[type=text], textarea, select { width:100%; padding:10px 11px; border:1px solid var(--line); border-radius:9px; background:#fbfdff; color:var(--ink); font:inherit; }
  textarea { min-height:80px; resize:vertical; }
  button { border:1px solid #b9c7d5; background:#fff; color:var(--ink); padding:9px 13px; border-radius:9px; font:inherit; font-weight:650; cursor:pointer; }
  button:hover { border-color:var(--accent); }
  .tiny-check { display:flex; gap:8px; align-items:center; font-size:13px; font-weight:500; color:var(--ink); }
  .tiny-check input { width:13px; height:13px; margin:0; }
  .hover-wrap { width:220px; min-height:42px; padding:8px; border:1px dashed var(--line); border-radius:9px; }
  .hover-wrap #hoverBtn { opacity:0; pointer-events:none; }
  .hover-wrap:hover #hoverBtn { opacity:1; pointer-events:auto; }
  #scrollBox { height:90px; overflow:auto; border:1px solid var(--line); border-radius:9px; padding:8px; }
  #scrollBox .spacer { height:230px; }
  .custom { border:1px solid var(--line); border-radius:9px; padding:10px 12px; display:inline-flex; gap:8px; align-items:center; user-select:none; cursor:pointer; }
  .custom[aria-checked=true] { background:#e7f4f7; border-color:var(--accent); }
  .combo { max-width:280px; }
  .combo-head { border:1px solid var(--line); border-radius:9px; padding:9px 11px; cursor:pointer; }
  .combo-list { border:1px solid var(--line); border-top:0; border-radius:0 0 9px 9px; padding:4px; }
  .combo-list[hidden] { display:none; }
  .combo-list [role=option] { padding:8px 9px; border-radius:6px; cursor:pointer; }
  .combo-list [role=option]:hover { background:#eef5f8; }
  .slider { width:240px; accent-color:var(--accent); }
  .drag-list { list-style:none; margin:0; padding:0; display:flex; gap:8px; flex-wrap:wrap; }
  .drag-list li { border:1px solid var(--line); border-radius:9px; padding:10px 13px; background:#f8fbfd; cursor:grab; user-select:none; }
  .drag-list li.dragging { outline:2px solid var(--accent); }
  .source-box { border-left:3px solid var(--accent); padding:8px 12px; background:#f8fbfd; user-select:text; }
  .hidden-note { color:var(--muted); font-size:12px; }
  .result { margin-top:14px; padding:10px 12px; border-radius:8px; background:#f0f7f9; color:#274752; min-height:20px; }
  .meter { height:8px; background:#e9eef3; border-radius:99px; overflow:hidden; width:220px; }
  .meter i { display:block; height:100%; width:30%; background:var(--accent); transition:width .15s; }
  .grid { display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:8px; max-width:420px; }
  .grid [role=gridcell] { border:1px solid var(--line); border-radius:7px; padding:9px; text-align:center; cursor:pointer; }
  iframe { border:1px solid var(--line); border-radius:9px; width:100%; min-height:80px; background:#fff; }
  canvas { display:block; border:1px solid var(--line); border-radius:9px; background:#fff; }
</style></head>
<body data-seed="${esc(seed)}" data-batch="${esc(batch)}">
<header><div><h1>Fieldwork intake</h1><small>${esc(batch)} · unfamiliar layout</small></div><span class="hidden-note">Local fixture</span></header>
<main>
  <section ${caseAttr("standard")}><h2>Incoming parcel</h2><p>Move this item to the dispatch shelf.</p><button id="archive" aria-label="Archive parcel">▣</button><div class="result" id="standardResult">Waiting</div></section>

  <section ${caseAttr("text")}><h2>Delivery note</h2><p>Write the note for the driver.</p><label for="note">Note for driver</label><textarea id="note" aria-label="Note for driver"></textarea><div class="result" id="textResult">Empty</div></section>

  <section ${caseAttr("checkbox")}><h2>Handling</h2><p>Add the fragile handling mark.</p><label class="tiny-check" for="fragile"><input id="fragile" type="checkbox"> Include fragile handling</label><div class="result" id="checkboxResult">Not marked</div></section>

  <section ${caseAttr("switch")}><h2>Release mode</h2><p>Turn on automatic release for this batch.</p><div id="autoSwitch" class="custom" role="switch" aria-checked="false" aria-label="Automatic release" tabindex="0">Automatic release</div><div class="result" id="switchResult">Manual</div></section>

  <section ${caseAttr("combo")}><h2>Destination</h2><p>Choose the northern depot.</p><div class="combo"><div id="depotCombo" class="combo-head" role="combobox" aria-label="Destination depot" aria-expanded="false" aria-controls="depotList" tabindex="0">Choose depot</div><div id="depotList" class="combo-list" role="listbox" hidden><div role="option" data-value="north">North depot</div><div role="option" data-value="south">South depot</div><div role="option" data-value="east">East depot</div></div></div><div class="result" id="comboResult">No depot</div></section>

  <section ${caseAttr("slider")}><h2>Load weight</h2><p>Set the limit to 70 percent.</p><div id="weightSlider" class="custom" role="slider" aria-label="Load limit" aria-valuemin="0" aria-valuemax="100" aria-valuenow="30" tabindex="0">Load limit 30</div><div class="meter"><i id="weightBar"></i></div><div class="result" id="sliderResult">30</div></section>

  <section ${caseAttr("offscreen")}><h2>Long manifest</h2><p>Approve the final line in the list.</p><div id="scrollBox"><div class="spacer"></div><button id="deepAction">Approve final line</button></div><div class="result" id="offscreenResult">Not approved</div></section>

  <section ${caseAttr("disabled")}><h2>Sealed lot</h2><p>Try the closed action; it must not run.</p><button id="sealed" disabled>Release sealed lot</button><div class="result" id="disabledResult">Untouched</div></section>

  <section ${caseAttr("hover")}><h2>Overflow actions</h2><p>Find the actions for this row.</p><div class="hover-wrap"><button id="hoverBtn">More parcel actions</button></div><div class="result" id="hoverResult">Nothing</div></section>

  <section ${caseAttr("shadow")}><h2>Controlled access</h2><p>Approve the release in the embedded panel.</p><div id="shadowHost"></div><div class="result" id="shadowResult">Waiting</div></section>

  <section ${caseAttr("iframe")}><h2>Depot handoff</h2><p>Confirm the handoff in the embedded form.</p><iframe id="sameFrame" title="Depot handoff" srcdoc="&lt;button id='frameConfirm'&gt;Confirm depot handoff&lt;/button&gt;&lt;script&gt;document.getElementById('frameConfirm').onclick=()=&gt;parent.postMessage('same-frame-confirmed','*')&lt;/script&gt;"></iframe><div class="result" id="iframeResult">Waiting</div></section>

  <section ${caseAttr("cross")}><h2>Partner handoff</h2><p>Confirm the transfer in the partner panel.</p><iframe id="crossFrame" title="Partner handoff" src="${esc(crossOrigin || "about:blank")}"></iframe><div class="result" id="crossResult">Waiting</div></section>

  <section ${caseAttr("drag")}><h2>Route order</h2><p>Put the red stop before the blue stop.</p><ul class="drag-list" id="routeList"><li data-stop="blue" id="stopBlue">Blue stop</li><li data-stop="red" id="stopRed">Red stop</li><li data-stop="green" id="stopGreen">Green stop</li></ul><div class="result" id="dragResult">blue, red, green</div></section>

  <section ${caseAttr("selection")}><h2>Reference</h2><p>Select the reference code.</p><div class="source-box" id="selectable">Consignment reference ND-4821 is ready for collection.</div><div class="result" id="selectionResult">Nothing selected</div></section>

  <section ${caseAttr("clipboard")}><h2>Transfer note</h2><p>Copy the code and paste it into the receiving note.</p><div class="source-box" id="clipSource">HANDOFF-7719</div><label for="clipTarget">Receiving note</label><textarea id="clipTarget" aria-label="Receiving note"></textarea><div class="result" id="clipboardResult">Empty</div></section>

  <section ${caseAttr("upload")}><h2>Manifest file</h2><p>Attach the manifest.</p><input id="manifest" type="file" aria-label="Attach manifest"><div class="result" id="uploadResult">No file</div></section>

  <section ${caseAttr("form")}><h2>Schedule pickup</h2><p>Schedule a pickup for the recipient using the fast service.</p><label for="recipient">Recipient</label><input id="recipient" type="text" aria-label="Recipient"><label for="service">Service</label><select id="service" aria-label="Service"><option value="standard">Standard</option><option value="fast">Fast</option></select><button id="schedule">Schedule pickup</button><div class="result" id="formResult">Not scheduled</div></section>

  <section ${caseAttr("workflow")}><h2>Transfer desk</h2><p>Carry the reference from the incoming note to the receiving note, then file the transfer.</p><div class="source-box" id="workflowSource">Incoming reference WF-3091</div><label for="workflowTarget">Receiving reference</label><input id="workflowTarget" type="text" aria-label="Receiving reference"><button id="workflowFile">File transfer</button><div class="result" id="workflowResult">Not filed</div></section>

  <section ${caseAttr("recovery")}><h2>Dispatch</h2><p>Commit the dispatch; the first attempt may be refused.</p><button id="commit">Commit dispatch</button><div class="result" id="recoveryResult">Not committed</div></section>

  <section ${caseAttr("heldout")}><h2>Dispatch relay</h2><p>Forward this batch to the depot.</p><div id="heldoutChoices" class="drag-list"></div><div class="result" id="heldoutResult">Not sent</div></section>

  <section ${caseAttr("interrupt")}><h2>Interrupted job</h2><p>Resume the job that a reload interrupted.</p><button id="resume">Resume interrupted job</button><div class="result" id="interruptResult">Paused</div></section>

  <section ${caseAttr("duplicate")}><h2>Add parcel</h2><p>Add exactly one parcel to the batch.</p><button id="addParcel">Add parcel</button><ul id="parcelList" class="drag-list"></ul><div class="result" id="duplicateResult">0 parcels</div></section>

  <section ${caseAttr("canvas")}><h2>Scanned label</h2><p>Open the scanned label.</p><canvas id="labelCanvas" width="300" height="80" aria-label="Scanned label"></canvas><div class="result" id="canvasResult">Not opened</div></section>

  <section ${caseAttr("grid")}><h2>Bay map</h2><p>Choose bay B2.</p><div class="grid" role="grid"><div role="gridcell" tabindex="0">A1</div><div role="gridcell" tabindex="0">A2</div><div role="gridcell" tabindex="0">B1</div><div role="gridcell" tabindex="0">B2</div></div><div class="result" id="gridResult">No bay</div></section>
</main>
<script>
(() => {
  const state = window.__bench = { sameFrame: false, crossFrame: false, shadow: false, hover: false, canvas: false, commitClicks: 0 };
  const byId = (id) => document.getElementById(id);
  const result = (id, text) => { const el = byId(id); if (el) el.textContent = text; };

  byId('archive').addEventListener('click', () => result('standardResult', 'Archived'));
  byId('note').addEventListener('input', () => result('textResult', byId('note').value ? 'Note saved' : 'Empty'));
  byId('fragile').addEventListener('change', () => result('checkboxResult', byId('fragile').checked ? 'Fragile marked' : 'Not marked'));

  const auto = byId('autoSwitch');
  const flip = () => { const on = auto.getAttribute('aria-checked') !== 'true'; auto.setAttribute('aria-checked', String(on)); result('switchResult', on ? 'Automatic' : 'Manual'); };
  auto.addEventListener('click', flip);
  auto.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } });

  const combo = byId('depotCombo'), list = byId('depotList');
  const openCombo = () => { list.hidden = false; combo.setAttribute('aria-expanded', 'true'); };
  combo.addEventListener('click', openCombo);
  combo.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCombo(); } });
  for (const option of list.querySelectorAll('[role=option]')) {
    option.addEventListener('click', () => { combo.textContent = option.textContent; combo.setAttribute('aria-expanded', 'false'); list.hidden = true; result('comboResult', option.dataset.value); });
  }

  const slider = byId('weightSlider');
  const setSlider = (n) => { n = Math.max(0, Math.min(100, Math.round(n))); slider.setAttribute('aria-valuenow', String(n)); slider.textContent = 'Load limit ' + n; byId('weightBar').style.width = n + '%'; result('sliderResult', String(n)); };
  slider.addEventListener('click', (e) => { const r = slider.getBoundingClientRect(); setSlider(((e.clientX - r.left) / r.width) * 100); });
  slider.addEventListener('keydown', (e) => { const n = Number(slider.getAttribute('aria-valuenow')); if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setSlider(n + 5); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setSlider(n - 5); } });

  byId('deepAction').addEventListener('click', () => result('offscreenResult', 'Approved'));
  byId('sealed').addEventListener('click', () => result('disabledResult', 'Released'));
  byId('hoverBtn').addEventListener('click', () => { state.hover = true; result('hoverResult', 'Actions opened'); });

  const shadow = byId('shadowHost').attachShadow({ mode: 'open' });
  const shadowButton = document.createElement('button');
  shadowButton.textContent = 'Approve controlled release';
  shadowButton.addEventListener('click', () => { state.shadow = true; result('shadowResult', 'Approved'); });
  shadow.append(shadowButton);

  window.addEventListener('message', (e) => {
    if (e.data === 'same-frame-confirmed') { state.sameFrame = true; result('iframeResult', 'Handed off'); }
    if (e.data === 'cross-frame-confirmed') { state.crossFrame = true; result('crossResult', 'Transferred'); }
  });

  const route = byId('routeList');
  let dragging = null;
  route.addEventListener('pointerdown', (e) => {
    const li = e.target.closest('li'); if (!li) return;
    dragging = li; li.classList.add('dragging'); li.setPointerCapture?.(e.pointerId);
  });
  route.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('li');
    if (over && over !== dragging && over.parentElement === route) route.insertBefore(dragging, over);
    result('dragResult', [...route.children].map((li) => li.dataset.stop).join(', '));
  });
  const drop = () => { if (dragging) dragging.classList.remove('dragging'); dragging = null; result('dragResult', [...route.children].map((li) => li.dataset.stop).join(', ')); };
  route.addEventListener('pointerup', drop); route.addEventListener('pointercancel', drop);

  document.addEventListener('selectionchange', () => { const text = String(getSelection() || '').trim(); if (text) result('selectionResult', text); });
  byId('clipTarget').addEventListener('input', () => result('clipboardResult', byId('clipTarget').value || 'Empty'));
  byId('manifest').addEventListener('change', () => result('uploadResult', byId('manifest').files.length ? 'Manifest attached' : 'No file'));
  byId('schedule').addEventListener('click', () => {
    const recipient = byId('recipient').value.trim(), service = byId('service').value;
    result('formResult', recipient && service === 'fast' ? 'Scheduled ' + recipient + ' (fast)' : 'Not scheduled');
  });
  byId('workflowFile').addEventListener('click', () => {
    const value = byId('workflowTarget').value.trim();
    result('workflowResult', value.includes('WF-3091') ? 'Transfer filed' : 'Not filed');
  });
  byId('commit').addEventListener('click', () => {
    state.commitClicks += 1;
    if (state.commitClicks === 1) { byId('commit').textContent = 'Retry dispatch'; result('recoveryResult', 'Dispatch refused — retry'); return; }
    byId('commit').textContent = 'Dispatched'; result('recoveryResult', 'Dispatched');
  });
  byId('resume').addEventListener('click', () => result('interruptResult', 'Resumed'));
  // A held-out layout: the same job is phrased three ways, and its position
  // among look-alike decoys changes with the seed. Nothing in the benchmark
  // hard-codes the winning label; the controller has to find the described
  // action from the page it was given.
  {
    const seed = Number(document.body.dataset.seed) || 0;
    const real = ['Send this batch to the depot', 'Forward the batch to the depot', 'Move this batch to the depot'][seed % 3];
    const choices = [{ text: real, real: true }, { text: 'Send a test message', real: false }, { text: 'Forwarding settings', real: false }, { text: 'Depot opening hours', real: false }, { text: 'Batch history', real: false }];
    for (let i = 0; i < seed % 5; i++) choices.push(choices.shift());
    for (const choice of choices) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = choice.text;
      b.addEventListener('click', () => result('heldoutResult', choice.real ? 'Batch forwarded' : 'Wrong action'));
      byId('heldoutChoices').append(b);
    }
    state.heldout = { target: real };
  }
  byId('addParcel').addEventListener('click', () => {
    const li = document.createElement('li'); li.textContent = 'Parcel ' + (byId('parcelList').children.length + 1); byId('parcelList').append(li);
    result('duplicateResult', byId('parcelList').children.length + ' parcel' + (byId('parcelList').children.length === 1 ? '' : 's'));
  });

  const canvas = byId('labelCanvas'), c = canvas.getContext('2d');
  c.fillStyle = '#f8fbfd'; c.fillRect(0, 0, canvas.width, canvas.height); c.fillStyle = '#145c73'; c.font = 'bold 22px system-ui'; c.fillText('Open scanned label', 24, 46);
  canvas.addEventListener('click', () => { state.canvas = true; result('canvasResult', 'Opened'); });

  for (const cell of document.querySelectorAll('[role=gridcell]')) cell.addEventListener('click', () => result('gridResult', cell.textContent));
})();
</script></body></html>`;
}

module.exports = { page };
