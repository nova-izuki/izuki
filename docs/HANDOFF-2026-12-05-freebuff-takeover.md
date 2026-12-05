# Hand-off: Freebuff takeover while Claude is away (2026-12-05)

Claude Code reached its usage limit on 2026-12-05 and will return at **8 PM
Houston time**. The owner authorized Freebuff to take over active development
until then, not only independent testing. This is what changed, what is
verified, and what to do first when Claude is back.

Read [AGENTS.md](../AGENTS.md) and the rest of
[COLLAB.md](COLLAB.md) first. Nothing here changes the product rules.

## Branches and PRs opened in this window

| PR | Branch | Base | What | State |
| --- | --- | --- | --- | --- |
| #262 | `freebuff/fix-restart` | `claude/chat-resume` (#253) | Resume a Chat-tab web task cut off by Izuki closing: carry the finished steps, check before repeating. | Pushed; web CI green, Windows CI running. |
| #263 | `freebuff/fix-starter-deadline` | `claude/task-engine` (#260) | Do not charge the free AI's 45 s turn wait to the 40 s answer deadline. | Pushed; CI running. |

Both are stacked on Claude's open PRs on purpose. Merge order when their
checks are green:

1. #253, then #262 (retarget to `main` if GitHub does not).
2. #260, then #263 (same).
3. #258 and #259 (Freebuff's earlier QA/messaging PRs) remain open and green;
   they are independent of the two fixes.

No version bump, release, publish or production setting was touched.

## 1. Restart recovery (#262, fixes #253's live check)

**Symptom:** `tools/restart-check.mjs` closed the Chat tab after one "Add box"
click, reopened it, and said "keep going". The app ended with **3 boxes instead
of 2**: the first click was repeated.

**Cause:** the Chat tab rewrote a bare "keep going" into
`Continue with my last request: <the original order>`. The model read that as a
fresh order; the completed call was only inside a bracketed note on an earlier
assistant message, so it was ignored. The durable `resume.rs` checkpoint is
written by the screen-task engine, not by the chat tool loop, so the chat path
had nothing to resume from.

**Fix:**

- `src/lib/chatHistory.ts` `resumePrompt(objective, record)` builds the resume
  turn from the cut-off reply's real record: the task, every finished
  call/step by name, and "Check the page first. Do not repeat anything that
  already happened; finish only what is left."
- `src/components/tabs/ChatTab.tsx` uses it only when the last reply is
  `CUT_SHORT` (Izuki closed mid-task). Ordinary "continue" keeps the existing
  conversation-preserving form.
- `src-tauri/src/brain.rs` `spells_out_keep_going()` also accepts the
  spelled-out form when it exactly matches the checkpoint's own objective
  (whitespace/case-insensitive), so the same rewrite cannot discard a screen
  checkpoint either. Empty objectives never match.
- Tests: `ledger_tests::a_spelled_out_keep_going_resumes_only_the_waiting_task`
  and the new `resumePrompt` cases in `tools/chat-history-check.mjs`.

**Runtime evidence (real free starter, no mock):**

```
before the close: {"add":1,"next":0}
after "keep going": {"add":2,"next":1}   (expected exactly)
Restart: the task resumed after a real close and reopen; nothing done before it was done again.
```

The final chat said "there are two boxes, and I pressed Next once." Logs:
`%TEMP%\izuki-restart-fix2.log`, test-copy app log
`%TEMP%\izuki-fixresume2-*.log`.

## 2. Mission timeout (#263, fixes #260's live check)

**Symptom:** `tools/mission-check.mjs` failed with `no answer in time` after
the browse step, on a fresh daily quota (no 402).

**Cause:** `chat.rs` gave a non-local brain 40 s for its first word. The free
starter's turn gate blocks up to 45 s *inside* the provider thread, so the
deadline fired exactly when the turn became available. Any mission that used
its free turn for the plan and then needed the model again failed.

**Fix:** `first_words_budget(local, deep, starter_wait)` adds the starter's
remaining wait to the answer deadline; it is zero for keyed/local providers.
Unit test: `chat::tool_tests::a_provider_cooldown_is_not_answer_time`.

**Runtime evidence:**

```
state: unverified | result: The Riverside depot opens at 07:40 on weekdays.
steps in the journal: chat_tool:browse:returned
Mission: ran in the background, its steps are on the record, and the answer is right.
```

