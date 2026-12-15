// Pure regression checks for the ShowMeOnce scope/check helper (src/lib/watchSteps.ts),
// the synthetic Windows QA contract model, and the checked-in sanitized baseline.
// No browser, no Tauri, no native windows; safe for CI on any OS.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
const contract = require(path.join(root, 'tools/windows-qa/contract.cjs'));
const baselinePath = path.join(root, 'tools/windows-qa/baselines/2026-12-15-freebuff-win-qa-ux.json');

async function loadWatchSteps() {
  const result = await build({
    entryPoints: [path.join(root, 'src/lib/watchSteps.ts')],
    bundle: true,
    write: false,
    platform: 'node',
    format: 'cjs',
  });
  const module = { exports: {} };
  new Function('module', 'exports', 'require', result.outputFiles[0].text)(module, module.exports, require);
  return module.exports;
}

const w = await loadWatchSteps();
const SYNTHETIC = 'SYNTHETIC QA TEXT - never personal data';

// ---- parsing the mixed synthetic v1.0.246-style recording ----
const mixed = [
  'in qacalc.exe',
  'click the "4" button',
  'click the "+" button',
  'click the "2" button',
  'click the "=" button',
  'in qanotes.exe',
  `type "${SYNTHETIC}" into "Synthetic note"`,
  'click the "Append synthetic line" button',
  'in qacalc.exe',
  'click the "Done" button',
  'then the window says "QA Calc result 6 (synthetic)"',
];
const parsed = w.parseWatchLines(mixed);
assert.deepEqual(parsed.apps, ['qacalc.exe', 'qanotes.exe']);
assert.equal(parsed.actions.length, 7, 'scope and check lines are not actions');
assert.equal(parsed.actions[5].app, 'qanotes.exe');
assert.equal(parsed.check, 'then the window says "QA Calc result 6 (synthetic)"');
assert.equal(parsed.actions.some((a) => a.line.startsWith('then the window says')), false, 'check is separate');
assert.equal(w.checkTitle(parsed.check), 'QA Calc result 6 (synthetic)');
assert.equal(w.checkTitle('click the "Done" button'), null);
assert.deepEqual(w.scopeChoices(parsed), [
  { app: 'qacalc.exe', count: 5 },
  { app: 'qanotes.exe', count: 2 },
]);
assert.equal(w.defaultPinnedApp(parsed), 'qacalc.exe', 'the app with the most steps is pinned first');

// ---- pinning drops other apps, one in-line, and the Done click is flagged ----
const before = w.savePlan(parsed, w.defaultPinnedApp(parsed), new Set(), true);
assert.equal(before.steps.filter((l) => l.startsWith('in ')).length, 1, 'one in-line even from mixed scope markers');
assert.equal(before.steps[0], 'in qacalc.exe');
assert.equal(before.steps.some((l) => l.includes(SYNTHETIC)), false, 'other app typing is dropped by the pin');
assert.equal(before.steps.some((l) => l.includes('Append synthetic line')), false, 'other app clicks are dropped by the pin');
assert.equal(before.steps.includes('click the "Done" button'), true, 'the recorder Done click stays visible until flagged/removed');
const doneIndexes = new Set(parsed.actions.map((a, i) => (w.looksLikeStopClick(a.line) ? i : -1)).filter((i) => i >= 0));
assert.deepEqual([...doneIndexes], [6], 'the Done click is detected for the review hint');
const after = w.savePlan(parsed, 'qacalc.exe', doneIndexes, true);
assert.deepEqual(after.steps, [
  'in qacalc.exe',
  'click the "4" button',
  'click the "+" button',
  'click the "2" button',
  'click the "=" button',
  'then the window says "QA Calc result 6 (synthetic)"',
]);
assert.equal(w.looksLikeStopClick('click the "Done" button'), true);
assert.equal(w.looksLikeStopClick('click the "Done" menu item'), false, 'only a Done button is hinted, not any Done control');
assert.equal(w.looksLikeStopClick('type "Done" into "Note"'), false);

