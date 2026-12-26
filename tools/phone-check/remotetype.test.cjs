// Remote: a password, username or words typed for PC A never reach PC B.
// Type A's password, switch to B, press Type: nothing is sent to B, and the
// boxes are empty. Runs remote.js with a stand-in page; no real PC or data.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../../docs/app/remote.js'), 'utf8');

// A stand-in element that keeps its listeners, so typing can be simulated.
function el() {
  const t = { children: {}, listeners: {} };
  return new Proxy(t, {
    get(o, k) {
      if (k in o) return o[k];
      if (k === 'querySelector') return (s) => (o.children[s] ??= el());
      if (k === 'querySelectorAll') return () => [];
      if (k === 'addEventListener') return (type, fn) => { (o.listeners[type] ||= []).push(fn); };
      if (k === 'classList') return { add() {}, remove() {}, toggle() {}, contains: () => false };
      if (k === 'style') return (o.style ??= {});
      if (k === 'dataset') return (o.dataset ??= {});
      if (typeof k === 'symbol') return undefined;
      return () => el();
    },
    set(o, k, v) { o[k] = v; return true; },
  });
}

const stored = {};
const created = [];
const sent = [];
const ctx = {
  console, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {}, AbortController, URL, URLSearchParams,
  performance: { now: () => 0 }, navigator: { userAgent: 'iPhone' }, innerWidth: 400, devicePixelRatio: 2,
  localStorage: { getItem: (k) => stored[k] ?? null, setItem: (k, v) => { stored[k] = String(v); } },
  document: { createElement: () => { const e = el(); created.push(e); return e; }, head: el(), body: el(), addEventListener() {}, visibilityState: 'visible' },
  requestAnimationFrame: () => 0, matchMedia: () => ({ matches: false, addEventListener() {} }),
  fetch: (url, opts = {}) => {
    if (url.endsWith('/remote')) sent.push({ url, body: JSON.parse(opts.body || '{}') });
    // No live stream here: the older picture-by-picture view, with a real picture.
    return Promise.resolve({ ok: true, status: 200, body: null, json: async () => ({ ok: true }), blob: async () => new Blob(['jpeg']), text: async () => '', headers: { get: () => null } });
  },
};
ctx.window = ctx;
ctx.addEventListener = () => {};
vm.createContext(ctx);
vm.runInContext(src, ctx);

(async () => {
  stored['izuki.remotePcs'] = JSON.stringify([{ name: 'My PC', link: 'https://relay.test/a/', pass: 'pass-a' }, { name: 'Den PC', link: 'https://relay.test/b/', pass: 'pass-b' }]);
  ctx.IzukiRemote.open('https://relay.test/a/', { pass: 'pass-a', savePass() {} });
  const root = created.find((e) => e.children['[data-pc]']);
  const box = (s) => root.children[s];
  const type = (s, text) => { box(s).value = text; for (const fn of box(s).listeners.input || []) fn(); };
  const choose = (link) => root.children['[data-pc]'].onchange({ target: { value: link } });
  const typed = () => sent.filter((c) => c.body.op === 'type');

  const settle = () => new Promise((r) => setTimeout(r, 20));
  await settle(); // A's first picture
  // Typed for A, sent while A is open: it goes to A.
  type('[data-user]', 'sam@example.test');
  box('[data-usersend]').onclick();
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual(typed().map((c) => [c.url, c.body.text]), [['https://relay.test/a/remote', 'sam@example.test']]);

  // A's password typed, then the phone switches to B before Type.
  type('[data-secret]', 'not-a-real-password');
  type('[data-typing]', 'hello A');
  choose('https://relay.test/b/');
  assert.equal(box('[data-secret]').value, '', 'the password box is emptied on the switch');
  assert.equal(box('[data-typing]').value, '', 'and the words box');
  box('[data-secretsend]').onclick();
  box('[data-send]').onclick();
  await new Promise((r) => setTimeout(r, 10));
  assert.ok(!typed().some((c) => c.url.startsWith('https://relay.test/b/')), 'nothing typed for A reaches B: ' + JSON.stringify(typed()));

  // Typed on A, then put back in the box on B without any typing (e.g. by the browser): still not sent to B.
  choose('https://relay.test/a/');
  type('[data-secret]', 'not-a-real-password');
  choose('https://relay.test/b/');
  box('[data-secret]').value = 'not-a-real-password';
  box('[data-secretsend]').onclick();
  await new Promise((r) => setTimeout(r, 10));
  assert.ok(!typed().some((c) => c.url.startsWith('https://relay.test/b/')), 'a value typed for A, still in the box on B, is refused');

  // Typed for B while B is open (after B's own picture): it goes to B.
  await settle();
  type('[data-typing]', 'hello B');
  box('[data-send]').onclick();
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual(typed().filter((c) => c.url.startsWith('https://relay.test/b/')).map((c) => c.body.text), ['hello B']);
  console.log('remotetype: ok');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