Finished in 50 s (40 s turn wait + answer). A 250 ms foreground sampler took
344 samples during the run: foreground process `ChatGPT` throughout, cursor
fixed at `2517,949`, zero Izuki/WebView samples. So the mission stayed off the
desktop while it worked. Logs: `%TEMP%\izuki-mission-fix.log`,
`%TEMP%\focus-mission2.tsv`.

## Combined-stack status at handoff

Built locally as `freebuff/combined-engine` (not pushed):
`origin/main 0a75b273` + #253–#257 (`6f49b5bc`) + #258 + #259 + #260
(`ddb70b3c`), then the two fixes above.

- Controller benchmark: 18 pass / 0 fail / 6 unsupported, action accuracy
  0.944, task completion 0.75, verification coverage 1.0, duplicate writes 0.
- Upload: one attachment after the approval card, `done uploaded`.
- Download: one file landed, chat read the report.
- Clipboard: read the reminder, then copied `NLF-58213-QX` exactly.
- Restart and mission checks: pass after the two fixes.

Cross-test caveat for whoever runs the live checks: the free tier's 45 s limit
is per public IP, but each test copy has its own pacing state. Running two
live checks back-to-back makes the second one fail with "brain didn't answer".
Wait at least 45 s between live checks; that is test orchestration, not a
product bug.

## What is still open, in order

1. **Merge #262 / #263 after Windows CI and CodeRabbit.** CodeRabbit has been
   rate-limited/skipped lately; handle any actionable finding before merge.
2. **#258 / #259**: plan-postcondition verification and the daily-vs-45 s
   message. Both were green at last check; they are independent.
3. **#254 phase 2**: background engine still needs the acceptance matrix in
   `docs/` and the #254 comments: focus isolation now has one passing run;
   queueing, away detection, cancel, checkpoints across sleep/lock, and the
   dashboard remain.
4. **#228**: semantic workflow reuse is #261 (Claude's, not merged). The two
   fixes here close the restart and mission gaps that blocked its acceptance.
5. **#229 / #233 (waveform, mobile, history, design)**: last verified state is
   in `COLLAB.md`; no regressions were introduced here. No new device was
   attached, so the physical-phone/Bluetooth gaps stand.
6. **Architecture follow-ups** (owner direction, not yet implemented):
   context compression and provider-aware scheduling beyond the starter gate;
   quota accounting that is shared by every lane (chat, missions, phone);
   one deadline abstraction so no future lane repeats the 40 s/45 s mistake;
   local reasoning and tool result deduplication.

## When Claude returns (8 PM Houston)

- Freebuff's two branches are isolated and stacked on Claude's PRs; they do
  not rewrite Claude's commits. Review them first; if changes are wanted, edit
  the Freebuff branches, not `claude/chat-resume` or `claude/task-engine`.
- Agree lanes again before either assistant edits `brain.rs` or `chat.rs`.
  Freebuff's claim row is in `COLLAB.md`.
- Retest with the same commands:
  `node tools/restart-check.mjs <debug exe> <name>` and
  `node tools/mission-check.mjs <debug exe>`, spacing live checks by 45 s.
- No release was made. Claude still owns the version bump, release notes and
  publication.

## Update — takeover closed (Freebuff, 2026-12-05)

- All three PRs are green and `MERGEABLE` (`web` + `windows`; CodeRabbit
  skipped): #262, #263, #264.
- The two fixes passed their live checks again. The mission run at 02:48 took
  48 s in a fresh test copy, answered “07:40”, journaled
  `chat_tool:browse:returned`, and never touched the desktop. The restart
  evidence is the run recorded above.
- New follow-up for #233: #265 (`freebuff/ux-audio-perf`) stops the phone’s
  hidden chat current from animating at 30 fps (16 frames in 1.5 s → 0 in the
  shipped page), reads the audio-debug flag once instead of every frame, and
  moves the shell cache to v148. Phone checks, `tsc`, build, `browser-check`
  and the controller baseline pass; no physical phone/Bluetooth. It is
  independent of the merge order above.
- No merge, release, version bump or production setting was made.

## Update — the IZUKI pillars and the drawer finish (Freebuff, 2026-12-05)

