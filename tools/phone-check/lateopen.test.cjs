// A late answer's notification opens the whole answer: the worker keeps the
// notice's own link, the page asks the PC for it with this phone's pass, and
// a forgotten pairing is told so. Stand-ins only; no PC, no real data.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../../docs/app/index.html'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, '../../docs/app/sw.js'), 'utf8');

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
  push({ title: 'Your PC finished', body: 'short', tag: 'pc-job-17', open: './#late=pc-job-17' });
  push({ title: 'Heads-up', body: 'x', tag: 'izuki', open: 'https://evil.test/' });
  assert.equal(shown[0].data.open, './#late=pc-job-17');
  assert.equal(shown[1].data.open, './#touch', 'only a late-answer link is kept');
  const posted = [];
  swCtx.self.clients.matchAll = async () => [{ url: 'https://izuki.test/app/', focus: async () => {}, postMessage: (m) => posted.push(m) }];
  let wait;
  handlers.notificationclick({ notification: { close() {}, data: shown[0].data }, waitUntil: (p) => { wait = p; } });
  await wait;
  assert.equal(JSON.stringify(posted), JSON.stringify([{ type: 'open-late', tag: 'pc-job-17' }]), 'an open app is told which answer to show');

  // The page's openLate, with a stand-in PC.
  const from = html.indexOf('  async function openLate(tag) {');
  const to = html.indexOf('\n  }\n', from) + 4;
  assert.ok(from > 0 && to > from);
  const run = async (answer, pass = 'pass-a') => {
    const said = [];
    const asked = [];
    let touched = 0;
    const ctx = vm.createContext({
      pc: 'https://relay.test/a/', pcPass: () => pass, AbortSignal: { timeout: () => undefined }, encodeURIComponent,
      bubble: (who, text, opts) => said.push([who, text, !!opts?.error]),
      openTouch: () => { touched++; },
      fetch: async (url, opts) => { asked.push([url, opts.headers.Authorization]); return { ok: answer.status === 200, status: answer.status, json: async () => answer.body }; },
    });
    vm.runInContext(`${html.slice(from, to)}\nthis.openLate = openLate;`, ctx);
    await ctx.openLate('pc-job-17');
    return { said, asked, touched };
  };
  const long = 'All 40 invoices are filed. '.repeat(30);
  let r = await run({ status: 200, body: { ok: true, text: long } });
  assert.equal(JSON.stringify(r.asked), JSON.stringify([['https://relay.test/a/late?tag=pc-job-17', 'Bearer pass-a']]), 'asks that PC, with this phone\'s pass');
  assert.equal(JSON.stringify(r.said), JSON.stringify([['izuki', long, false]]), 'the whole answer, not 300 characters');
  r = await run({ status: 401, body: { ok: false, error: 'pair' } });
  assert.equal(r.said.length, 1);
  assert.match(r.said[0][1], /isn't allowed on that PC any more/, 'a revoked pairing is told, nothing else shown');
  assert.equal(r.said[0][2], true);
  r = await run({ status: 404, body: { ok: false } });
  assert.deepEqual(r.said, [], 'no answer kept: nothing made up');
  assert.equal(r.touched, 1, 'PC Missions opens instead');
  console.log('lateopen: ok');
})().catch((e) => { console.error(e); process.exit(1); });
