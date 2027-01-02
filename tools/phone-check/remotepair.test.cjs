// Remote's pairing: open PC A, switch to B, pair B while it answers slowly,
// switch back. The stale result is ignored, so A never gets it. Also checks
// overlapping same-link requests and close/reopen. Runs real remote.js offline.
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
const links = [];
const ctx = {
  console, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {}, AbortController, URL, URLSearchParams,
  performance: { now: () => 0 }, navigator: { userAgent: 'iPhone' },
  localStorage: { getItem: (k) => stored[k] ?? null, setItem: (k, v) => { stored[k] = String(v); } },
  document: { createElement: () => { const e = el(); created.push(e); return e; }, head: el(), body: el(), addEventListener() {}, visibilityState: 'visible' },
  requestAnimationFrame: () => 0, matchMedia: () => ({ matches: false, addEventListener() {} }),
  fetch: (url, opts = {}) => {
    calls.push({ url, auth: (opts.headers || {}).Authorization || '' });
    if (url.endsWith('/link')) return new Promise((done, reject) => links.push({ url, reply: (token) => done({ ok: true, json: async () => ({ ok: true, token }) }), reject }));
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
  links.shift().reply('pass-for-b');
  await asking;
  const list = JSON.parse(stored['izuki.remotePcs']);
  assert.equal(list.find((x) => x.link === 'https://relay.test/b/').pass, '', "a stale pairing result is not stored for B either");
  assert.equal(list.find((x) => x.link === 'https://relay.test/a/').pass, 'pass-for-a', "A keeps its own pass");
  assert.deepEqual(mainSaved, [], 'a stale pairing result never reaches the page callback');
  calls.length = 0;
  await new Promise((r) => setTimeout(r, 30));
  choose('https://relay.test/a/');
  await new Promise((r) => setTimeout(r, 30));
  const toA = calls.filter((c) => c.url.startsWith('https://relay.test/a/'));
  assert.ok(toA.length > 0, 'something went to A');
  assert.ok(toA.every((c) => c.auth === 'Bearer pass-for-a'), "A only ever gets A's pass: " + JSON.stringify(toA));
  assert.ok(!calls.some((c) => c.auth === 'Bearer pass-for-b' && !c.url.startsWith('https://relay.test/b/')), "B's pass never leaves for another PC");
  const A = 'https://relay.test/a/', B = 'https://relay.test/b/';
  const R = ctx.IzukiRemote;
  const unpaired = () => { stored['izuki.remotePcs'] = JSON.stringify([{ name: 'A', link: A, pass: '' }, { name: 'B', link: B, pass: '' }]); };
  const openA = (savePass) => R.open(A, { pass: '', savePass });
  const pairHandler = () => root.children['.pair'].children['[data-pair]'].onclick;
  const passForA = () => JSON.parse(stored['izuki.remotePcs']).find((p) => p.link === A).pass;
  unpaired();
  const first = [], fresh = [];
  openA((p,l) => first.push([p,l]));
  const oldA = pairHandler()(); const oldReq = links.shift();
  choose(B); choose(A); // same link, different screen session
  R.open(A, { pass: '', savePass: (p,l) => fresh.push([p,l]) });
  const freshA = pairHandler()(); const freshReq = links.shift();
  freshReq.reply('fresh-a'); await freshA; oldReq.reply('stale-a'); await oldA;
  assert.equal(passForA(), 'fresh-a', 'late A→B→A reply cannot overwrite fresh pairing');
  assert.deepEqual(first, [], 'old callback untouched');
  assert.deepEqual(fresh, [['fresh-a', A]], 'new callback sees only its own token');

  unpaired(); const closed = [], reopened = [];
  openA((p,l) => closed.push([p,l]));
  const closedJob = pairHandler()(); const closedReq = links.shift();
  R.close(); openA((p,l) => reopened.push([p,l]));
  const openJob = pairHandler()(); const openReq = links.shift();
  openReq.reply('reopened-a'); await openJob; closedReq.reply('closed-a'); await closedJob;
  assert.equal(passForA(), 'reopened-a', 'closed Remote cannot change a reopened pairing');
  assert.deepEqual(closed, []); assert.deepEqual(reopened, [['reopened-a', A]]);

  unpaired(); const reversed = [];
  openA((p,l) => reversed.push([p,l])); const sameButton = pairHandler();
  const slow = sameButton(); const slowReq = links.shift();
  const fast = sameButton(); const fastReq = links.shift();
  fastReq.reply('newest'); await fast; slowReq.reply('older'); await slow;
  assert.equal(passForA(), 'newest', 'older same-session result never overwrites the newer pairing');
  assert.deepEqual(reversed, [['newest', A]], 'only newest attempt calls savePass');

  // A stale failure must not reopen the pairing UI over a successful new pairing.
  unpaired(); openA(() => {});
  const failing = pairHandler()(); const failureReq = links.shift();
  R.close(); openA(() => {});
  const good = pairHandler()(); const goodReq = links.shift();
  goodReq.reply('good'); await good; failureReq.reject(new Error('stale failure')); await failing;
  assert.equal(passForA(), 'good'); assert.equal(root.children['.pair'].hidden, true, 'stale catch cannot reopen the panel');
  R.close();
  console.log('remotepair: ok');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });

