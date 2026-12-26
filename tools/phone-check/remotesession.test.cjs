// Remote's PC sessions: closing, reopening on another PC and switching each
// start fresh. A draft never carries over; a pointer move answered after a
// switch never becomes a click; a late picture from the old PC is never
// shown or tapped; a terminal "Run it?" from the old PC never runs on the
// new one. Runs remote.js with a stand-in page and PC; no real PC or data.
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
      if (k === 'querySelectorAll') return () => [];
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
const reply = (body, extra = {}) => ({ ok: true, status: 200, body: null, json: async () => body, blob: async () => new Blob(['jpeg']), text: async () => '', headers: { get: () => null }, ...extra });
const ctx = {
  console, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {}, AbortController, URL, URLSearchParams, Blob,
  performance: { now: () => 0 }, navigator: { userAgent: 'iPhone' }, innerWidth: 400, devicePixelRatio: 2,
  confirm: () => true, prompt: () => null,
  localStorage: { getItem: (k) => stored[k] ?? null, setItem: (k, v) => { stored[k] = String(v); } },
  document: { createElement: () => { const e = el(); created.push(e); return e; }, head: el(), body: el(), addEventListener() {}, visibilityState: 'visible' },
  requestAnimationFrame: () => 0, matchMedia: () => ({ matches: false, addEventListener() {} }),
  fetch: (url, opts = {}) => {
    const body = JSON.parse(typeof opts.body === 'string' ? opts.body : '{}');
    calls.push({ url, body });
    const r = url.includes('remote/term') ? reply({ ok: true, needs_ok: !body.confirmed }) : reply({ ok: true });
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
  console.log('remotesession: ok');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
