// Remote's PC sessions: closing, reopening on another PC and switching each
// start fresh. A draft never carries over; a pointer move answered after a
// switch never becomes a click; a late picture from the old PC is never
// shown or tapped; a terminal "Run it?" from the old PC never runs on the
// new one; an old PC's folder listing, trackpad movement, held press or tap
// never lands on the new one; a download whose file arrives after a switch
// isn't saved; a button held when Remote reopens on another PC is let go on
// the PC that holds it. Runs remote.js with a stand-in page and PC; no real PC or data.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../../docs/app/remote.js'), 'utf8');

function el() {
  const t = { children: {}, listeners: {} };
  return new Proxy(t, {
    get(o, k) {
      if (k in o) return o[k];
      if (k === 'querySelector') return (s) => (o.children[s] ??= el());
      if (k === 'querySelectorAll') return (s) => o.all?.[s] || [];
      if (k === 'addEventListener') return (type, fn) => { (o.listeners[type] ||= []).push(fn); };
      if (k === 'getBoundingClientRect') return () => ({ left: 0, top: 0, width: 160, height: 90 });
      if (k === 'classList') return { add() {}, remove() {}, toggle() {}, contains: () => false };
      if (k === 'style') return (o.style ??= {});
      if (k === 'dataset') return (o.dataset ??= {});
      if (typeof k === 'symbol') return undefined;
      return () => el();
    },
    set(o, k, v) { o[k] = v; return true; },
  });
}

// The stand-in PCs: `hold` makes a kind of request wait until the test lets it go.
const stored = {};
const created = [];
const calls = [];
const held = [];
let hold = null;
let blobGate = null; // set: a file's bytes wait until the test lets them through
const reply = (body, extra = {}) => ({ ok: true, status: 200, body: null, json: async () => body, blob: async () => { await blobGate; return new Blob(['jpeg']); }, text: async () => '', headers: { get: () => null }, ...extra });
const ctx = {
  console, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {}, AbortController, URL, URLSearchParams, Blob,
  performance: { now: () => 0 }, navigator: { userAgent: 'iPhone' }, innerWidth: 400, devicePixelRatio: 2,
  confirm: () => true, prompt: () => null,
  localStorage: { getItem: (k) => stored[k] ?? null, setItem: (k, v) => { stored[k] = String(v); } },
  document: { createElement: () => { const e = el(); created.push(e); return e; }, head: el(), body: el(), addEventListener() {}, visibilityState: 'visible' },
  requestAnimationFrame: () => 0, matchMedia: () => ({ matches: false, addEventListener() {} }),
  fetch: (url, opts = {}) => {
    const body = JSON.parse(typeof opts.body === 'string' ? opts.body : '{}');
    calls.push({ url, body, headers: opts.headers || {} });
    const r = url.includes('remote/term') ? reply({ ok: true, needs_ok: !body.confirmed })
      : url.includes('remote/files/list') ? reply({ ok: true, path: 'C:\\A\\Docs', up: 'C:\\A', items: [{ name: 'only-on-a.txt', dir: false, size: 5 }] })
      : reply({ ok: true });
    if (hold && hold({ url, body })) return new Promise((go) => held.push({ url, body, go: () => go(r) }));
    return Promise.resolve(r);
  },
};
ctx.window = ctx;
ctx.addEventListener = () => {};
vm.createContext(ctx);
vm.runInContext(src, ctx);
const settle = () => new Promise((r) => setTimeout(r, 20));
const A = 'https://relay.test/a/', B = 'https://relay.test/b/';

