'use strict';

/**
 * Scoring for the synthetic Windows recorder QA lab.
 *
 * The fixture produces a native event trace (real synthetic WinForms windows,
 * real Win32 focus calls, BM_CLICK / WM_SETTEXT control actions).
 *
 * - legacyMixedLines() models what the v1.0.246 watch.rs worker produces for
 *   that trace (unpinned capture: other apps' steps, typed boxes read at the
 *   next click, recorder Done click attributed to the app behind Izuki). It is
 *   only a test model and never runs in the product.
 * - evaluateScenario() feeds those mixed lines through the real product helper
 *   src/lib/watchSteps.ts (the code ShowMeOnce uses to pin and save) and checks
 *   that pinning the app plus removing the hinted recorder Done click yields
 *   the clean, replayable step list expected from the fixed backend.
 * - evaluateOutcome() checks the app's own real state (display and window
 *   title) against the task's expected outcome, so a changed-but-wrong result
 *   is never counted as success.
 */

const PINNED_APP = 'qacalc.exe';
const NOTES_APP = 'qanotes.exe';
const OVERLAY_APP = 'qaoverlay.exe';
const SYNTHETIC_NOTE_FIELD = 'Synthetic note';
const EXPECTED_OUTCOME = {
  'correct-success': { title: 'QA Calc result 6 (synthetic)', display: '6' },
  'false-success': { title: 'QA Calc result 6 (synthetic)', display: '6' },
};

function clickStep(control) {
  return `click the "${control}" button`;
}

function boxStep(text, field) {
  return `type "${text}" into "${field}"`;
}

function checkStep(title) {
  if (!title || title.length > 120 || title.includes('"') || title.toLowerCase().includes('izuki')) return null;
  return `then the window says "${title}"`;
}

/**
 * Model of the v1.0.246 watch.rs worker output for a synthetic native trace.
 * Mirrors watch.rs lines 128-171:
 *   - box_open read before the next click's app marker / step;
 *   - foreground_app() per click, adding `in <app>` when it changes;
 *   - no pinning: every app's clicks are kept;
 *   - foreground_app()/target_window() skips Izuki's own window and returns the
 *     real target behind it, so the synthetic overlay's Done click is
 *     attributed to the chosen app (the live repro symptom).
 */
function legacyMixedLines(scenario) {
  const lines = [];
  let openBox = null;
  let lastApp = '';
  const push = (s) => {
    if (s && lines[lines.length - 1] !== s && lines.length < 40) lines.push(s);
  };
  const useApp = (app) => {
    if (app && app !== lastApp) {
      push(`in ${app}`);
      lastApp = app;
    }
  };
  for (const ev of scenario.events) {
    if (ev.type === 'type') {
      openBox = ev;
      continue;
    }
    if (ev.type !== 'click') continue;
    if (openBox) {
      // The box got focus in openBox.app earlier; watch.rs reads its value
      // when the next click arrives.
      useApp(openBox.app);
      push(boxStep(openBox.text, openBox.field || SYNTHETIC_NOTE_FIELD));
      openBox = null;
    }
    let now = ev.foreground || ev.app || '';
    if (now === OVERLAY_APP) now = PINNED_APP; // target_window behind Izuki's own window
    useApp(now);
    push(clickStep(ev.control));
  }
  if (lines.some((s) => !s.startsWith('in '))) {
    const check = checkStep(scenario.result.titleAfter);
    if (check) lines.push(check);
  }
  return lines;
}

/** What the fixed backend + pinned review should save for this native trace. */
function expectedFixedSteps(scenario) {
  const steps = [`in ${PINNED_APP}`];
  for (const ev of scenario.events) {
    if (ev.type === 'click' && ev.app === PINNED_APP) steps.push(clickStep(ev.control));
  }
  const check = checkStep(scenario.result.titleAfter);
  if (steps.length > 1 && check) steps.push(check);
  return steps;
}