// ---- pinning another app keeps only its steps (including its typed step) ----
const notesPin = w.savePlan(parsed, 'QANOTES.EXE', new Set(), true);
assert.deepEqual(notesPin.steps, [
  'in qanotes.exe',
  `type "${SYNTHETIC}" into "Synthetic note"`,
  'click the "Append synthetic line" button',
  'then the window says "QA Calc result 6 (synthetic)"',
]);
assert.equal(notesPin.app, 'qanotes.exe', 'pinned app name is canonical');

// ---- check toggle / no check / removals / empty ----
const noCheck = w.savePlan(parsed, 'qacalc.exe', doneIndexes, false);
assert.equal(noCheck.check, null);
assert.equal(noCheck.steps.some((l) => l.startsWith('then the window says')), false, 'check can be left out');
assert.equal(noCheck.steps.filter((l) => l.startsWith('in ')).length, 1, 'pinned app line remains without a check');
const noCheckRecording = w.parseWatchLines(['in qacalc.exe', 'click the "4" button']);
assert.equal(noCheckRecording.check, null);
assert.deepEqual(w.savePlan(noCheckRecording, 'qacalc.exe', new Set(), true).steps, [
  'in qacalc.exe',
  'click the "4" button',
]);
const allRemoved = w.savePlan(noCheckRecording, 'qacalc.exe', new Set([0]), true);
assert.deepEqual(allRemoved.kept, []);
assert.deepEqual(allRemoved.steps, [], 'no kept steps means nothing to save');

// ---- no app marker: allowed, no invented in-line ----
const unscoped = w.parseWatchLines(['click the "Save" button', 'then the window says "Saved"']);
assert.deepEqual(unscoped.apps, []);
assert.equal(w.defaultPinnedApp(unscoped), '');
assert.deepEqual(w.savePlan(unscoped, '', new Set(), true).steps, [
  'click the "Save" button',
  'then the window says "Saved"',
]);

// ---- repeated foregrounding / repeated in-lines / case variants dedupe to one line ----
const repeated = w.parseWatchLines([
  'in qacalc.exe',
  'click the "4" button',
  'in qanotes.exe',
  'click the "Append synthetic line" button',
  'in qacalc.exe',
  'click the "+" button',
  'in QACALC.EXE',
  'click the "2" button',
  'in qacalc.exe',
  'click the "=" button',
]);
assert.deepEqual(w.scopeChoices(repeated), [
  { app: 'qacalc.exe', count: 4 },
  { app: 'qanotes.exe', count: 1 },
]);
const repeatedPlan = w.savePlan(repeated, 'qacalc.exe', new Set(), true);
assert.equal(repeatedPlan.steps.filter((l) => l.startsWith('in ')).length, 1);
assert.deepEqual(repeatedPlan.kept.map((k) => k.action.line), [
  'click the "4" button',
  'click the "+" button',
  'click the "2" button',
  'click the "=" button',
]);
// A tie pins the app seen first, not an ambiguous alphabetically-earlier app.
const tie = w.parseWatchLines(['in zeta.exe', 'click the "A" button', 'in alpha.exe', 'click the "B" button']);
assert.equal(w.defaultPinnedApp(tie), 'zeta.exe');