(async () => {
  stored['izuki.remotePcs'] = JSON.stringify([{ name: 'My PC', link: A, pass: 'pass-a' }, { name: 'Den PC', link: B, pass: 'pass-b' }]);
  const R = ctx.IzukiRemote;
  R.open(A, { pass: 'pass-a', savePass() {} });
  const root = created.find((e) => e.children['[data-pc]']);
  const box = (s) => root.children[s];
  const type = (s, text) => { box(s).value = text; for (const fn of box(s).listeners.input || []) fn(); };
  const choose = (link) => root.children['[data-pc]'].onchange({ target: { value: link } });
  const tap = () => { const img = box('.shot img'); img.naturalWidth = 16; img.naturalHeight = 9; for (const fn of img.listeners.click || []) fn({ currentTarget: img, clientX: 80, clientY: 45 }); };
  const ops = (pc, op) => calls.filter((c) => c.url === pc + 'remote' && (!op || c.body.op === op));
  await settle();

  // 1. A draft for A, Remote closed, reopened on B, one more letter typed: only that letter goes to B.
  type('[data-typing]', 'draft for A');
  R.close();
  assert.equal(box('[data-typing]').value, '', 'closing empties the words box too');
  R.open(B, { pass: 'pass-b', savePass() {} });
  type('[data-typing]', box('[data-typing]').value + 'x');
  box('[data-send]').onclick();
  await settle();
  assert.deepEqual(ops(B, 'type').map((c) => c.body.text), ['x'], 'none of A\'s draft reaches B');

  // 2. Tap on A's picture; the move answers after the switch to B: no click anywhere.
  choose(A);
  await settle(); // A's own picture
  hold = ({ body }) => body.op === 'point';
  tap();
  await settle();
  assert.equal(held.length, 1, 'the move went to A');
  choose(B);
  held.shift().go();
  await settle();
  hold = null;
  assert.equal(ops(A, 'click').length + ops(B, 'click').length, 0, 'a move answered after the switch never becomes a click');

  // 3. A's picture arrives late, after the switch to B: not shown, and no tap goes out on it.
  choose(A);
  hold = ({ url }) => url.includes('remote/screen');
  await settle();
  const late = held.splice(0);
  assert.ok(late.length >= 1 && late.every((h) => h.url.startsWith(A)), 'A\'s picture is on its way');
  choose(B);
  hold = () => true; // B's own picture hasn't come yet
  late.forEach((h) => h.go());
  await settle();
  assert.equal(box('.shot img').src, '', 'A\'s late picture is not shown on B');
  const before = calls.length;
  tap();
  await settle();
  assert.ok(!calls.slice(before).some((c) => c.body.op === 'point'), 'no tap before B\'s own picture');
  held.splice(0);
  hold = null;

  // 4. A terminal command asks "Run it?" after the switch to B: it never runs on B.
  choose(A);
  await settle();
  hold = ({ url }) => url.includes('remote/term');
  box('[data-cmd]').value = 'del report.txt';
  box('[data-run]').onclick();
  await settle();
  choose(B);
  held.shift().go();
  await settle();
  hold = null;
  assert.ok(!calls.some((c) => c.url.startsWith(B) && c.url.includes('remote/term')), 'A\'s command is never confirmed and run on B');
  // 5. A's subfolder answers after the switch to B: its files never show on B, and Up stays on B.
  choose(A);
  await settle();
  root.dataset.up = 'C:\\A\\Docs';
  hold = ({ url }) => url.includes('remote/files/list');
  box('[data-up]').onclick();
  await settle();
  assert.equal(held.length, 1, 'the folder was asked of A');
  choose(B);
  held.shift().go();
  await settle();
  hold = null;
  assert.ok(!String(box('.files').innerHTML || '').includes('only-on-a'), 'A\'s files are not listed on B');
  assert.notEqual(box('.crumb').textContent, 'C:\\A\\Docs', 'A\'s folder path is not shown on B');
  assert.equal(root.dataset.up || '', '', 'Up on B never opens A\'s folder');

  // 6. Trackpad movement gathered while A's move is on its way: none of it goes to B.
  choose(A);
  await settle();
  const pad = box('.pad');
  const fire = (type, e) => { for (const fn of pad.listeners[type] || []) fn({ pointerId: 1, clientX: 0, clientY: 0, ...e }); };
  hold = ({ body }) => body.op === 'move';
  fire('pointerdown', {});
  fire('pointermove', { clientX: 10 });
  fire('pointermove', { clientX: 30 });
  fire('pointerup', { clientX: 30 });
  await settle();
  assert.equal(held.length, 1, 'one move to A, the rest gathered');
  choose(B);
  held.shift().go();
  await settle();
  hold = null;
  assert.equal(ops(B, 'move').length, 0, 'A\'s gathered movement never moves B\'s pointer');

  // 7. A press begun on A, then the switch to B: B's button is never held down or clicked.
  choose(A);
  await settle();
  fire('pointerdown', {});
  choose(B);
  await new Promise((r) => setTimeout(r, 500)); // past the hold-to-drag wait
  fire('pointerup', {});
  await settle();
  assert.equal(ops(B, 'down').length + ops(B, 'click').length, 0, 'a press from A never holds or clicks on B');

  // 8. A file from A finishes arriving after the switch to B: not saved, not reported on B.
  choose(A);
  await settle();
  const file = { dataset: { get: encodeURIComponent('C:\\A\\Docs\\a.txt'), name: 'a.txt' } };
  box('.files').all = { '[data-get]': [file] };
  root.dataset.up = 'C:\\A\\Docs';
  box('[data-up]').onclick();
  await settle();
  assert.equal(typeof file.onclick, 'function', 'A\'s file is listed');
  let letThrough;
  blobGate = new Promise((r) => { letThrough = r; });
  file.onclick({ target: { closest: () => null } });
  await settle();
  assert.ok(calls.some((c) => c.url.startsWith(A + 'remote/files/get')), 'the download was asked of A');
  choose(B);
  letThrough();
  await settle();
  blobGate = null;
  box('.files').all = {};
  assert.ok(!created.some((e) => e.download === 'a.txt'), 'A\'s file is not saved once B is on screen');
  assert.notEqual(box('.note').textContent, 'Downloaded a.txt ✓', 'and not reported on B');

  // 9. A button held on A, then Remote opened straight on B: it's let go on A, never pressed or let go on B.
  choose(A);
  await settle();
  const downs = ops(A, 'down').length;
  fire('pointerdown', {});
  await new Promise((r) => setTimeout(r, 500)); // held: picked up to drag
  assert.equal(ops(A, 'down').length, downs + 1, 'A\'s button is down');
  const upsA = ops(A, 'up').length, onB = ops(B).length;
  R.open(B, { pass: 'pass-b', savePass() {} });
  await settle();
  fire('pointerup', {});
  await settle();
  assert.equal(ops(A, 'up').length, upsA + 1, 'A\'s held button is let go on A');
  assert.ok(!ops(B).slice(onB).some((c) => c.body.op === 'up' || c.body.op === 'down' || c.body.op === 'click'), 'B gets no press, release or click from it');

  // 10. Ask Izuki from Remote: to the PC on screen, with that PC's own pass and how long the phone waits.
  choose(B);
  await settle();
  box('[data-ask]').value = 'tidy my downloads';
  const asked = calls.length;
  box('[data-asksend]').onclick();
  await settle();
  const talk = calls.slice(asked).filter((c) => c.url.endsWith('talk'));
  assert.equal(talk.length, 1, 'one request');
  assert.equal(talk[0].url, B + 'talk', 'to the PC on screen');
  assert.equal(talk[0].headers.Authorization, 'Bearer pass-b', 'with this PC\'s pass, so a late answer goes to this phone only');
  assert.equal(talk[0].body.text, 'tidy my downloads');
  assert.equal(talk[0].body.waits, 90000, 'the PC knows the phone waits 90 s, not its 30 s default');

  // Opening for A's sign-in then switching to B discards A's continuation.
  let resumed = 0;
  R.open(A, { pass: 'pass-a', savePass() {}, signIn() { resumed++; } });
  await settle();
  assert.equal(box('.signin').hidden, false, 'the originating login is offered on A');
  choose(B); await settle();
  assert.equal(box('.signin').hidden, true, 'A\'s sign-in panel is hidden immediately on B');
  box('[data-signed]').onclick();
  assert.equal(resumed, 0, 'even a stale button callback cannot resume A from B');
  R.open(A, { pass: 'pass-a', savePass() {}, signIn() { resumed++; } }); await settle();
  box('[data-signed]').onclick();
  assert.equal(resumed, 1, 'the original PC still offers manual continuation');
  R.open(A, { pass: 'pass-a', savePass() {}, signIn() { resumed++; } }); await settle();
  R.close(); box('[data-signed]').onclick();
  assert.equal(resumed, 1, 'a closed Remote never retains its continuation callback');

  // A saved Remote entry may be stale; assisted sign-in must use the exact chat pairing.
  stored['izuki.remotePcs'] = JSON.stringify([{ name: 'My PC', link: A, pass: 'old-pass' }, { name: 'Den PC', link: B, pass: 'pass-b' }]);
  const atOpen = calls.length;
  R.open(A, { pass: 'pass-a', savePass() {}, signIn() {} }); await settle();
  const authCalls = calls.slice(atOpen).filter((c) => c.url.startsWith(A + 'remote') && c.headers.Authorization);
  assert.ok(authCalls.length > 0, 'assisted sign-in checked the original PC');
  assert.ok(authCalls.every((c) => c.headers.Authorization === 'Bearer pass-a'), 'assisted sign-in never uses a stale saved Remote pairing');
  R.close();

  console.log('remotesession: ok');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
