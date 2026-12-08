// Why a reply had no web search: the reason the first try learned (Google
// refused search, today's search allowance ran out, too slow to start) must
// survive the retry without search, because the phone's search tool hands it
// to the person as the error. Runs the page's own gemini() with Google faked.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.resolve(__dirname, '../../docs/app/index.html'), 'utf8');

const from = html.indexOf('  function stallGuard(');
const end = html.indexOf('  /** The chosen other brain');
assert.ok(from > 0 && end > from, 'gemini() must be in the page');

const sse = (text) => {
  const bytes = new TextEncoder().encode('data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }) + '\n');
  let sent = false;
  return { ok: true, status: 200, body: { getReader: () => ({ read: async () => (sent ? { done: true } : ((sent = true), { value: bytes, done: false })) }) } };
};
const fail = (status, message) => {
  const r = { ok: false, status, json: async () => ({ error: { message } }) };
  r.clone = () => r;
  return r;
};

// A fresh page each time; `first` answers the request that offers search.
function page(first) {
  const calls = [];
  const ctx = vm.createContext({
    TextDecoder, TextEncoder, AbortController, setTimeout, clearTimeout, console,
    fetch: async (url, init) => {
      const withTools = JSON.parse(init.body).tools != null;
      calls.push(withTools);
      if (withTools) {
        if (typeof first === 'function') return first();
        if (first === 'slow') {
          const e = new Error('aborted');
          e.name = 'AbortError';
          throw e;
        }
        return first;
      }
      return sse('From what I know.');
    },
  });
  vm.runInContext(
    `const store = { get: (k, d) => d, set() {} };
     const key = 'test-key', speechLanguage = 'auto', brain = 'gemini', brainKeys = {};
     let requestAbort = null, requestEnd = 0;
     const systemPrompt = () => 'system', note = () => {}, bug = () => {}, stage = () => {}, fact = () => {};
     const groundingSources = (c, have) => have;
     var turnMeta = { search: { offered: false, queries: [], found: 0, used: false, why: '', sources: [], snips: {} } };
     ${html.slice(from, end)}
     globalThis.ask = async (q, before = '', bare = undefined) => {
       const mine = (turnMeta = { search: { offered: false, queries: [], found: 0, used: false, why: before, sources: [], snips: {} } });
       const said = await gemini([{ role: 'user', parts: [{ text: q }] }], null, undefined, bare);
       return { said, search: mine.search };
     };`,
    ctx,
  );
  return { ask: ctx.ask, calls };
}

(async () => {
  // Today's search allowance used up: answered without search, and says so.
  let p = page(fail(429, 'Resource has been exhausted'));
  let r = await p.ask("what's the news today?");
  assert.equal(r.said, 'From what I know.');
  assert.deepEqual(p.calls, [true, false]);
  assert.equal(r.search.offered, false);
  assert.equal(r.search.why, "Web search: today's search allowance is used up.");
  // The next question in that hour isn't offered search, and the reason names both causes.
  r = await p.ask('any news today?');
  assert.match(r.search.why, /off for an hour.*allowance/);

  // Google refused the search tool.
  p = page(fail(400, 'Search grounding is not supported for this model'));
  r = await p.ask("what's the weather today?");
  assert.equal(r.search.why, 'Web search: Google refused it for this answer.');

  // No first answer in time with search attached: retried without, and says why.
  p = page('slow');
  r = await p.ask('latest news?');
  assert.equal(r.said, 'From what I know.');
  assert.match(r.search.why, /too slow to start/);

  // A question that doesn't need the web never offers it, and says just that.
  p = page(null);
  r = await p.ask('tell me a joke');
  assert.deepEqual(p.calls, [false]);
  assert.equal(r.search.why, "Web search: not attempted — this question didn't need it.");

  // Another brain's reason never sticks to Gemini's answer (Groq 429 on a screen
  // question falls back to a Gemini call without search): CodeRabbit on #276.
  p = page(null);
  r = await p.ask("what's the news today?", "Web search: Groq can't search from Izuki — only Gemini can.", true);
  assert.equal(r.search.why, 'Web search: not offered for this answer.');

  // Two searches overlap (CodeRabbit on #276): the first one's retry without
  // search must not mark the second, still-running search as "not offered".
  let openA, openB;
  const gateA = new Promise((r) => (openA = r)), gateB = new Promise((r) => (openB = r));
  let n = 0;
  p = page(() => (++n === 1 ? gateA : gateB));
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const a = p.ask("what's the news today?");
  await tick();
  const b = p.ask('any sports news today?');
  await tick();
  openA(fail(429, 'Resource has been exhausted'));
  const ra = await a;
  openB(sse('Fresh results.'));
  const rb = await b;
  assert.equal(ra.search.why, "Web search: today's search allowance is used up.");
  assert.equal(rb.said, 'Fresh results.');
  assert.equal(rb.search.offered, true);

  console.log('search why: 14 checks passed');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