// ---- pause/resume segments: combine lines, keep only the latest check ----
const combined = w.combineWatchSegments([
  ['in qacalc.exe', 'click the "4" button', 'then the window says "QA Calculator (synthetic)"'],
  [
    'in qacalc.exe',
    'click the "+" button',
    'in qanotes.exe',
    'click the "Append synthetic line" button',
    'in qacalc.exe',
    'click the "Done" button',
    'then the window says "QA Calc result 6 (synthetic)"',
  ],
]);
assert.equal(combined.filter((l) => l.startsWith('then the window says')).length, 1, 'only the latest check survives');
assert.equal(combined[combined.length - 1], 'then the window says "QA Calc result 6 (synthetic)"');
const combinedParsed = w.parseWatchLines(combined);
assert.equal(combinedParsed.check, 'then the window says "QA Calc result 6 (synthetic)"', 'the paused check is dropped');
assert.equal(combinedParsed.actions.length, 4);
assert.equal(w.savePlan(combinedParsed, 'qacalc.exe', new Set([3]), true).steps.filter((l) => l.startsWith('in ')).length, 1);

// ---- the legacy model reproduces the leak on a synthetic native-like trace ----
const inlineTrace = {
  id: 'unrelated-input',
  events: [
    { type: 'focus', want: 'qacalc.exe', method: 'SetForegroundWindow', moved: true, actual: 'qacalc.exe' },
    { type: 'click', app: 'qacalc.exe', control: '4', foreground: 'qacalc.exe' },
    { type: 'click', app: 'qacalc.exe', control: '+', foreground: 'qacalc.exe' },
    { type: 'click', app: 'qacalc.exe', control: '2', foreground: 'qacalc.exe' },
    { type: 'click', app: 'qacalc.exe', control: '=', foreground: 'qacalc.exe' },
    { type: 'type', app: 'qanotes.exe', field: 'Synthetic note', text: SYNTHETIC, foreground: 'qanotes.exe' },
    { type: 'click', app: 'qanotes.exe', control: 'Append synthetic line', foreground: 'qanotes.exe' },
    { type: 'click', app: 'qaoverlay.exe', control: 'Done', foreground: 'qaoverlay.exe' },
  ],
  result: { titleBefore: 'QA Calculator (synthetic)', titleAfter: 'QA Calc result 6 (synthetic)', display: '6' },
};
const legacy = contract.legacyMixedLines(inlineTrace);
assert.ok(legacy.includes('in qanotes.exe'));
assert.ok(legacy.includes(`type "${SYNTHETIC}" into "Synthetic note"`));
assert.ok(legacy.includes('in qacalc.exe'));
assert.ok(legacy.includes('click the "Done" button'), 'overlay Done click is attributed to the app behind (like the live repro)');
const inlineEval = contract.evaluateScenario(inlineTrace, w);
assert.equal(inlineEval.passed, true, JSON.stringify(inlineEval.checks));
assert.deepEqual(inlineEval.savedSteps, [
  'in qacalc.exe',
  'click the "4" button',
  'click the "+" button',
  'click the "2" button',
  'click the "=" button',
  'then the window says "QA Calc result 6 (synthetic)"',
]);

// ---- false success guard: a changed title with the wrong result is not verified ----
const correctOutcome = contract.evaluateOutcome({
  id: 'correct-success',
  result: { titleBefore: 'QA Calculator (synthetic)', titleAfter: 'QA Calc result 6 (synthetic)', display: '6' },
});
assert.equal(correctOutcome.verified, true);
assert.equal(correctOutcome.falseSuccess, false);
const wrongOutcome = contract.evaluateOutcome({
  id: 'false-success',
  result: { titleBefore: 'QA Calculator (synthetic)', titleAfter: 'QA Calc result 7 (synthetic)', display: '7' },
});
assert.equal(wrongOutcome.autoCheckPasses, true, 'the recorder auto-check would accept the observed title');
assert.equal(wrongOutcome.checkPasses, false, 'expected-outcome check rejects the wrong result');
assert.equal(wrongOutcome.verified, false);
assert.equal(wrongOutcome.falseSuccess, false);
assert.equal(wrongOutcome.pass, true);