- #265 (`freebuff/ux-audio-perf`) now carries `dbabab3b`, all checks green
  (`Android Companion APK`, `hand-overlay`, `iPhone project integrity`, `web`,
  `windows`; CodeRabbit skipped), `CLEAN` / `MERGEABLE`. The earlier merge
  order (#253/#262, #260/#263, then #264/#265) still stands.
- The phone's sound picture is one shared component now: `IzukiOrb.wave(canvas)`
  attaches any surface to the same measured history and 30 fps loop;
  `window.IzukiWave` exposes `attach`, `detach`, `look`, `level`, `bands`,
  `mode`, `mute` and `state` for future screens. `look` is
  `auto | bars | current | minimal | off`, stored as `izuki.waveLook` from
  Settings → Your orb → Sound visualization. `auto` uses rounded pillars on
  compact strips and the flowing current above 90 px.
- Integrated now: chat strip, live call, the phone Island strip; the desktop
  `AudioWaveform` gains the matching `pillars` style (Island/music and any
  `Waveform` caller) and it is listed in Settings → Talk to Izuki → Island
  waveform. A new Claude surface should call `IzukiWave.attach(canvas)` rather
  than add another drawing or another microphone.
- Measured in a real Chrome WebView: chat pillars 25,877 px of ink at 390
  (13,226 at 320), live 31,202 px, Island 1,547 px, minimal 3,697 px, off 0 px
  with the canvas cleared and no frames for that surface; muted speaking is a
  4-row dim rule, muted listening still follows the microphone. `test:phone`
  exit 0 (`audio-visual` 59, `history` 25), `tsc`, `npm run build`,
  `browser-check` and `node --check` pass. Shell cache v149.
- The drawer also gained search (titles and what was said), an eight-second
  Undo, a quiet delete icon, a centred empty state and Escape-clears-search;
  conversations sit above the composer; narrow Settings values no longer
  truncate.
- Ledger check: #266 compiles in a separate worktree, but its four
  `ledger::tests` could not be executed there — the test binary started with
  `STATUS_ENTRYPOINT_NOT_FOUND` because it borrowed `.work/combined`'s target
  directory, so there is no test verdict from this machine. The four tests and
  the ledger review are in the PR; a fresh-target `cargo test --lib
  ledger::tests` is the command to finish it.
- Not verified: the desktop pillars were not viewed in the running Tauri app,
  and no physical phone or Bluetooth device was available. No merge, release,
  version bump or production setting was made.

## Update — one renderer, and the Island seen in the app (Freebuff, 2026-12-05)

- #265 now carries `377b3a4e` on top of `dbabab3b`: the pillar geometry lives
  once in `docs/app/pillars.js` (with `pillars.d.ts`). The phone's
  `paintBars`, desktop `AudioWaveform` (Island music), `CursorWave`
  (hold-to-talk and the dictating chat composer) and the TV's remote
  microphone all call `drawPillars`; geometry, taper, envelope, bands, bloom,
  reduced motion and the muted rule are no longer duplicated. `IzukiWave`
  remains the phone-side facade for future screens.
- The compact Island strip is now 56×18 with nine wider bars, and the PC's
  system-audio peaks get a 2.4× lift. This came from watching the real debug
  Tauri app: the old 44×16 bars read as faint dots at low output. Re-run with
  a real 440 Hz tone through the default Windows output: loud 0.450 → 8/18
  rows, 224 ink; silence 0.000 → 2 rows, 73 ink; sound again → 8 rows.
  Evidence in `.work/shots/desktop-island-loud-4.png` and
  `desktop-island-canvas-4.png`.
- Phone checks: `test:phone` exit 0 (`audio-visual` 63), `tsc`, build,
  `browser-check`, `wave-qa` at 390/320/landscape. Shell cache v150.
- TV was source-checked and fed the shared renderer, but hold-to-talk was not
  watched on a TV. VR has no 2D waveform strip (the 3D scene takes
  `IzukiVr.level`); the Academy is not in this repo; the extension has no
  microphone surface. No physical phone or Bluetooth.
- Rust, for #266: `STATUS_ENTRYPOINT_NOT_FOUND` was the missing
  `IZUKI_TEST_MANIFEST=1` (Common Controls manifest in `build.rs`), never a
  test failure. With it, `ledger::tests` run: 4/4 with `--test-threads=1`, but
  one flaked in the default parallel run because the four tests share the
  static record and each calls `fresh()`. That is test isolation; reported on
  #266 with the reproduction.
- No merge, version bump or production setting. #265 waits for its checks and
  Claude's merge.
