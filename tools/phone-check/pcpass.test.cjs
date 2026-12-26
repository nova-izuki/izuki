// The PC's pass goes only to the exact PC link that gave it. Runs the page's
// own helpers with a stub store: no network, no PC.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../../docs/app/index.html'), 'utf8');
const from = html.indexOf("  // The PC's pass belongs to the exact PC link");
const to = html.indexOf('\n  };', html.indexOf('  const savePcPass')) + 5;
assert.ok(from > 0 && to > from, 'the pass helpers must be in the page');

function page(saved, pc) {
  const data = { ...saved };
  const ctx = vm.createContext({ data, store: { get: (k, d) => (k in data ? data[k] : d), set: (k, v) => { data[k] = v; } } });
  vm.runInContext(`var pc = ${JSON.stringify(pc)};\n${html.slice(from, to)}\nthis.pcPass = pcPass; this.savePcPass = savePcPass; this.setPc = (p) => { pc = p; };`, ctx);
  return ctx;
}

// Paired with PC A: A gets its pass, a newly linked PC B (same relay host, other code) doesn't.
let p = page({}, 'https://relay.test/a/');
p.savePcPass('pass-for-a', 'https://relay.test/a/');
assert.equal(p.pcPass(), 'pass-for-a');
p.setPc('https://relay.test/a');
assert.equal(p.pcPass(), 'pass-for-a', 'a trailing slash is the same link');
p.setPc('https://relay.test/b/');
assert.equal(p.pcPass(), '', 'another PC never gets A\'s pass');
p.setPc('https://evil.test/a/');
assert.equal(p.pcPass(), '');
p.setPc('');
assert.equal(p.pcPass(), '', 'unlinked: nothing to send');
p.setPc('https://relay.test/a/');
assert.equal(p.pcPass(), 'pass-for-a', 'back on A, its pass is still there');

// A pass that comes back for another PC (asked before a switch) never becomes A's.
p = page({}, 'https://relay.test/a/');
p.savePcPass('pass-for-a', 'https://relay.test/a/');
p.savePcPass('pass-for-b', 'https://relay.test/b/');
assert.equal(p.pcPass(), 'pass-for-a', 'B\'s pass is not saved as A\'s');
p.setPc('https://relay.test/b/');
assert.equal(p.pcPass(), '', 'nor handed to B from the main slot');
p.savePcPass('stray', '');
assert.equal(p.pcPass(), '', 'a pass with no PC is never kept');

// A phone paired before this change keeps its pass for the PC it is linked to.
p = page({ pc: 'https://relay.test/a/', pcPass: 'old-pass' }, 'https://relay.test/a/');
assert.equal(p.pcPass(), 'old-pass');
p.setPc('https://relay.test/b/');
assert.equal(p.pcPass(), '');

console.log('pcpass: ok');

// Copy setup asked PC A, then the phone switched to PC B before A answered:
// none of A's answer is used (no setup applied, no pass saved for B or A's slot).
(async () => {
  const cs = html.indexOf('  $("copy-setup").onclick = async () => {');
  const ce = html.indexOf('\n  };', cs) + 5;
  assert.ok(cs > 0 && ce > cs, 'the copy-setup handler must be in the page');
  const run = async (switchTo) => {
    const els = {};
    const $ = (id) => (els[id] ||= { className: '', textContent: '', value: '' });
    const applied = [];
    let answer;
    const ctx = page({}, 'https://relay.test/a/');
    Object.assign(ctx, {
      $, isIOS: false, applied,
      window: { IzukiCore: { applySetup: (s) => applied.push(s) } },
      fetch: () => new Promise((ok) => { answer = ok; }),
    });
    vm.runInContext(`${html.slice(cs, ce)}`, ctx);
    const done = els['copy-setup'].onclick();
    if (switchTo) ctx.setPc(switchTo);
    answer({ json: async () => ({ ok: true, setup: { from: 'A' }, token: 'pass-for-a' }) });
    await done;
    return { applied, said: els['setup-result'].textContent, ctx };
  };
  const stale = await run('https://relay.test/b/');
  assert.deepEqual(stale.applied, [], 'A\'s setup is not applied on B');
  assert.equal(stale.ctx.pcPass(), '', 'B gets no pass');
  stale.ctx.setPc('https://relay.test/a/');
  assert.equal(stale.ctx.pcPass(), '', 'and the stale answer saved nothing for A either');
  assert.match(stale.said, /switched PCs/);
  const same = await run(null);
  assert.deepEqual(same.applied, [{ from: 'A' }], 'unchanged PC: the setup is applied');
  assert.equal(same.ctx.pcPass(), 'pass-for-a');
  console.log('copy setup ignores a switched PC: ok');
})().catch((e) => { console.error(e); process.exit(1); });
