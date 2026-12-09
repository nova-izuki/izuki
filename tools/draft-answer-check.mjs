// The Stage's "Draft a reply" shows the draft's own answer, never another
// request's: a wrong pick shows someone a reply to a different email.
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const { outputFiles } = await build({ entryPoints: ['src/lib/draftAnswer.ts'], bundle: true, write: false, platform: 'node', format: 'cjs' });
const module = { exports: {} };
new Function('module', 'exports', outputFiles[0].text)(module, module.exports);
const { draftAnswer, DRAFT_UNFINISHED } = module.exports;

const from = 1000, before = 7;
// Its own line, said during its request (seq 8).
assert.equal(draftAnswer({ text: 'Draft: Hi Sam…', at: 1500, seq: 8 }, from, before, 8), 'Draft: Hi Sam…');
// An instant command that never takes a number still counts as its own (seq 7).
assert.equal(draftAnswer({ text: 'Which email?', at: 1500, seq: 7 }, from, before, 7), 'Which email?');
// A newer request cut it off and said something: never shown as the draft.
assert.equal(draftAnswer({ text: 'Opening Spotify.', at: 1600, seq: 9 }, from, before, 9), DRAFT_UNFINISHED);
// Stop pressed mid-draft (seq moved on, nothing said since).
assert.equal(draftAnswer({ text: 'Draft: Hi Sam…', at: 1500, seq: 8 }, from, before, 9), DRAFT_UNFINISHED);
// A line from before the draft was asked.
assert.equal(draftAnswer({ text: 'Earlier answer', at: 900, seq: 7 }, from, before, 8), DRAFT_UNFINISHED);
// Nothing said at all.
assert.equal(draftAnswer(null, from, before, 8), DRAFT_UNFINISHED);
console.log('ok 6 cases: the draft keeps its own answer; a cut-off draft says so');