function evaluateOutcome(scenario) {
  const expected = EXPECTED_OUTCOME[scenario.id];
  if (!expected) return null;
  const titleBefore = scenario.result.titleBefore;
  const titleAfter = scenario.result.titleAfter;
  const display = scenario.result.display;
  // The recorder's automatic check is the window title at stop. It proves the
  // title changed, not that the task's expected answer was reached.
  const autoCheckTitle = titleAfter;
  const autoCheckPasses = !!autoCheckTitle && titleBefore !== autoCheckTitle;
  const checkPasses = titleAfter === expected.title && titleBefore !== expected.title;
  const displayMatches = display === expected.display;
  const stepsExecuted = true; // fixture throws if any native click did not take
  const verified = stepsExecuted && checkPasses;
  const falseSuccess = verified && !displayMatches;
  const pass = scenario.id === 'correct-success' ? verified && !falseSuccess : !verified && !falseSuccess;
  return {
    expected,
    titleBefore,
    titleAfter,
    display,
    autoCheckTitle,
    autoCheckPasses,
    checkPasses,
    displayMatches,
    verified,
    falseSuccess,
    pass,
  };
}

function evaluateScenario(scenario, watchSteps) {
  const legacyLines = legacyMixedLines(scenario);
  const parsed = watchSteps.parseWatchLines(watchSteps.combineWatchSegments([legacyLines]));
  const choices = watchSteps.scopeChoices(parsed);
  const pinned = watchSteps.defaultPinnedApp(parsed);
  const stopIndexes = new Set();
  parsed.actions.forEach((action, index) => {
    if (watchSteps.looksLikeStopClick(action.line)) stopIndexes.add(index);
  });
  const beforeRemoval = watchSteps.savePlan(parsed, pinned, new Set(), true);
  const afterRemoval = watchSteps.savePlan(parsed, pinned, stopIndexes, true);
  const expectedSteps = expectedFixedSteps(scenario);
  const legacyInLines = legacyLines.filter((l) => l.startsWith('in '));
  const savedInLines = afterRemoval.steps.filter((l) => l.startsWith('in '));
  const outcome = evaluateOutcome(scenario);

  const checks = {
    pinnedDefault: pinned === PINNED_APP,
    singlePin: savedInLines.length === 1 && savedInLines[0] === `in ${PINNED_APP}`,
    matchesExpected: JSON.stringify(afterRemoval.steps) === JSON.stringify(expectedSteps),
    checkSeparate:
      parsed.check === checkStep(scenario.result.titleAfter) &&
      !parsed.actions.some((a) => a.line.startsWith('then the window says')),
    stopClickFlagged:
      stopIndexes.size >= 1 && beforeRemoval.kept.some(({ action }) => watchSteps.looksLikeStopClick(action.line)),
    noForeignTextInSaved: !afterRemoval.steps.some(
      (l) => l.includes('SYNTHETIC QA TEXT') || l.includes('Append synthetic line')
    ),
    noDoneInSaved: !afterRemoval.steps.some((l) => l === clickStep('Done')),
    otherAppsLeftOut: afterRemoval.kept.every(({ action }) => action.app.toLowerCase() === PINNED_APP),
  };

  if (scenario.id === 'unrelated-input') {
    checks.legacyReproduced =
      legacyLines.some((l) => l.includes('SYNTHETIC QA TEXT')) && parsed.apps.length >= 2;
  } else if (scenario.id === 'rapid-focus-changes') {
    checks.legacyReproduced = parsed.apps.length >= 2 && legacyInLines.length >= 3;
  } else if (scenario.id === 'repeated-foregrounding') {
    checks.legacyReproduced =
      legacyLines.filter((l) => l === `in ${PINNED_APP}`).length >= 3 &&
      savedInLines.length === 1;
  } else {
    checks.legacyReproduced =
      beforeRemoval.kept.some(({ action }) => action.line === clickStep('Done')) && stopIndexes.size === 1;
  }
  if (outcome) checks.outcome = outcome.pass && outcome.falseSuccess === false;

  return {
    id: scenario.id,
    title: scenario.title,
    passed: Object.values(checks).every(Boolean),
    checks,
    pinned,
    apps: choices,
    legacyApps: parsed.apps,
    legacyLines,
    hintSteps: parsed.actions.filter((_, index) => stopIndexes.has(index)).map((a) => a.line),
    beforeRemoval: {
      steps: beforeRemoval.steps,
      kept: beforeRemoval.kept.length,
      dropped: parsed.actions.length - beforeRemoval.kept.length,
    },
    savedSteps: afterRemoval.steps,
    expectedSteps,
    check: parsed.check,
    outcome,
    focusLog: scenario.events
      .filter((e) => e.type === 'focus')
      .map((e) => ({ atMs: e.atMs, want: e.want, method: e.method, moved: e.moved, actual: e.actual })),
    nativeResult: {
      titleBefore: scenario.result.titleBefore,
      titleAfter: scenario.result.titleAfter,
      display: scenario.result.display,
      foregroundAtStop: scenario.result.foregroundAtStop,
      durationMs: scenario.result.durationMs,
    },
  };
}

