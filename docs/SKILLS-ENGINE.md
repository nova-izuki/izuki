# Skills: learning, reusing and repairing computer workflows

Owner request, 2026-12-11: Izuki should learn, remember, reuse, repair and
verify computer workflows across applications, and need fewer paid AI calls
over time, without training a model. This is a slice of #228 (universal
interaction). Measurement belongs to #311 (scorecard) and #236
(`tools/interface-bench`). Claude builds; Freebuff tests on its own.

## What already exists (reuse; don't rebuild)

| Need | Already there | Where |
| --- | --- | --- |
| Remember what worked | recipes: task → steps in words, matched by shared words | `recipes.rs`, used by `brain.rs` and `chat.rs` (`keep_route`) |
| Learn by demonstration | Show me once: clicks (UI Automation names) and box contents, never passwords | `watch.rs`, `ShowMeOnce.tsx` |
| Learn from failure | per-app tips ("press by name here") | `lessons.rs` |
| Expert app knowledge | per-app shortcuts and methods | `playbooks.rs`, `skills.rs` (`SKILL.md`) |
| Act on any interface | one method chooser: Izuki's abilities → page (extension) → UI Automation → mouse, with fallback | `brain.rs`, `uia.rs`, `automation.rs` (#228 phases) |
| Check results | UIA presses verified by state or window fingerprint; typing read back; final Verified/Unverified outcome | `uia.rs`, `brain.rs` `finalize_execution` |
| Recover | "no effect" rescue, circle detection, early stop after the same failure 3× | `brain.rs` |
| Resume | what a task already did, on disk | `ledger.rs`, `mission_journal.rs` |
| Cheap first | everyday commands with no AI; Izuki's own abilities | `instant.rs`, `direct.rs` |
| Model routing | provider chain, per-model free allowances, offline local AI | `brain_chain`, `freebrains.rs`, `budget.rs`, `localai.rs` |
| Safety | one approval engine (irreversible actions always ask) | `approvals.rs` |
| Unfamiliar-UI tests | fresh pages, injected failures, JSON scores | `tools/interface-bench` (#236) |

## Gaps this work closes

1. A skill had no record: no success count, no failures, no "you had to step
   in", no version, no way to see, fix, export or delete it.
2. A recipe was kept when the agent saw it finish, even if its own to-do
   list still had open items.
3. One recipe per task: skills couldn't combine.
4. Every run still asks the AI each step, even for a skill that has worked 20
   times.

## Phases

Each phase ships on its own, with tests, behind no new setting.

**S1. Skill record + My Skills (built, this PR).**
- `Recipe` gains `id`, `version`, `wins`, `fails`, `helped`, `last_fail`,
  `fail_note` (the step it went wrong after) and `older` (3 previous step
  lists, for undo). Old `recipes.json` files load with a version but no win:
  those runs were never checked, so a win would be invented.
- A skill is kept or promoted only when the run is **checked**: the agent
  saw it finish and its own to-do list is complete. A win or a failure goes
  only to a skill the run actually **followed** (its steps are in the route):
  being recalled for a similar request is not a use, and a run that did no
  step (no key, offline, a model error) blames no skill. A run that followed a
  skill and didn't finish counts as a failure, with where; the person pressing
  Stop counts as stepping in (a lock screen does not). A newer task replacing
  it counts as neither.
- Show me once keeps a skill as **taught, not tried yet** (0 wins) until a
  checked run.
- **Composition:** a request is split into parts ("rename it, then move it
  and email it"); the best skill for the whole and for each part is handed to
  the agent (max 3), with "combine them in the order asked". The agent still
  reads the current screen; steps are words, not positions, so moved or
  restyled controls still match.
- **Teach by exception:** the last failure's step is shown in My Skills;
  the person fixes that one step, saves (new version), and presses Test. The
  agent is also told where it went wrong last time.
- My Skills (Apps → My Skills): totals (skills, real success rate, need a
  look), search, per-skill record, edit name and steps, Test (a real run with
  normal approvals), undo last change, delete, export all to Downloads,
  delete all. Data stays in the user's data folder.

**S2. Local replay first (no AI for known steps).** For a skill whose steps
are structured (Show me once already writes `click the "Save" button`,
`type "…" into "File name"`), run each step through UI Automation by name,
verify each one (the existing UIA press check), and hand over to the AI agent,
with the skill as a hint, at the first step that doesn't match. Router order
becomes: instant command → skill replay → small or local model → stronger
cloud model. Skills that pass replay cost no AI calls. Acceptance: on the
#236 bench, replayed skills complete with 0 model calls when the UI is
unchanged and fall back correctly when it changed.

Status: the replay engine is `src-tauri/src/replay.rs`, built to the
contract in `docs/SKILLS-V1.md`. Each step's target must match exactly one
enabled control by role and name (none after waiting, or two or more, is
`needs_repair`). Risky steps need a yes, or the result is `blocked`. Each
step's `expected` effect is polled. The result is `verified` only when every
end check passes. `src-tauri/examples/skills_runner.rs` runs it in a headless
Edge with Izuki's own `browser-page.js` for `tools/skills-check`: 8/8 pass,
0 false successes, 0 model calls.

In the app: My Skills' Test replays a "Show me once" skill with no model
(`replay::run_saved`). Its `click the "X" button` and `type "v" into "F"`
steps run in the app the person is using, through UI Automation: the app's
own press first, so the pointer stays put. A step whose button name is
consequential (Send, Delete, Pay…) goes through `approvals::check` and its
card. If any step isn't by name, the agent does it as before. Show me once
now ends a skill with `then the window says "…"` (the window's title at
Done), which the person can delete. Replay reads it as a `window` check that
counts only if the title wasn't already that before the run. An `in app.exe`
line is a precondition: in another app, the replay is `blocked` and says
which app to open. A skill that moves between apps goes to the agent. Without
a check line, a full replay says "did all the steps", never "worked". Test
runs change no stats.

Show me once records one window, picked before Watch me (`watch_windows`,
`watch_start(target)`). The window is pinned by its handle, process and UI
thread. Each press is read when it happens, and the window under it is
looked up before anything else. Only that window, a dialog it owns or one
of its menus counts. Clicks on Izuki are dropped, and clicks anywhere else
are counted as left out and never read. The control is read at the press
(a menu closes on release), and the step is kept when the release lands
near the press. A drag is no step. Only named one-line boxes are kept:
never a password, card, code or similar field, a multi-line box or a
document. The status line shows a step count, never a step's words, and
ends with "Stopped watching.". The title check is added only when the
demonstration changed the title; a stable title proves nothing. The mouse
hook only passes positions on: Windows holds every click until the hook
returns. `tools/skills-check/live-recorder.mjs` checks all this on the
real desktop.

Router (`replay::route`, called from `brain::run_task` after instant commands
and named clicks, before any AI): a request runs a saved skill with no model
only when exactly one saved skill is that close to it (word likeness 0.8 or
more), that skill is trusted (3+ checked wins, 80% or better, last run not
failed), every step is by name, and its app is in front, or open in exactly
one window. Then the run works in that window from behind (`uia::hold_window`,
UI Automation only, no focus taken), and whatever was in front is put back if
a press brought the app forward. Two windows of the app: the agent, never a
guess. Two close skills:
the agent, never a guess. Verified adds a win. A "no" to a step stops the
task. A replay that did some steps and then went wrong is kept as the
skill's failure ("at step N: …", shown in My Skills), and the agent carries
on from the screen as it is. Works offline.

Skill composition (`replay::composed`): a request in parts ("rename my
latest download, then move it to invoices") chains one trusted skill per
part, in the request's order, up to 3. Every part needs exactly one, or the
agent does the whole request. Once a skill in the chain has finished, a later
one going wrong stops the task and says what was done and where it stopped:
handing over then could redo the finished part (a second email).

Renamed controls (SKILLS-V1 §6.6): when a step's control is gone after the
wait, one short text-only AI call gets the step and the names of the controls
of that kind on screen now, and may pick the one that took its place. One pick
per run; a second gone control stops as `needs_repair`. A pick whose name is
consequential (Delete, Send…) goes through approvals like any risky step. The
checks still decide: only a `verified` run saves the fix, as the skill's next
version (the old steps stay for undo), and the result says `modelCalls: 1`
and what was renamed. No AI set up, or no clear match: it stops as before.

Live-tested on 2026-12-14 with `tools/skills-check/live-router.mjs` on a test
copy, on the real desktop. "add milk to my test list" after a chat replayed in
about 0.4 s, and the two-skill chain in about 0.7 s. Both had 0 AI calls, both
checks were read from the window, and the wins were counted.

Next: the Izuki browser surface, so browser skills replay too.

**S3. Skill lab (Freebuff, independent).** Extend `tools/interface-bench`
with skill-transfer cases: record a skill on page A, replay on changed
versions: moved, restyled, renamed to a synonym, a decoy button nearby, an
unexpected dialog, slow load, a disabled control. Score completion, verified
completion, model calls, steps, time, and whether it stopped safely. Report
per skill into the #311 scorecard. Success rates shown in My Skills stay the
real run counts; lab results are a separate "lab" score, never mixed in.

**S4. Patterns across apps.** Once S3 shows where skills don't transfer:
lift common sub-steps (Save-as dialog, file picker, sign-in wait, export
menu) into shared patterns that apply in apps never seen. Built only if the
lab shows it pays off.

**S5. Small local models.** Only if the scorecard shows a specific step
(e.g. "which control is the Save button") is the main cost or failure, try a
small local model for that step through the existing offline AI. No training
of large models. No paid infrastructure.

## Rules every phase keeps

- Never "done" without a check of the actual result (`TaskOutcome::Verified`).
- Irreversible actions always go through `approvals.rs`; a skill never
  carries an approval forward. Replay stops before any step the approval
  engine would ask about.
- Passwords are never recorded or typed; graded quiz rules unchanged.
- Skills stay on the PC by default. Export and delete are the user's.
- Unverified or unsafe runs never become trusted skills.

## Costs

None. No new services, subscriptions or dependencies. AI calls go down as
skills replay locally (S2). The optional local model in S5 uses the existing
offline AI the user already chooses to install.

## Acceptance (end state)

- A real task done once (by Izuki and checked, or shown by the person) is
  done again on a changed screen, checked, without the person repeating it.
- A request with parts nobody taught together is done by combining skills.
- A broken step is fixed alone and the skill passes Test afterwards.
- My Skills' numbers equal what the run log shows.
- Freebuff's lab reports, per release: skill completion on changed UIs, model
  calls per task, and recovery, against the previous release.
