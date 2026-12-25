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
  --out tools/interface-bench/baselines/2026-12-04-main.json \
  --seed 228
# Measure another branch's controller without moving your working tree:
node tools/interface-bench/run.cjs --controller ../browser-page-pr238.js
```

Use `--no-native` on a host without Windows UI Automation, `--browser <path>`
to choose Edge/Chrome, and `--controller <file>` to serve a controller from
outside this checkout. `--headed` is useful when debugging a failure.

The default output is `tools/interface-bench/baseline.json`. The checked-in
baselines are `baselines/2026-12-03-main.json` (22 cases) and
`baselines/2026-12-04-main.json` (24 cases, the current one).

`environment` records the controller that actually ran, not just HEAD:
`controllerBlob` is the git hash of the served **file** (a dirty worktree or an
outside `--controller` shows its own hash), `controllerCommittedBlob` is the
blob committed at `controllerHead`, `controllerDirty` says whether they differ
(`null` when the file is not in this repository), and `controllerSourceSha256`
hashes the exact bytes handed to the browser.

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

## A real model's plan

`run.cjs` measures what the controller can do. `plan-run.cjs` measures whether
a plan a **real model** chose reaches the fixture's postcondition — no model is
called at run time, so it is deterministic and free:

```bash
node tools/interface-bench/plan-run.cjs --plan tools/interface-bench/plans/archive.json
```

`plans/archive.json` was produced by `gpt-6-luna-classic` through the free
`text.pollinations.ai/openai` endpoint from one JSON-only prompt carrying the
snapshot and the task. It chose `click "Archive parcel"`; replaying it through
the production controller clicks item 1 and the page reads `Archived`.

### Live plans, 2026-12-04

Five plans were produced the same way, one snapshot and one task each, with
seeds 228 and 229. Replaying them through the production controller gives:

| Plan | Case | Result |
| --- | --- | --- |
| `archive.json` | standard button | pass — page reads `Archived` |
| `checkbox-228.json` | labelled checkbox | pass — `#fragile.checked === true` |
| `slider-228.json` | ARIA slider | pass — `aria-valuenow` is `70` |
| `heldout-229.json` | held-out action | pass — page reads `Batch forwarded` |
| `combo-228.json` | custom drop-down | **fail** — the first click opens the list, the model then targets `Choose depot` (no longer listed), and the result stays `No depot` |

The drop-down failure is model planning, not controller capability: the
`combo` case in `run.cjs` passes when the controller is told to `TYPE` the
option. The model never chose `North depot`.

Each plan carries its own `seed`; `plan-run.cjs` uses it unless `--seed` is
given explicitly. Before that, the held-out plan (made at seed 229) was replayed
at the default 228, which is a different wording and a different decoy order.

`plan-run.cjs` now checks each case against the fixture's own control state
(`#standardResult`, `#fragile.checked`, `#comboResult` and `aria-expanded`,
`aria-valuenow`, `#heldoutResult`, and the duplicate list) instead of matching
`expect` anywhere in the page text. That older check counted the open list's
`North depot` option as success even though the drop-down still read `No depot`.
Plans without a known case keep the text/items fallback.

## Integrated baseline, 2026-12-04 (24 cases)

**18 pass, 0 fail, 6 unsupported, 0 blocked.** Action accuracy **0.944**,
verified task completion **0.75**, verification coverage **1.0**, capability
coverage **0.75**, recovery **1.0**, duplicate writes **0**, step latency p50
**1.67 ms** / p95 **7.3 ms**. Controller `322f214`, merged with #238, #239,
#241, #246, #248 and #249.

The checkbox, combobox and slider cases were reconciled with the product's real
contract instead of the old limitations: a `<label for>` checkbox must be named
and show `checked` before and after; a custom drop-down is operated with `TYPE`
using the option's name and must close; a custom slider is set to a value with
`TYPE` (arrow steps), not clicked at a pixel and expected to land on 70. All
three now pass through the production controller.

The six remaining unsupported are real gaps, not harness artefacts: cross-origin
frames and canvas are not discoverable; drag, text selection and clipboard have
no controller action (the backend capability is measured separately); a file
upload is listed and refused safely, but choosing the file needs the native
dialog. Details are in each case's `notes`.

## Baseline before the control integration (24 cases)

**10 pass, 1 fail, 12 unsupported, 0 blocked.** Action accuracy **0.846**,
verified task completion **0.458**, verification coverage **0.769**, capability
coverage **0.417**, recovery **1.0**, duplicate writes **0**, step latency p50
**1.48 ms** / p95 **4.59 ms**.

Two cases were added — `interrupt` and `heldout` — and the ARIA/custom/frame/
grid cases now perform the controller action instead of only checking discovery,
so a control that is listed but cannot be operated is a **fail**, not an
"unsupported". `heldout` passes: the fixture picks one of three phrasings for
the real action and a seeded position among look-alike decoys, so the benchmark
does not hard-code the label the controller must find.

The pass list is the same as the 2026-12-03 run plus `interrupt`: after a
reload the stale target is refused with "The page changed. Read it again before
acting.", one re-read is enough to finish the job. `hover` is still the one
false positive: the controller lists and activates a control at `opacity:0`,
`pointer-events:none`. Switch, combobox, slider, shadow DOM, same-origin iframe
and gridcell remain invisible to this controller (the 12 unsupported).

The fixture is `fixture.cjs`; it is served from two local origins by
`server.cjs`. Sections are shown one at a time with `?case=<id>`. The IDs and
`data-*` attributes are for the test's postcondition check — the controller
never receives them and the page has no Izuki-specific selectors or prompt
text.

- `standard`, `text`, `offscreen`: discovery, action, postcondition.
- `checkbox`: a normal `<label for>` control at 13×13 px; checks the label and
  checked state are observable, not just that the DOM changed.
- `switch`, `combo`, `slider`, `grid`, `canvas`: ARIA/custom/canvas controls
  that are absent from the top-level snapshot. If a controller does list one,
  the case performs the action and checks the real state (`aria-checked`,
  `aria-valuenow`, the result text, the fixture's own flag) — a listed control
  that cannot be operated or read back is a failure.
- `interrupt`: reloads the page after a snapshot and clicks the stale target;
  the stale click must be refused, then one re-read must finish the job.
- `heldout`: five buttons, four decoys, one real action whose wording and
  position change with the seed; guards against tuning to fixed labels.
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
never enter it. `summary.taskCompletion` is the share of all 24 cases whose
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
