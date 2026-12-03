# Unfamiliar-interface benchmark (#228)

A repeatable, test-only baseline for what Izuki's real browser controller can
discover and do on a page it was not written for.

It loads **the production** `src-tauri/src/browser-page.js` into a real
headless Edge/Chromium. It does not import the Rust planner, call a model, use a
provider key, start the desktop app, or touch user data. A missing controller
method is reported as **unsupported**; a backend capability that exists only in
Chromium is labelled **backend only** and does not count as an Izuki capability.

## Run it

From the repository root:

```bash
node tools/interface-bench/run.cjs --self-test
node tools/interface-bench/run.cjs \
  --out tools/interface-bench/baselines/2026-12-03-main.json \
  --seed 228
```

Use `--no-native` on a host without Windows UI Automation, or `--browser <path>`
to choose Edge/Chrome. `--headed` is useful when debugging a failure.

The default output is `tools/interface-bench/baseline.json`. The checked-in
baseline is `baselines/2026-12-03-main.json`. It runs the production controller
at blob `1750be80b3205ccd545eb91bdcb7c63050871733`, which has not changed between
runs; the commit a run was made on is recorded in
`environment.controllerHead`.

## Baseline, 2026-12-03

22 cases. **8 pass, 1 fail, 12 unsupported, 0 blocked.**

| Result | Cases |
| --- | --- |
| pass | standard button, text entry, offscreen control, disabled refusal, multi-step form, cross-panel workflow, recovery after an injected refusal, no duplicate write |
| unknown | small labelled checkbox: the DOM toggles, but the production snapshot still says `(empty) = on`, so the AI cannot verify it |
| fail | hover-only menu: listed and activated while `opacity:0` and `pointer-events:none` |
| unsupported | ARIA switch, ARIA combobox, ARIA slider, shadow DOM, same-origin iframe, cross-origin iframe, drag/reorder, text selection, clipboard, file upload, canvas, gridcell |
| backend only, not controller | drag works through CDP pointer events; text selection works through the browser Selection API; file upload works through `DOM.setFileInputFiles`; the browser clipboard write/read probe failed in this headless profile |

Measured on this host (one 2560×1440 screen):

- action outcome accuracy: **0.818** (9 of 11 attempted actions reached their
  external postcondition; this is not model accuracy)
- verified task completion: **0.409**
- verification coverage: **0.727** (8 of 11 attempts were verifiable through the
  controller's own snapshot)
- capability coverage: **0.364** (8 of 22 cases fully verified through the
  controller)
- recovery after the injected refusal: **1.0** (one verified retry)
- duplicate writes: **0**
- step latency: p50 **2.23 ms**, p95 **10.04 ms**, max **10.04 ms**
- harness CPU: **266 ms** over **5.37 s** wall (**4.95%**), Node peak RSS
  **74.6 MB**
- browser process-tree peak working set: **1.24 GB**; renderer JS heap at end:
  **16.3 MB**
- native Windows UIAutomation: **unsupported on this host**. The WinForms
  fixture exists and Windows exposed six names, but every element came back as
  `ControlType.Pane` with no Edit/Button/CheckBox/Slider pattern, so there is no
  semantic native action to score. The raw tree is in the baseline.
- multiple monitors: **not available** (one screen reported).

The exact failure list is in the JSON `cases` array. Rerunning should produce a
new timestamp and fresh latency/memory numbers, not a different capability
verdict. A second run on the rebased branch reproduced the same 8/1/12/0 split;
only latency, CPU and memory moved.

## What each case checks

The fixture is `fixture.cjs`; it is served from two local origins by
`server.cjs`. Sections are shown one at a time with `?case=<id>`. The IDs and
`data-*` attributes are for the test's postcondition check — the controller
never receives them and the page has no Izuki-specific selectors or prompt
text.

- `standard`, `text`, `offscreen`: discovery, action, postcondition.
- `checkbox`: a normal `<label for>` control at 13×13 px; checks the label and
  checked state are observable, not just that the DOM changed.
- `switch`, `combo`, `slider`, `grid`, `canvas`: ARIA/custom/canvas controls
  that are absent from the top-level snapshot.
- `hover`: a control that is only visible on hover; checks for a false positive.
- `shadow`, `iframe`, `cross`: open shadow root, same-origin iframe and a
  separate-origin iframe.
- `drag`, `selection`, `clipboard`: controller API probe plus a browser backend
  probe, kept separate.
- `upload`: controller `type()` on a file input, then a CDP
  `DOM.setFileInputFiles` backend probe.
- `form`: three steps (text, native select, button) and a composed result.
- `workflow`: read a reference from one panel and file it through another;
  a cross-panel flow that does not need the system clipboard.
- `recovery`: the first commit is refused; the benchmark's one-verified-retry
  loop re-reads and tries once more. This is benchmark policy, not a controller
  feature.
- `duplicate`: one click must add exactly one parcel; the report counts extras.

## Metrics

`summary.actionAccuracy` is the external postcondition rate over attempted
cases. `summary.verificationCoverage` counts only verification the controller
could actually provide (`verified` and `verified_refusal`); backend-only probes
never enter it. `summary.taskCompletion` is the share of all 22 cases whose
external task completed, including the checkbox's unobservable success. Read
those three together — a high outcome with a low verification rate is exactly
the problem this benchmark exists to expose.

Browser peak RSS is the working set of the benchmark browser process tree,
sampled every 250 ms and identified by its unique temporary profile so it does
not measure the owner's browsers. Renderer JS heap comes from CDP
`Performance.getMetrics`.

## Adding a case

1. Add a hidden section in `fixture.cjs`, with a `data-case` id and a real
   postcondition.
2. Add the id to `CASES` in `run.cjs` and a branch in `browserCase`.
3. Record `requested`, `observed`, `verification`, `attempts`, `latencyMs`,
   `method` and evidence.
4. Run the benchmark and inspect the JSON. Do not turn a backend probe into a
   pass.

## Limitations

- No model/planner is called. This is the controller surface, not whether an AI
  chooses the right action.
- One seeded local fixture is unfamiliar but not a random live site.
- The same-origin/cross-origin iframe, shadow DOM and canvas cases are measured
  through the production **top-level** snapshot; Chromium itself can do more.
- The native result is a host UIAutomation probe, not the Rust planner. A host
  where WinForms exposes only `Pane` cannot score native control.
- Multi-monitor/DPI, real Bluetooth audio and physical-device workflows are not
  covered here.
- The clipboard backend probe is environment-dependent in headless Chromium.
