// A late answer's notification opens the whole answer: the worker keeps only
// a notice link that names its pairing (a hash of the pass, never the pass),
// the page asks the PC that sent it, even after the phone switched to another,
// saves it in the chat, and says plainly when it's revoked, gone or unknown.
// Stand-ins only; no PC, no real data.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const { createHash } = require('node:crypto');
// Line endings as git stores them: a Windows checkout has CRLF.
const html = fs.readFileSync(path.join(__dirname, '../../docs/app/index.html'), 'utf8').replace(/\r\n/g, '\n');
const sw = fs.readFileSync(path.join(__dirname, '../../docs/app/sw.js'), 'utf8');
const id = (pass) => createHash('sha256').update(pass).digest('hex').slice(0, 32); // webpush.rs pair_id
const A = 'https://relay.test/a/', B = 'https://relay.test/b/';

(async () => {
  // The worker: a late notice keeps its #late= link; anything else opens PC Missions.
  const handlers = {};
  const shown = [];
  const swCtx = vm.createContext({
    URL, self: { location: { href: 'https://izuki.test/app/sw.js' }, addEventListener: (t, f) => { handlers[t] = f; }, registration: { showNotification: (t, o) => { shown.push(o); return Promise.resolve(); } }, clients: { matchAll: async () => [], openWindow: async () => {} }, skipWaiting() {} },
    caches: { open: async () => ({ addAll: async () => {} }), keys: async () => [] },
  });
  vm.runInContext(sw, swCtx);
  const push = (m) => handlers.push({ data: { json: () => m }, waitUntil() {} });
  const ref = `pc-job-17.${id('pass-a')}`;
  push({ title: 'Your PC finished', body: 'short', tag: 'pc-job-17', open: `./#late=${ref}` });
  push({ title: 'Heads-up', body: 'x', tag: 'izuki', open: 'https://evil.test/' });
  push({ title: 'Old', body: 'x', tag: 'pc-job-18', open: './#late=pc-job-18' });
  assert.equal(shown[0].data.open, `./#late=${ref}`);
  assert.equal(shown[1].data.open, './#touch', 'only a late-answer link is kept');
  assert.equal(shown[2].data.open, './#touch', 'a late link that names no pairing is not kept');
  const posted = [];
  swCtx.self.clients.matchAll = async () => [{ url: 'https://izuki.test/app/', focus: async () => {}, postMessage: (m) => posted.push(m) }];
  let wait;
  handlers.notificationclick({ notification: { close() {}, data: shown[0].data }, waitUntil: (p) => { wait = p; } });
  await wait;
  assert.equal(JSON.stringify(posted), JSON.stringify([{ type: 'open-late', tag: ref }]), 'an open app is told which answer to show');

  // The page's openLate, with stand-in PCs: the chat is linked to B now; A is in the Remote list.
  const from = html.indexOf('  const pairId = async');
  const to = html.indexOf('\n  }\n', html.indexOf('  async function openLate(ref) {', from)) + 4;
  assert.ok(from > 0 && to > from);
  const page = (answers, { linked = B, pass = 'pass-b' } = {}) => {
    const t = { said: [], asked: [], touched: 0, history: [], saved: 0, answers };
    const ctx = vm.createContext({
      pc: linked, pcPass: () => pass, pcKey: (l) => String(l || '').trim().replace(/\/+$/, ''),
      history: t.history, saveAll: () => { t.saved++; },
      localStorage: { getItem: () => JSON.stringify([{ name: 'Den PC', link: B, pass: 'pass-b' }, { name: 'My PC', link: A, pass: 'pass-a' }]) },
      crypto: globalThis.crypto, TextEncoder, Uint8Array, JSON,
      AbortSignal: { timeout: () => undefined }, encodeURIComponent,
      bubble: (who, text, opts) => t.said.push([who, text, !!opts?.error]),
      openTouch: () => { t.touched++; },
      fetch: async (url, opts) => { t.asked.push([url, opts.headers.Authorization]); const a = await t.answers.shift(); return { ok: a.status === 200, status: a.status, json: async () => a.body }; },
    });
    vm.runInContext(`${html.slice(from, to)}\nthis.openLate = openLate;`, ctx);
    t.open = (r) => ctx.openLate(r);
    return t;
  };
  const long = 'All 40 invoices are filed. '.repeat(30);

  // 1. A's notice, opened after the phone switched to B: asked of A with A's pass, said to be from A, kept in the chat.
  let t = page([{ status: 200, body: { ok: true, text: long } }]);
  await t.open(ref);
  assert.equal(JSON.stringify(t.asked), JSON.stringify([[A + 'late?tag=pc-job-17', 'Bearer pass-a']]), 'asks A, the PC that sent it, with A\'s pass');
  assert.equal(JSON.stringify(t.said), JSON.stringify([['izuki', 'From My PC: ' + long, false]]), 'the whole answer, said to be from A');
  assert.equal(JSON.stringify(t.history), JSON.stringify([{ role: 'model', text: 'From My PC: ' + long }]), 'kept in the chat history');
  assert.equal(t.saved, 1);

  // 2. The same notice on a phone linked to A: no "From" label.
  t = page([{ status: 200, body: { ok: true, text: 'done' } }], { linked: A, pass: 'pass-a' });
  await t.open(ref);
  assert.equal(JSON.stringify(t.said), JSON.stringify([['izuki', 'done', false]]));

  // 3. Revoked, gone and unknown: each said plainly; nothing made up, never another PC asked.
  t = page([{ status: 401, body: { ok: false, error: 'pair' } }]);
  await t.open(ref);
  assert.match(t.said[0][1], /isn't allowed on that PC any more/);
  assert.equal(t.said[0][2], true);
  t = page([{ status: 404, body: { ok: false } }]);
  await t.open(ref);
  assert.match(t.said[0][1], /isn't kept on your PC any more/, 'an expired or missing answer is said, not swapped for PC Missions');
  assert.equal(t.touched, 0);
  t = page([]);
  await t.open(`pc-job-17.${id('pass-gone')}`);
  assert.deepEqual(t.asked, [], 'a pairing this phone doesn\'t have is never asked of any PC');
  assert.match(t.said[0][1], /no longer has the pairing/);
  assert.doesNotMatch(t.said[0][1], /allowed|revoked/, 'never claims the PC revoked it without the PC saying so');
  t = page([]);
  await t.open('pc-job-17');
  assert.deepEqual(t.asked, []);
  assert.equal(t.touched, 1, 'a link that names no pairing opens PC Missions');

  // 4. Two notices opened quickly; the first PC answers last: only the newer one shows.
  let slow;
  t = page([new Promise((r) => { slow = r; }), { status: 200, body: { ok: true, text: 'second' } }]);
  const first = t.open(ref);
  await new Promise((r) => setTimeout(r, 20));
  await t.open(`pc-job-19.${id('pass-b')}`);
  slow({ status: 200, body: { ok: true, text: 'first' } });
  await first;
  assert.equal(JSON.stringify(t.said), JSON.stringify([['izuki', 'second', false]]), 'a stale answer never lands after a newer one');
  assert.equal(t.history.length, 1);
  console.log('lateopen: ok');
})().catch((e) => { console.error(e); process.exit(1); });
