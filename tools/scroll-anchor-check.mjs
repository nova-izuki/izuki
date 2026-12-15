// Pure scroll-anchoring helpers used by ChatTab. Runs offline (no browser):
// checks the follow threshold and the anchored-vs-follow decision that the
// browser test exercises end to end.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

const require = createRequire(import.meta.url);
const { outputFiles } = await build({
  entryPoints: ['src/lib/scrollAnchor.ts'],
  bundle: true,
  write: false,
  platform: 'node',
  format: 'cjs',
});
const mod = { exports: {} };
new Function('require', 'module', 'exports', outputFiles[0].text)(require, mod, mod.exports);
const { FOLLOW_SLACK_PX, distanceFromBottom, isAtBottom, followActionFor, findScrollParent } = mod.exports;

const box = (scrollHeight, scrollTop, clientHeight) => ({ scrollHeight, scrollTop, clientHeight });

// Smoke: module exports exist.
assert.equal(typeof findScrollParent, 'function');
assert.equal(typeof followActionFor, 'function');
assert(FOLLOW_SLACK_PX > 0 && FOLLOW_SLACK_PX <= 80, 'follow slack stays small so a real scroll-up anchors');

// At the bottom, or within the slack while following, new text should follow.
assert.equal(distanceFromBottom(box(3000, 2220, 720)), 60);
assert.equal(distanceFromBottom(box(3000, 2280, 720)), 0);
assert.equal(distanceFromBottom(box(3000, 5000, 720)), 0, 'overscroll clamps to zero distance');
assert.equal(isAtBottom(box(3000, 2280, 720)), true);
assert.equal(isAtBottom(box(3000, 2250, 720)), true, 'within slack counts as bottom');
assert.equal(isAtBottom(box(3000, 2200, 720), 32), false, 'slack is configurable');
assert.equal(followActionFor(true), 'follow');
assert.equal(followActionFor(false), 'hold');

// Two screens up during streaming: hold the reading position, never follow.
const before = box(3000, 500, 720);
assert.equal(distanceFromBottom(before), 1780);
assert.equal(isAtBottom(before), false);
assert.equal(followActionFor(isAtBottom(before)), 'hold');
// After more text streams below, the same scrollTop is still anchored (further from bottom).
const after = box(4100, 500, 720);
assert.equal(distanceFromBottom(after), 2880);
assert.equal(isAtBottom(after), false);
assert.equal(after.scrollTop, before.scrollTop, 'streaming below the viewport must not change scrollTop');
// Scroll back to the bottom: following resumes.
assert.equal(isAtBottom(box(4100, 3380, 720)), true);
assert.equal(followActionFor(isAtBottom(box(4100, 3380, 720))), 'follow');

console.log('Scroll anchor helpers: follow-at-bottom, anchored-while-up, distance/slack, and follow action pass.');
