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
