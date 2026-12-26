// The TV's link to the PC: an answer that arrives after the link changed
// (Back, a switch to another PC, an unlink) is never used. Runs tv.js's own
// linking code against a stand-in PC; no real TV, PC or account data.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../../docs/app/tv.js'), 'utf8');
const cut = (from, to) => {
  const a = src.indexOf(from);
  const b = src.indexOf(to, a);
  assert.ok(a > 0 && b > a, `tv.js must contain ${from}`);
  return src.slice(a, b);
};
const linking = cut('// ---- linking to the PC', '/** This TV answered');
const linkSheet = cut('  $("tv-link").onclick = () => {', '\n  $("tv-more")');
const flush = () => new Promise((r) => setImmediate(r));

function tv(saved) {
  const els = {};
  const $ = (id) => (els[id] ||= { hidden: true, innerHTML: '', focus() {}, querySelector: () => null, querySelectorAll: () => [] });
  const asked = [];
  const t = {
    asked, applied: [], jobs: [], els, stored: {},
    // The stand-in PC: every request waits until the test answers it.
    answer(match, body) {
      const i = asked.findIndex((r) => !r.done && r.url.includes(match));
      assert.ok(i >= 0, `nothing waiting for ${match}: ${asked.map((r) => r.url).join(', ')}`);
      asked[i].done = true;
      asked[i].ok({ body: JSON.stringify(body) });
    },
  };
  const ctx = vm.createContext({
    $, JSON, Object, Math, String, Number, Error, Promise, setTimeout, navigator: { userAgent: 'TV' },
    N: () => ({ http: (r) => new Promise((ok) => asked.push({ url: r.url, auth: r.auth, ok })), findPcs: async () => ({ pcs: [] }) }),
    core: () => ({ applySetup: (s) => t.applied.push(s) }),
    store: { get: (k, d) => (k in t.stored ? t.stored[k] : d), set: (k, v) => { t.stored[k] = v; } },
    refresh() {}, say() {}, escapeHtml: (s) => String(s),
    tvDo: async (s) => { t.jobs.push(s); return 'ok'; },
  });
  vm.runInContext(`var link = Object.freeze(${JSON.stringify(saved)});\n${linking}\nfunction openLinkSheet() {\n${linkSheet}\n  $("tv-link").onclick();\n}\nthis.t = { askPc, follow, closeSheet, openLinkSheet, now: () => link };`, ctx);
  return Object.assign(t, ctx.t);
}
const A = { ip: '10.0.0.1', name: 'Desk' };
const B = { ip: '10.0.0.2', name: 'Den' };

(async () => {
  // 1. Pairing A, Back, pair B; A's "yes" arrives late: B stays, A's setup is never applied.
  let t = tv(null);
  t.askPc(A);
  t.closeSheet();
  t.askPc(B);
  t.answer('10.0.0.2:47616/izuki/link', { ok: true, token: 'pass-b', setup: { from: 'B' } });
  await flush();
  t.answer('10.0.0.1:47616/izuki/link', { ok: true, token: 'pass-a', setup: { from: 'A' } });
  await flush();
  assert.equal(t.now().ip, B.ip, 'a late answer from A never replaces B');
  assert.equal(t.now().token, 'pass-b');
  assert.equal(t.stored.link.token, 'pass-b', 'nor in storage');
  assert.deepEqual(t.applied.map((s) => s.from), ['B'], 'A\'s setup is not applied');
  // Switching straight to B without Back: the same.
  t = tv(null);
  t.askPc(A);
  t.askPc(B);
  t.answer('10.0.0.2:47616/izuki/link', { ok: true, token: 'pass-b', setup: { from: 'B' } });
  await flush();
  t.answer('10.0.0.1:47616/izuki/link', { ok: false, error: 'A said no' });
  await flush();
  assert.equal(t.now().token, 'pass-b', 'A\'s late refusal changes nothing either');

  // 2. Following A; A's events (a TV job, then "not linked") arrive after the switch to B.
  t = tv({ ...A, token: 'pass-a' });
  t.follow();
  t.answer('10.0.0.1:47616/izuki/setup', { ok: true, setup: { from: 'A' } });
  await flush();
  t.answer('10.0.0.1:47616/izuki/events?after=0', { events: [{ n: 50, state: 'tvdo', text: 'turn it up' }], last: 50 });
  await flush();
  assert.deepEqual(t.jobs, ['turn it up'], 'A\'s job while linked to A runs');
  t.askPc(B);
  t.answer('10.0.0.2:47616/izuki/link', { ok: true, token: 'pass-b', setup: { from: 'B' } });
  await flush();
  t.answer('10.0.0.1:47616/izuki/events?after=50', { events: [{ n: 51, state: 'tvdo', text: 'delete my list' }], error: 'not linked' });
  await flush();
  assert.deepEqual(t.jobs, ['turn it up'], 'A\'s old job never runs once linked to B');
  assert.equal(t.now()?.token, 'pass-b', 'A\'s "not linked" never clears B');
  t.answer('10.0.0.2:47616/izuki/setup', { ok: true, setup: { from: 'B' } });
  await flush();
  const bEvents = t.asked.filter((r) => r.url.includes('10.0.0.2:47616/izuki/events'));
  assert.equal(bEvents.length, 1, 'B has its own loop');
  assert.match(bEvents[0].url, /after=0$/, 'with its own cursor, not A\'s 50');
  assert.equal(bEvents[0].auth, 'pass-b');
  assert.ok(!t.asked.some((r) => r.url.includes('10.0.0.1') && r.url.includes('after=51')), 'A\'s loop stopped');

  // 3. "Copy the setup again" from A, then unlink and link B; both of A's answers arrive late.
  t = tv({ ...A, token: 'pass-a' });
  t.openLinkSheet();
  t.els['tv-sync'].onclick();
  t.openLinkSheet();
  t.els['tv-unlink'].onclick();
  assert.equal(t.now(), null, 'unlinked at once');
  assert.equal(t.stored.link, null);
  t.askPc(B);
  t.answer('10.0.0.2:47616/izuki/link', { ok: true, token: 'pass-b', setup: { from: 'B' } });
  await flush();
  t.answer('10.0.0.1:47616/izuki/setup', { ok: true, setup: { from: 'A' } });
  t.answer('10.0.0.1:47616/izuki/unlink', { ok: true });
  await flush();
  assert.equal(t.now()?.token, 'pass-b', 'A\'s late unlink answer never clears B');
  assert.deepEqual(t.applied.map((s) => s.from), ['B'], 'A\'s late setup is not applied');
  const unlinkCall = t.asked.find((r) => r.url.includes('/izuki/unlink'));
  assert.equal(unlinkCall.auth, 'pass-a', 'the unlink went to A with A\'s pass');

  console.log('tvlink: ok');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