// ---- checked-in native evidence baseline (generated on Windows by run.cjs) ----
assert.ok(fs.existsSync(baselinePath), `baseline exists: ${baselinePath}`);
const baselineText = fs.readFileSync(baselinePath, 'utf8');
contract.assertSanitized(baselineText);
assert.equal(/Solomon|Nwachukwu/i.test(baselineText), false, 'no owner name in published evidence');
const baseline = JSON.parse(baselineText);
assert.equal(baseline.schema, 'izuki-windows-qa-baseline/1');
assert.equal(baseline.syntheticOnly, true);
assert.equal(baseline.scores.casesTotal, 5);
assert.equal(baseline.scores.casesPassed, 5, 'all synthetic native cases pass');
assert.equal(baseline.scores.cleanSavedCases, 5);
assert.equal(baseline.scores.verifiedSuccesses, 1);
assert.equal(baseline.scores.safeFalseSuccessStops, 1);
assert.equal(baseline.scores.falseSuccess, 0, 'false success must stay 0');
assert.equal(baseline.cleanup.ownProcessesStopped, true);
assert.equal(baseline.cleanup.foregroundRestored, true);
assert.equal(baseline.scenarios.length, 5);
for (const scenario of baseline.scenarios) {
  assert.equal(scenario.passed, true, scenario.id);
  assert.equal(scenario.pinned, 'qacalc.exe', scenario.id);
  assert.equal(scenario.savedSteps.filter((l) => l.startsWith('in ')).length, 1, `${scenario.id}: one in-line`);
  assert.equal(scenario.savedSteps.some((l) => l.includes(SYNTHETIC)), false, `${scenario.id}: no synthetic notes text`);
  assert.equal(scenario.savedSteps.includes('click the "Done" button'), false, `${scenario.id}: no recorder Done click`);
  assert.equal(scenario.check && scenario.check.startsWith('then the window says "'), true, scenario.id);
  assert.ok(scenario.hintSteps.includes('click the "Done" button'), `${scenario.id}: Done click hint`);
}
const baselineCorrect = baseline.scenarios.find((s) => s.id === 'correct-success');
const baselineFalse = baseline.scenarios.find((s) => s.id === 'false-success');
assert.equal(baselineCorrect.outcome.verified, true);
assert.equal(baselineFalse.outcome.verified, false);
assert.equal(baselineFalse.outcome.falseSuccess, false);

// ---- latency baseline: enough runs, p50/p95 present, foreground as intended ----
const runs = baseline.latency.runsPerMode;
assert.ok(runs >= 20, `baseline has at least 20 runs per mode (got ${runs})`);
for (const mode of ['focus', 'background']) {
  const m = baseline.latency[mode];
  assert.equal(m.n, runs, `${mode}: sample count`);
  assert.equal(m.foregroundAtFirstMatched, runs, `${mode}: foreground was as intended at first action`);
  assert.equal(m.foregroundAtStopMatched, runs, `${mode}: foreground was as intended at stop`);
  for (const metric of ['startToFirstMs', 'totalMs']) {
    assert.equal(m[metric].n, runs);
    assert.ok(Number.isFinite(m[metric].p50), `${mode}.${metric}.p50`);
    assert.ok(Number.isFinite(m[metric].p95), `${mode}.${metric}.p95`);
    assert.ok(m[metric].p50 <= m[metric].p95);
    assert.ok(m[metric].min <= m[metric].p50 && m[metric].p95 <= m[metric].max);
  }
}
assert.equal(baseline.focus.total > 0 && baseline.focus.total === baseline.focus.moved, true, 'every native focus request moved focus');
assert.ok(Object.keys(baseline.focus.methods).length > 0, 'evidence names the mechanism that actually moved focus');
assert.ok(/SetForegroundWindow/.test(JSON.stringify(baseline.focus.methods)), 'focus mechanisms are named');

console.log(
  `Windows QA helper + baseline checks passed: mixed-app pinning, check separation, pause/resume dedupe, ${baseline.scores.casesPassed}/${baseline.scores.casesTotal} native cases, falseSuccess 0, latency n=${runs} per mode with p50/p95.`
);