function percentile(sorted, p) {
  if (!sorted.length) return null;
  const rank = Math.ceil((p / 100) * sorted.length);
  return sorted[Math.min(sorted.length - 1, Math.max(0, rank - 1))];
}

function summarizeSamples(samples, key) {
  const values = samples.map((s) => s[key]).filter(Number.isFinite).sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  return {
    n: values.length,
    min: values.length ? values[0] : null,
    p50: percentile(values, 50),
    p95: percentile(values, 95),
    max: values.length ? values[values.length - 1] : null,
    mean: values.length ? Math.round((sum / values.length) * 10) / 10 : null,
  };
}

function summarizeLatency(fixture) {
  const out = {
    runsPerMode: fixture.latency.runsPerMode,
    warmupsDiscarded: fixture.latency.warmupsDiscarded,
    definitions: fixture.latency.definitions,
    samples: {},
  };
  for (const mode of ['focus', 'background']) {
    const samples = fixture.latency[mode].samples || [];
    const wanted = mode === 'focus' ? PINNED_APP : NOTES_APP;
    out[mode] = {
      n: samples.length,
      expectedForeground: wanted,
      foregroundAtFirstMatched: samples.filter((s) => s.foregroundAtFirst === wanted).length,
      foregroundAtStopMatched: samples.filter((s) => s.foregroundAtStop === wanted).length,
      startToFirstMs: summarizeSamples(samples, 'startToFirstMs'),
      totalMs: summarizeSamples(samples, 'totalMs'),
    };
    out.samples[mode] = samples;
  }
  return out;
}

function summarizeFocus(fixture) {
  const events = [];
  const methods = {};
  let moved = 0;
  for (const scenario of fixture.scenarios) {
    for (const e of scenario.events) {
      if (e.type !== 'focus') continue;
      if (e.moved) moved++;
      methods[e.method] = (methods[e.method] || 0) + 1;
      events.push({ scenario: scenario.id, want: e.want, method: e.method, moved: e.moved, actual: e.actual });
    }
  }
  return { total: events.length, moved, methods, events };
}

function evaluateFixture(fixture, watchSteps) {
  const cases = fixture.scenarios.map((scenario) => evaluateScenario(scenario, watchSteps));
  const latency = summarizeLatency(fixture);
  const focus = summarizeFocus(fixture);
  const verified = cases.filter((c) => c.outcome && c.outcome.verified).length;
  const safeFalseSuccessStops = cases.filter(
    (c) => c.outcome && c.id !== 'correct-success' && !c.outcome.verified
  ).length;
  const falseSuccess = cases.reduce((n, c) => n + (c.outcome && c.outcome.falseSuccess ? 1 : 0), 0);
  const scores = {
    casesTotal: cases.length,
    casesPassed: cases.filter((c) => c.passed).length,
    legacyLeaksReproduced: cases.filter((c) => c.checks.legacyReproduced).length,
    cleanSavedCases: cases.filter((c) => c.checks.matchesExpected && c.checks.singlePin).length,
    verifiedSuccesses: verified,
    safeFalseSuccessStops,
    falseSuccess,
  };
  return { cases, scores, latency, focus };
}

function assertSanitized(text) {
  const forbidden = [/[A-Za-z]:\\Users\\/i, /AppData\\Local\\Temp/i, /"hwnd"\s*:/i, /"pid"\s*:/i];
  for (const re of forbidden) {
    if (re.test(text)) throw new Error(`Refusing to publish unsanitized fixture output (${re})`);
  }
}

module.exports = {
  PINNED_APP,
  NOTES_APP,
  OVERLAY_APP,
  SYNTHETIC_NOTE_FIELD,
  EXPECTED_OUTCOME,
  clickStep,
  boxStep,
  checkStep,
  legacyMixedLines,
  expectedFixedSteps,
  evaluateOutcome,
  evaluateScenario,
  evaluateFixture,
  summarizeLatency,
  summarizeFocus,
  summarizeSamples,
  percentile,
  assertSanitized,
};
