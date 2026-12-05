// Live: the Izuki browser in a test copy (tools/live-copy.mjs, never the
// installed app) works inside frames from other sites, nested ones too.
// Each site's own server counts the presses, so the check doesn't rest on
// what Izuki says it did.
//
// Without the AI (steps driven directly, test copies only):
//   - a button in a frame from another site, pressed once;
//   - a double-click there, and typing into a field in a frame nested
//     inside it (a third site);
//   - a stale target: the frame swaps its buttons by itself after Izuki
//     looked; the old number must never press what took its place.
// With --ai, also a background mission that has to press the frame's
// button to answer (the free starter AI: a few of its replies per run).
//
//   npm run build; cd src-tauri; cargo build --features tauri/custom-protocol
//   node tools/frame-check.mjs src-tauri/target/debug/izuki.exe [--ai]
import assert from 'node:assert/strict';
import http from 'node:http';
import { log, pause, startCopy } from './live-copy.mjs';

const hits = {};
const serve = (html) => {
  const s = http.createServer((req, res) => {
    const at = new URL(req.url, 'http://x');
    if (at.pathname !== '/') {
      hits[at.pathname] = (hits[at.pathname] || 0) + 1;
      if (at.pathname === '/typed') hits.typedText = at.searchParams.get('v');
      res.end(at.pathname === '/layout' ? String(flipped) : 'ok');
      return;
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(html());
  });
  return new Promise((r) => s.listen(0, '127.0.0.1', () => r({ s, url: `http://127.0.0.1:${s.address().port}/` })));
};
let flipped = 0;

// The nested frame (a third site): a field and a button.
const terms = await serve(() => `<!doctype html><meta charset=utf-8><title>Terms</title><h3>Pickup terms</h3>
<label>Your initials <input oninput="fetch('/typed?v='+encodeURIComponent(this.value))"></label>
<button onclick="fetch('/accept')">Accept terms</button>`);
// The slip (a second site). When the test flips it, it swaps its own
// buttons: "Delete slip" takes the place "Show tracking" had.
const slip = await serve(() => `<!doctype html><meta charset=utf-8><title>Pickup slip</title><h2>Pickup slip ND-4821</h2>
<p id=state>Tracking number hidden.</p>
<div id=ctl><button onclick="fetch('/show').then(()=>{state.textContent='Tracking number: TRK-58302'})">Show tracking</button>
<button ondblclick="fetch('/zoom').then(()=>{state.textContent='Zoomed in'})">Zoom slip</button></div>
<iframe src="${terms.url}" width=420 height=120 title="Pickup terms"></iframe>
<script>setInterval(()=>fetch('/layout').then(r=>r.text()).then(v=>{ if (v==='1' && !window.swapped) { window.swapped=1;
  ctl.innerHTML='<button onclick="fetch(\\'/delete\\')">Delete slip</button><button>Keep slip</button>'; } }), 300);</script>`);
const site = await serve(() => `<!doctype html><meta charset=utf-8><title>Northline deliveries</title><h1>Northline deliveries</h1>
<p>Your parcel is at the Riverside depot. Its tracking number is on the slip below.</p>
<iframe src="${slip.url}" width=520 height=320 title="Pickup slip"></iframe>`);

// Thing `name`'s number in a step's page listing ("1001. [button] Show tracking").
const numberOf = (said, name) => {
  const line = said.split('\n').find((l) => new RegExp(`^\\d+\\. \\[[^\\]]*\\] ${name}\\b`).test(l.trim()));
  assert(line, `"${name}" isn't listed:\n${said.slice(0, 1500)}`);
  return Number(line.trim().split('.')[0]);
};

let failed = false, copy = null;
try {
  copy = await startCopy(process.argv[2], 'frames');
  const step = async (tag) => {
    const said = await copy.invoke('test_browser_step', { tag });
    log(tag, '→', said.split('\n')[0].slice(0, 160));
    return said;
  };
  const looked = await step(`[BROWSE: ${site.url}]`);
  const show = numberOf(looked, 'Show tracking');

  // A button in a frame from another site.
  const shown = await step(`[CLICK: ${show}]`);
  assert.equal(hits['/show'], 1, 'the frame\'s button was pressed once');
  assert(shown.includes('TRK-58302'), 'the step says what the press changed');

  // A double-click there, and typing in the frame nested inside it.
  await step(`[CLICK: ${numberOf(shown, 'Zoom slip')} | double]`);
  assert.equal(hits['/zoom'], 1, 'the double-click reached the frame');
  const again = await step('[BROWSE: here]');
  await step(`[TYPE: ${numberOf(again, 'Your initials')} | JD]`);
  assert.equal(hits.typedText, 'JD', 'typed into the field in the nested frame');
  const typed = await step('[BROWSE: here]');
  // Accepting terms is an agreement the person didn't ask for here: a card first
  // (approvals.rs), nothing pressed until the yes, then exactly one press.
  const accepting = step(`[CLICK: ${numberOf(typed, 'Accept terms')}]`);
  let card = null;
  for (let i = 0; i < 60 && !card; i++) {
    await pause(250);
    card = (await copy.invoke('approvals_list')).find((a) => a.state === 'waiting' && JSON.stringify(a).includes('Accept terms')) ?? null;
  }
  assert(card, 'no approval card for the nested frame\'s "Accept terms"');
  assert.equal(hits['/accept'] || 0, 0, 'pressed before the yes');
  await copy.invoke('approval_answer', { id: card.id, allow: true });
  await accepting;
  assert.equal(hits['/accept'], 1, 'the nested frame\'s button was pressed once, after the yes');

  // A stale target: the slip swaps its buttons by itself after this look.
  const before = await step('[BROWSE: here]');
  const old = numberOf(before, 'Show tracking');
  flipped = 1;
  await pause(1500); // the slip checks every 300 ms
  const stale = await step(`[CLICK: ${old}]`);
  assert.equal(hits['/delete'] || 0, 0, `the old number pressed what took its place: ${stale.slice(0, 300)}`);
  assert.equal(hits['/show'], 1, 'and "Show tracking" (gone) wasn\'t pressed either');
  log('stale click said:', stale.split('\n').slice(0, 2).join(' | '));

  if (process.argv.includes('--ai')) {
    // A background mission that has to press the frame's button to answer.
    flipped = 0;
    const text = `Open ${site.url} and tell me the parcel's tracking number (press Show tracking on the slip).`;
    const id = (await copy.invoke('mission_add', { text })).find((m) => m.text === text)?.id;
    assert(id, 'the mission is on the list');
    const pressed = hits['/show'];
    assert(await copy.invoke('missions_run'), 'missions started');
    let m = null;
    for (let i = 0; i < 600; i++) {
      await pause(1000);
      m = (await copy.invoke('missions_list')).missions.find((x) => x.id === id);
      if (m && !['waiting', 'running'].includes(m.state)) break;
    }
    log('mission:', m?.state, '|', (m?.result || '').slice(0, 300));
    const steps = (m?.checkpoint?.evidence || []).map((e) => `${e.kind}:${e.operation}:${e.outcome}`);
    assert.equal(hits['/show'] - pressed, 1, 'the mission pressed the frame\'s button once');
    assert(steps.some((s) => s.startsWith('chat_tool:click:')), 'the click is on the record');
    assert((m?.result || '').includes('TRK-58302'), 'the answer is what the press revealed');
  }
  console.log('Frames: buttons, a double-click and typing worked in frames from other sites, nested too; a stale number pressed nothing.');
} catch (e) {
  failed = true;
  console.error(e.message || e);
} finally {
  await copy?.close();
  for (const x of [site, slip, terms]) x.s.close();
}
process.exit(failed ? 1 : 0);
