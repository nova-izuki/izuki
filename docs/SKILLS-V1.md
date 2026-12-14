# Skills v1: contract and test plan

Status: Phase 0, test-only. Branch `freebuff/skills-qa`, based on `origin/main`
`90f0a075`. No product code. Builder for Phase 1: Claude Code. Independent QA:
Freebuff.

## 1. Purpose

Izuki can record a flow and replay it. A flow is not yet a skill:

- it has no durable locator;
- it has no per-step check;
- it does not record success, failure or human help;
- it can be saved before the final verification.

v1 fixes these. It does not attempt universal understanding or open-ended
composition.

## 2. Hard rules

1. No skill is `Verified` without at least one passed check that reads state
   after the action.
2. A model's text ("done") is never a check.
3. A denied or missing approval stops the action. The run is `Blocked`, not
   `Failed` and not `Verified`.
4. A partial run is never saved as a verified skill.
5. A skill never contains an approval. It asks the approval engine each time.
6. Typed secrets are never recorded.
7. Skill data stays local unless the person exports it.

## 3. Data model

A skill is a saved workflow with proof:

```
Skill = steps + durable locators + checks + version + run history
```

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | string | Stable local id |
| `name` | string | Person-facing name |
| `app` | string | App or site scope |
| `version` | integer | Starts at 1; any change adds 1 |
| `status` | enum | `draft`, `verified`, `needs_check`, `needs_repair`, `blocked` |
| `source` | enum | `taught`, `imported`, `composed` |
| `created_at`, `updated_at` | ISO string | Local time |
| `inputs` | array | Named values the run needs |
| `steps` | array | Actions, in order |
| `checks` | array | End-state proof |
| `stats` | object | Real run counts and last dates |
| `history` | array | Last 5 versions |

A step:

| Field | Type | Meaning |
| --- | --- | --- |
| `action` | string | `click`, `type`, `press`, `select`, `scroll`, `open`, and so on |
| `target` | locator | What to act on |
| `text` | string | Typed text, if any |
| `secret` | boolean | Never record or export the value |
| `expected` | check or null | Effect this step must produce |
| `risk` | enum | `read`, `write`, `send`, `pay`, `delete`, `security`, `submit` |
| `optional` | boolean | A miss is not a failure |
| `timeout_ms` | integer | Step limit |

A locator:

| Field | Type | Meaning |
| --- | --- | --- |
| `app` | string | App or site |
| `window` | string | Window title pattern |
| `role` | string | UIA or DOM role |
| `name` | string | Visible name |
| `automation_id` | string | Stable id, when the app has one |
| `ancestry` | array | Parent roles and names |
| `anchors` | array | Nearby labels or headings |
| `dom` | object | Optional DOM hint; never the only locator |

Locator rules:

- Exact `automation_id` plus role is strongest.
- Role plus name plus ancestry is next.
- Anchors are the fallback.
- Screen coordinates are never a locator.
- 0 matches: `Needs repair`. Do not guess.
- 2 or more matches at the top score: `Needs repair`. Do not guess.
- After an action, read the state. If there is no change, re-observe once.
  Then fail.

A check:

| Field | Type | Meaning |
| --- | --- | --- |
| `kind` | enum | `dom`, `uia`, `file`, `http`, `window`, `text`, `user_confirm` |
| `spec` | object | What to read |
| `expected` | any | What must be true |
| `timeout_ms` | integer | How long to wait |

Objective checks are automatic. `user_confirm` is allowed only for a
subjective result, and it records `human_helped: true`. A check must not be the
same call that performed the action.

Stats:

| Field | Meaning |
| --- | --- |
| `runs` | All counted runs |
| `verified` | Runs where every required check passed |
| `failed` | Runs with a failed check or action error |
| `partial` | Some required checks passed, some did not |
| `blocked` | Approval denied or a precondition failed |
| `needs_repair` | A locator was missing or ambiguous |
| `human_helped` | A person corrected a step or confirmed a subjective result |
| `last_success` | Last `Verified` run |
| `last_failure` | Last failed, partial or repair run |
| `last_duration_ms` | Last run time |
| `model_calls` | Model calls in the last run |
| `cost_usd` | Recorded cost of the last run |

Success rate:

```
verified / (verified + failed + partial + needs_repair)
```

`blocked` is reported separately. It is not a success and not a failure. Only
runs of saved, verified versions count. Test runs in My Skills are labeled
`test`, and they do not change the production rate; they show separately.

`human_helped` means a person corrected a step, supplied a missing input, or
confirmed a subjective result. A normal approval (send, delete) is not help.

Versioning:

- The version is an integer and starts at 1.
- Any change to steps, locators, checks or inputs adds 1.
- A verified version is never edited in place.
- Keep the last 5 versions.
- When the app version changes, set status to `needs_check`. Keep the stats.
  A passed test returns it to `verified`.

## 4. Run outcomes

| Outcome | Rule |
| --- | --- |
| `Verified` | Every required step effect and every required end check passed, with fresh evidence, and no approval is pending |
| `Partial` | At least one required check passed and at least one failed or did not run |
| `Failed` | No required check passed, or an action reported an error |
| `Blocked` | Approval denied or expired, a precondition is false, or a required input is missing |
| `Needs repair` | A locator is missing or ambiguous, or a check failed and the person chose to fix it |

`Needs repair` counts as a failure for the success rate. It is not a success.

A repair creates a new version. The old version stays in history.

## 5. Teach by exception

1. A run fails at step N.
2. Stop. Do not replay the full workflow.
3. Show the failed step with the observed and expected state.
4. The person does only that step, or edits the locator or check.
5. Build version N+1 with the corrected step. Keep the other steps.
6. Retest from step N, using the saved preconditions.
7. Save only after every required check passes.
8. Record `human_helped: true` and the correction.

If the corrected step passes but a later check fails, the run is `Partial`.
Do not mark it verified.

## 6. Router

Order:

1. Match a verified skill by app, intent and inputs.
2. Check preconditions locally.
3. If there is one match, run with 0 model calls.
4. If there is no match, use the existing planner with the cheapest capable
   provider.
5. If there are 2 or more matches, ask the person. Use the last successful
   one only if the person set that preference. Do not guess.
6. If a check fails, re-observe once. If the screen changed, one cheap model
   call may choose a new target. If that fails, stop.
7. Record model calls, tokens and cost.
8. Irreversible steps always ask, even in Auto-Approve.

Targets, not yet measured: at least 70 percent of familiar repeats with 0 model
calls; under 5 percent false verified; one escalation at most.

## 7. Approvals

- Reuse `approvals.rs`. Do not add a second list, timer or remember store.
- Risk `send`, `pay`, `delete`, `security` and `submit` always asks.
- A skill stores the intent, not the permission.
- A denied approval returns `Blocked`. The action does not run. There is no
  retry loop.
- The Phase 0 fixture uses `approval: "deny"` to prove this.

## 8. Privacy

- Skills are local JSON in the app data folder.
- Export writes selected skills as JSON. No screenshots by default. No typed
  secret values. No tokens.
- Delete removes the skill, every version, the stats and the test runs.
- Watch me never records password fields, payment fields or the clipboard.
- Evidence screenshots stay local and are pruned after 30 days or 100 runs.
- Tests use fake data only.

## 9. My Skills interface

- Entry: main navigation, label `My Skills`.
- List: search; filters All, Verified, Needs a check, Needs repair, Draft.
  Each row shows name, app, last run, success rate and status.
- Detail: steps with check badges; last 5 runs; version; buttons Run, Test,
  Fix, Edit, Export, Delete.
- Fix: opens the failed step, offers "Show me once" and "Edit step", then
  "Retest this step".
- Empty: "Teach me a task" opens Watch me.
- Status colors: mint for verified, amber for needs a check, red for needs
  repair or failed, violet for needs you. Confirm the tokens in Phase 1.
- No routing settings. It works automatically.
- Keyboard access, labels and 44 px targets. No sideways scroll at 460.

## 10. Phase 0 tests

The fixture is `tools/skills-check`. It is a small note app with 10 cases.

| Case | Change | Expected |
| --- | --- | --- |
| `save` | Normal form | `verified`, 1 note |
| `moved` | Same controls, different order | `verified`, 1 note |
| `restyled` | Colors, borders and fonts change | `verified`, 1 note |
| `resized` | Narrow window, panels stack | `verified`, 1 note |
| `renamed` | Labels and button renamed | `needs_repair`, 0 notes |
| `decoy` | Two buttons named Save | `needs_repair`, 0 notes |
| `invalid` | Amount is not a number | `failed`, 0 notes |
| `modal` | Welcome dialog blocks the form | `failed`, 0 notes |
| `slow` | Save is disabled for 1.2 s | `verified`, 1 note, waited |
| `delete` | Approval denied | `blocked`, note kept |

`--self-test` passes now. Scenario runs need the Phase 1 runner. Without it,
the command exits 3 with a clear message. No product code is changed.

## 11. Phase 1 acceptance

- 20 repeated tasks across 3 apps: at least 90 percent `Verified`, 0 false
  `Verified`, at least 70 percent with 0 model calls.
- Restart the app and the browser. The skill still resolves the controls.
- A denied delete or send never runs.
- Export, then delete, leaves no skill or evidence.
- My Skills shows real numbers, not placeholders.
- The existing Rust suite passes.

## 12. Non-goals

- Universal understanding of arbitrary apps.
- Unsupervised open-ended composition.
- Cross-user sharing or a skill marketplace.
- Training a model.
- Replacing `approvals.rs`, `execution.rs`, `uia.rs`, `browser.rs`,
  `memory.rs` or `mydata.rs`.

## 13. Open decisions

- First three apps: Files, Chrome and Notepad (proposed).
- Does My Skills replace My Flows or sit beside it? Proposed: same data, new
  view. Keep My Flows until migration.
- Swap the builder and QA roles if Claude Code is unavailable.
