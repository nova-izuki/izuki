// Remote's pairing: open PC A, switch to B, pair B while it answers slowly,
// switch back. B's pass is kept for B only, A never gets it, and the next
// request to A carries A's pass, not B's. Runs remote.js with a stand-in page.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../../docs/app/remote.js'), 'utf8');

// A forgiving stand-in element: remembers what is set on it and hands back
// the same child for the same selector, so onclick handlers can be pressed.
function el() {
  const t = { children: {} };
  return new Proxy(t, {
    get(o, k) {
      if (k in o) return o[k];
      if (k === 'querySelector') return (s) => (o.children[s] ??= el());
      if (k === 'querySelectorAll') return () => [];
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
const calls = [];
let release = null;
const ctx = {
  console, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {}, AbortController, URL, URLSearchParams,
  performance: { now: () => 0 }, navigator: { userAgent: 'iPhone' },
  localStorage: { getItem: (k) => stored[k] ?? null, setItem: (k, v) => { stored[k] = String(v); } },
  document: { createElement: () => { const e = el(); created.push(e); return e; }, head: el(), body: el(), addEventListener() {}, visibilityState: 'visible' },
  requestAnimationFrame: () => 0, matchMedia: () => ({ matches: false, addEventListener() {} }),
  fetch: (url, opts = {}) => {
    calls.push({ url, auth: (opts.headers || {}).Authorization || '' });
    if (url.endsWith('/link')) return new Promise((done) => { release = () => done({ ok: true, json: async () => ({ ok: true, token: 'pass-for-b' }) }); });
    return Promise.resolve({ ok: true, json: async () => ({}), blob: async () => ({}), headers: { get: () => null } });
  },
};
ctx.window = ctx;
ctx.addEventListener = () => {};
vm.createContext(ctx);
vm.runInContext(src, ctx);

(async () => {
  const mainSaved = [];
  stored['izuki.remotePcs'] = JSON.stringify([{ name: 'My PC', link: 'https://relay.test/a/', pass: 'pass-for-a' }, { name: 'Den PC', link: 'https://relay.test/b/', pass: '' }]);
  ctx.IzukiRemote.open('https://relay.test/a/', { pass: 'pass-for-a', savePass: (p, link) => mainSaved.push([p, link]) });
  // Remote's root: the element whose children it asked for by selector.
  const root = created.find((e) => e.children['[data-pc]']);
  const menu = root.children['[data-pc]'];
  const choose = (link) => menu.onchange({ target: { value: link } });
  choose('https://relay.test/b/');
  const asking = root.children['.pair'].children['[data-pair]'].onclick();
  // While B is still answering, go back to A.
  choose('https://relay.test/a/');
  release();
  await asking;
  const list = JSON.parse(stored['izuki.remotePcs']);
  assert.equal(list.find((x) => x.link === 'https://relay.test/b/').pass, 'pass-for-b', "B's pass is kept for B");
  assert.equal(list.find((x) => x.link === 'https://relay.test/a/').pass, 'pass-for-a', "A keeps its own pass");
  assert.deepEqual(mainSaved, [['pass-for-b', 'https://relay.test/b/']], 'the page is told which PC the pass is for');
  calls.length = 0;
  await new Promise((r) => setTimeout(r, 30));
  choose('https://relay.test/a/');
  await new Promise((r) => setTimeout(r, 30));
  const toA = calls.filter((c) => c.url.startsWith('https://relay.test/a/'));
  assert.ok(toA.length > 0, 'something went to A');
  assert.ok(toA.every((c) => c.auth === 'Bearer pass-for-a'), "A only ever gets A's pass: " + JSON.stringify(toA));
  assert.ok(!calls.some((c) => c.auth === 'Bearer pass-for-b' && !c.url.startsWith('https://relay.test/b/')), "B's pass never leaves for another PC");
  console.log('remotepair: ok');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });

