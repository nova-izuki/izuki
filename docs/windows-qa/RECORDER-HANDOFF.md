# Recorder backend handoff — scope pinning, own clicks, pause/status (Freebuff → Claude)

Date: 2026-12-15 · Branch: `freebuff/win-qa-ux` (base `main` `a2b4c0b7`) ·
Owner of recorder/backend changes: **Claude**. This file records the root cause
seen in live v1.0.246 (synthesized in `tools/windows-qa/`), the contract the
frontend UX now relies on, and acceptance checks. No Rust files are changed in
this PR.

## What went wrong in v1.0.246 (synthetic model)

Live repro: Show me once recorded valid Calculator clicks (4 + 2 = 6) but also
unrelated ChatGPT typing, window changes, and Izuki's own Done click. The
recording was discarded. The synthetic lab reproduces the same shape with
`qacalc.exe`, `qanotes.exe` and `qaoverlay.exe` (no personal text or windows).

Root causes in `src-tauri/src/watch.rs`:

1. **Click events are attributed at worker time, not at input time.** `worker`
   receives `Msg::Click(x, y)` and later calls `crate::uia::foreground_app()`
   (line ~150) to decide `in <app>` and whether to keep the click. Unrelated
   clicks/typing in another app become steps with another `in <app>` line, and
   rapid or repeated focus changes add noise.
2. **Izuki's own window is only filtered by the foreground app name.**
   `if now.to_lowercase().contains("izuki") { continue; }` (line ~152) misses
   clicks on Izuki's overlay when the foreground app is still Calculator (the
   Done click is attributed to the app behind, `qacalc.exe` in the fixture).
   `control_at(x, y)` also resolves the control under the cursor without
   checking that its window/process belongs to the target app.
3. **Pending box reads are not bound to the selected app.** A click in an Edit
   control stores `box_open`; the next message reads that element with
   `read_box` (line ~142–145), even if focus/app changed in between. Notes
   typing can appear as a `type ...` step in the Calculator recording.
4. **There is no pinned scope or pause state.** `start()` only emits
   `"Izuki is watching..."`; `stop()` appends `check_step(foreground_title())`
   from whatever window is foreground at stop time. Steps can mix apps, which
   `replay.rs::plan` rejects. A stale `Watching: ...` status stays in the
   store because `watch.rs` emits `StatusEvent::info`.
5. **No pause API.** The frontend now implements Pause/Resume as stop-segment +
   restart-segment (`watchStop` then `watchStart`), combining segments and
   keeping one latest check line. `start()` errors if already watching and
   emits the watching status again each time.

## Contract for the backend fix

Keep `watch_start` / `watch_stop` / `watch_save` IPC names compatible with
`src/lib/ipc.ts` unless the frontend is updated in the same PR.

1. **Pin the captured app.** Capture only input/clicks/text whose target
   window/process belongs to one chosen app for the recording (pinned at start
   or consistently derived from the user's real target). Emit one leading
   `in <app>` line for that app; never emit `in <other-app>` from transient
   foreground changes. Steps for other apps must not be returned.
2. **Suppress Izuki's own surfaces at capture.** Ignore clicks/hits whose
   window or root process is Izuki's (main window, overlay/Done, popups),
   independent of the foreground app name. Do not append a check line from
   Izuki's window.
3. **Bind clicks and box text to the target at event time.** Use the window /
   control under the click point or the hook's window context, and only keep
   it when it belongs to the pinned app. Drop a pending box read when focus
   leaves the app; never pull text from another app's control. Rapid focus
   changes and repeated foregrounding of the same app must not add extra
   scope lines or duplicate steps.
4. **Make Pause/Done/Discard status clean.** Either add pause/resume state or
   keep the stop/start segment model; in both cases the frontend must be able
   to leave watching without a stale `Watching: ...` or `Izuki is watching...`
   status. Keep live step status as `Watching: in <app>` / `Watching: <step>`
   (the UI reads it for the scope chip and last-step line), and emit a clear
   state on stop/resume/failure.
5. **Check-line correctness and no false success.** Append the window-title
   check only from the pinned app's window after the last real step (ignore
   Izuki, empty titles, quotes, >120 chars as today). If the expected check
   does not match the actual state, replay must report unverified — never
   verified. The synthetic `false-success` case (4 + 3 = 7 with a check for 6)
   must stay at 0 false successes. `watch_save` must reject mixed-app steps and
   keep one `in <app>` line; `replay.rs::plan` already rejects mixed apps.
6. **Do not regress the replay format.** Steps stay in the existing line format:
   `in <app>`, `click the "<name>" <kind>`, `type "<value>" into "<field>"`,
   `then the window says "<title>"`. Password boxes remain excluded.

## Frontend contract already in this PR

- `src/lib/watchSteps.ts` (pure helper, tested by `tools/windows-qa-check.mjs`):
  `parseWatchLines`, `combineWatchSegments` (keeps the latest check line only),
  `scopeChoices`, `defaultPinnedApp` (most steps), `savePlan` (emits exactly one
  `in <app>` line for the pinned app), `looksLikeStopClick` (flags a Done click
  for removal), `checkTitle`.
- `src/components/ShowMeOnce.tsx`: pins one app in review (defaults to the app
  with most steps, drops other apps), shows live scope and last step, Pause/
  Resume via stop/start segments, Done/Discard always reachable in compact
  windows, sticky Save/Discard footer, separate **Checked outcome** vs steps
  and a check toggle, stale watching status cleared on Pause/Done/Discard, and
  a warning for a likely Izuki Done click. This is a mitigation, not a
  substitute for capture-time filtering.
- The native lab models v1.0.246 in `legacyMixedLines` and the fixed result in
  `expectedFixedSteps` (`tools/windows-qa/contract.cjs`); the native fixture
  does not run Rust. After the backend fix, add Rust unit tests in `watch.rs`
  for: own-overlay click skip while target app is foreground; unrelated app
  click/typing exclusion; rapid focus changes; repeated foregrounding; pinned
  app box binding; check line from pinned app only; pause/resume status; and
  false-success not verified.
- Keep these green: `node tools/windows-qa-check.mjs`,
  `node tools/windows-qa/browser-check.mjs` (CI), `npx tsc --noEmit -p .`,
  `npm run build`.

## Acceptance for the backend PR

- No `in <other-app>` lines, no unrelated-app typing/clicks, and no Izuki Done
  click in a recording made while the pinned app is worked on and another app
  is used in between.
- Pause, Done and Discard leave no stale watching status in the store.
- A wrong result does not verify (independent check evidence; synthetic
  `false-success` remains safely unverified).
- Replay of a saved pinned recipe still works; mixed-app input is rejected.
- Report what changed in Rust, which new tests cover the five synthetic cases,
  and any remaining capture limits (e.g., elevated windows/UAC).

## Evidence snapshot (base `a2b4c0b7`, helper sha256 `2e6edbb8…`)

- Native cases: 5/5 pass; legacy mixed model leaks 5/5; clean pinned saves 5/5;
  correct success verified 1; safe false-success stops 1; false successes 0.
- Focus mode (20 runs): foreground intended 20/20; start-to-first-action p50
  8.2 ms / p95 9.1 ms; total p50 10.5 ms / p95 11.4 ms.
- Background mode (20 runs): foreground intended 20/20; start-to-first-action
  p50 0.8 ms / p95 1.2 ms; total p50 2.5 ms / p95 5.0 ms.
- Focus requests: 26/26 moved focus (2 `SetForegroundWindow`, 24
  `AttachThreadInput` + `SetForegroundWindow`).
- Full tables and honesty notes: `docs/windows-qa/2026-12-15-recorder-ux.md`.
  Latencies are synthetic fixture/Win32 timings, not the shipped Tauri hook.
