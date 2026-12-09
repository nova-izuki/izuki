// The Stage's "Draft a reply" shows the draft's own answer, never another
// request's: a wrong pick shows someone a reply to a different email.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

const { outputFiles } = await build({ entryPoints: ['src/lib/draftAnswer.ts'], bundle: true, write: false, platform: 'node', format: 'cjs' });
const module = { exports: {} };
new Function('module', 'exports', outputFiles[0].text)(module, module.exports);
const { addSaid, draftAnswer, DRAFT_UNFINISHED } = module.exports;

const from = 1000, before = 7;
// Its own line, said during its request (seq 8).
assert.equal(draftAnswer({ text: 'Draft: Hi Sam…', at: 1500, seq: 8 }, from, before, 8), 'Draft: Hi Sam…');
// A line said after the draft was asked but stamped with the number before it
// (anything unnumbered that slipped through) is never the draft's.
assert.equal(draftAnswer({ text: 'Working on your email.', at: 1500, seq: 7 }, from, before, 8), DRAFT_UNFINISHED);
// The overlap CodeRabbit found: "what are you doing?" asked while the draft is
// spoken is an aside, so the draft's own line is still the last one recorded.
assert.equal(draftAnswer({ text: 'Draft: Hi Sam…', at: 1500, seq: 8 }, from, before, 8), 'Draft: Hi Sam…');
// A newer request cut it off and said something: never shown as the draft.
assert.equal(draftAnswer({ text: 'Opening Spotify.', at: 1600, seq: 9 }, from, before, 9), DRAFT_UNFINISHED);
// Stop pressed mid-draft (seq moved on, nothing said since).
assert.equal(draftAnswer({ text: 'Draft: Hi Sam…', at: 1500, seq: 8 }, from, before, 9), DRAFT_UNFINISHED);
// A line from before the draft was asked.
assert.equal(draftAnswer({ text: 'Earlier answer', at: 900, seq: 7 }, from, before, 8), DRAFT_UNFINISHED);
// Nothing said at all.
assert.equal(draftAnswer(null, from, before, 8), DRAFT_UNFINISHED);

// A streamed draft: every sentence of the request, in order, not just the last.
let said = addSaid({ text: 'Older answer.', at: 900, seq: 7 }, 'Draft:\nHi Sam,', 1500, 8);
said = addSaid(said, 'I will send the lab on Thursday. ', 1600, 8);
said = addSaid(said, 'Best, Alex', 1700, 8);
assert.equal(draftAnswer(said, from, before, 8), 'Draft:\nHi Sam, I will send the lab on Thursday. Best, Alex');

// Every reply handleRequest gives before it takes a request number must be an
// aside (the 6th argument, true), or it would be stamped with the draft's number.
const src = readFileSync('src/components/VoiceEngine.tsx', 'utf8');
const start = src.indexOf('const handleRequest = async');
const numbered = src.indexOf('const at = ++requestSeq;', start);
assert.ok(start > 0 && numbered > start, 'handleRequest and its request number were found');
const early = src.slice(start, numbered).match(/respond\([^;]*\);/g) ?? [];
assert.ok(early.length >= 2, 'the unnumbered replies were found');
for (const call of early) assert.match(call, /,\s*undefined,\s*true\)\s*;$/, `unnumbered reply must be an aside (…, undefined, true): ${call}`);
// The fast lane's "One sec, let me check." is said but never kept as the answer:
// chatLane marks it, and talkFast passes the mark on as respond()'s aside flag.
const lane = readFileSync('src/lib/conversation.ts', 'utf8');
assert.match(lane, /"One sec, let me check\.", false, mood, true\)/, 'chatLane marks its filler');
assert.match(src, /respond\(chunk, mood, true, !last, undefined, filler\)/, 'talkFast passes the filler mark to respond');
console.log(`ok 8 cases + ${early.length} unnumbered replies and the lane's filler are asides: the draft keeps its own answer; a cut-off draft says so`);
