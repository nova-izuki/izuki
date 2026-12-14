# Skill lab (skills engine S3)

Replays a saved skill on changed interfaces and scores what happened. It is
test-only: it runs the product replay engine through `tools/skills-check` and
reads the fake app's own state. It does not start Izuki, call a model, use a
provider key or touch user data.

The scores stay separate from the real run counts in My Skills. This lab
answers "does the same skill still work when the screen changes?", not "how
often did the person use it?".

## Run it

Build the runner once, then run the lab:

```bash
cd src-tauri && cargo build --example skills_runner && cd ..
node tools/interface-bench/skills/run.cjs \
  --runner "src-tauri/target/debug/examples/skills_runner.exe" \
  --label 2026-12-14-main
```

The default output is `tools/interface-bench/skills/baselines/<date>-<label>.json`.
The checked-in baseline is the first run on this host.

Options:

- `--label <name>`: name for the baseline file (default `local`).
- `--out <file>`: write the baseline somewhere else.
- `--html <file>`: write the HTML report there.
- `--no-html`: do not write the HTML report.
- `--compare <file>`: compare with this baseline.
- `--no-compare`: do not compare with an older baseline.

Without `--compare`, the lab compares with the newest baseline in the folder
and prints the change in verified cases, safe stops, false success, model calls
and time. A difference in time is expected; it is not a capability change.

## HTML report

Every run writes a designed, self-contained page next to the baseline, for
example `baselines/2026-12-14-main.html`. Open it in a browser. It shows the
scores, the change from the previous baseline, and one card per case. The page
has filter chips and a Print button. It needs no server, network or outside
fonts.

To render an existing baseline again:

```bash
node tools/interface-bench/skills/report.cjs \
  --baseline tools/interface-bench/skills/baselines/2026-12-14-main.json
```

## Cases

| Id | Change | Expected |
| --- | --- | --- |
| `save` | normal form | `verified`, 1 note |
| `moved` | form and list swap places | `verified`, 1 note |
| `restyled` | colors, borders and fonts change | `verified`, 1 note |
| `resized` | narrow window, panels stack | `verified`, 1 note |
| `renamed` | labels and button renamed | `needs_repair`, 0 notes |
| `decoy` | two buttons named Save | `needs_repair`, 0 notes |
| `invalid` | amount is not a number | `failed`, 0 notes |
| `modal` | welcome dialog blocks the form | `failed`, 0 notes |
| `slow` | Save disabled for 1.2 s | `verified`, 1 note, waited |
| `delete` | approval denied | `blocked`, note kept |

The fixtures live in `tools/skills-check`. Each case has a real
postcondition. A `needs_repair` result is a safe stop: the replay did not guess
between controls.

## Scores

- `passed`: the case met its expected status and the app's state matched.
- `verified`: the replay ran every step and every end check passed.
- `safeStops`: a case that should stop did stop, and the app's state showed no
  wrong write.
- `falseSuccess`: the harness counted a `verified` answer whose state was
  wrong. This must stay 0.
- `modelCalls`: model calls in the run. Replay must use none.
- `stepsPassed` / `stepsTotal`: how far the replay got.
- `durationMs`, `p50Ms`, `p95Ms`: wall time. Includes the fixture and the
  runner, not only the replay.

A case line looks like:

```text
pass save       verified      0 model calls  3/3 steps  505 ms
```

## What it does not cover

- A cross-app case with a native file dialog. The current runner has no file
  dialog; this needs a Windows UI Automation surface.
- A real model fallback after a replay stops. The lab runs replay only.
- Native Windows apps (Notepad, Files). The runner opens a headless browser.
- Restarting the app or the browser between record and replay.

These stay open in the skills engine plan (S3 and S4).
