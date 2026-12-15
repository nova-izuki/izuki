// The live words box and the "answer is in" signal: the spinner goes when the
// answer arrives (not after it's been spoken, not on an older request's tail),
// and half-heard words never stay up after a listen ends with nothing.
// Synthetic text only. Run: node tools/live-words-check.mjs
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

const { outputFiles } = await build({ entryPoints: ['src/lib/liveWords.ts'], bundle: true, write: false, platform: 'node', format: 'cjs' });
const module = { exports: {} };
new Function('module', 'exports', outputFiles[0].text)(module, module.exports);
const { dropWakeWord, liveWords, whenAnswered } = module.exports;

// Partial and final words read the same: the wake word is dropped from both.
assert.equal(dropWakeWord("Hey Nova, what's the time"), "what's the time");
assert.equal(dropWakeWord('ok izuki open notes'), 'open notes');
assert.equal(dropWakeWord('hey nova'), 'hey nova', 'the wake word alone is kept until words follow');
assert.equal(dropWakeWord('what is nova'), 'what is nova');

// The box: partials, then final; a dropped listen clears only half-heard words.
const shown = [];
const box = liveWords((text, final) => shown.push([text, final]));
box.partial('…');
box.partial('set a tim');
box.drop();
assert.deepEqual(shown.at(-1), ['', false], 'an unclear or cancelled listen takes its partial down');
box.final('set a timer for five minutes');
const before = shown.length;
box.drop();
assert.equal(shown.length, before, "a listen ending later never wipes final words still on show");
box.partial('dummy follow up');
box.final('dummy follow up question');
assert.deepEqual(shown.at(-1), ['dummy follow up question', true]);
box.clear();
assert.deepEqual(shown.at(-1), ['', false]);

// The spinner: done once, when this request's thinking goes on then off.
const run = (events) => {
  let calls = 0;
  const feed = whenAnswered(() => calls++);
  events.forEach(feed);
  return calls;
};
assert.equal(run([true, false]), 1, 'answer in: spinner goes without another click');
assert.equal(run([false, true, false]), 1, "an older request's late 'off' before this one starts is ignored");
assert.equal(run([false]), 0, 'a stale off alone never ends a request that has not started');
assert.equal(run([true, false, true, false]), 1, 'back-to-back thinking after the answer does not fire twice');
assert.equal(run([true]), 0, 'still thinking: spinner stays');

// The engine routes every thinking change through think(), and a request's
// finally clears the flag only while it still owns it (a newer request's
// spinner must not vanish when an older one unwinds).
const src = readFileSync('src/components/VoiceEngine.tsx', 'utf8');
assert.equal((src.match(/emit\(EV\.thinking, false\)/g) || []).length, 0, 'no bare "thinking off" emits outside think()');
assert.equal((src.match(/thinkingNow\.current = (true|false);/g) || []).length, 0, 'thinkingNow changes only through think()');
assert.equal((src.match(/if \(thinkingFor\.current === at\) think\(false, at\);/g) || []).length, 2, 'both request finally blocks are owner-gated');
assert.ok(/const handover = on && thinkingFor\.current !== at;[\s\S]{0,80}if \(thinkingNow\.current === on && !handover\) return;/.test(src), 'a new request re-announces a spinner that is already on (PR-Agent c85612989e4d)');
assert.ok(/if \(!filler\) answered\?\.\(\);/.test(src) && (src.match(/,\s*answered\s*\)/g) || []).length >= 2, 'the fast lane ends thinking at its first real words, not after they are spoken (native run, 2026-12-15)');
assert.ok(!src.includes('showTranscript('),'the live words go through liveWords');
assert.ok(/onNothing: \(why\) => \{\s*\/\/[^\n]*\n\s*words\.drop\(\);/.test(src), 'every no-result listen drops its half-heard words first');

// The bubble and the ask bar follow the same flag.
for (const f of ['src/components/FloatingChat.tsx', 'src/components/AskBar.tsx']) {
  assert.ok(readFileSync(f, 'utf8').includes('whenAnswered('), `${f} ends its spinner when the answer is in`);
}
console.log('live words: all checks passed');
