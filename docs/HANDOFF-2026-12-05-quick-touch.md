# Quick Touch handoff — 2026-12-05 (Freebuff)

Branch: `freebuff/quick-touch`, based on `main` after PR #265 merged
(`5e099d96`, the shared pillar renderer). No version bump and no release.

## Update — native execution pass (same day)

This pass kept the PR's architecture (one chat/screen pipeline, no second
executor) and changed the parts a runtime run proved wrong.

**Activation preferences survive an update.** An older settings file has no
`quick_touch_activation` key at all. It is no longer defaulted to `manual` in
serde: that silently turned Hey Nova off for everyone who had it on. The key
is empty until the person chooses, and `heal()` derives it from their existing
wake-word preference (`manual_hey` when it was on, `manual` when off). An
explicit `manual` still forces wake listening off; an explicit `hey`/`manual_hey`
keeps it on. Corrupt values derive from the wake choice instead of muting it.
Test: `hey_nova_survives_an_update_from_before_quick_touch`.

**One observed-context contract, both sides.** `src/lib/observedContext.ts` is
the only client path for attaching screen data. `VoiceEngine` (chat lane,
background lane, screen agent, history) and `TeachingCard` use it; Quick Touch
no longer builds a context string. The native screen agent (`vision.rs`,
`easy.rs`) owns the canonical envelope and now **splits a client envelope and
merges it** instead of nesting it: observed lines go inside
`[OBSERVED CONTEXT]`, only the person's instruction stays after
`[USER REQUEST]`. Both sides strip fake `[USER REQUEST…]` markers as well as
observed markers, in any casing. Tests: `observed_text_cannot_masquerade_as_the_request`,
`a_client_envelope_is_merged_into_one_envelope`,
`a_fake_request_inside_captured_text_stays_data`,
`defusing_markers_keeps_the_rest_of_the_text`, plus the Easy Mode merge test.
The client contract has its own AI-free check: `npm run test:quick-touch`.

**Mark keeps the two apart.** The hand-off now carries `{ text, context }`;
the draw prompt shows only the person's words and `OverlayCanvas` attaches the
context at commit through the same envelope. This also fixed the earlier raw
envelope (markers included) appearing in the draw prompt.

**Native interaction defects.** `overlay::ignore_cursor` mirrors
click-through onto WebView2's child window tree (the parent alone was not
enough), and `OverlayCanvas` arms hit-testing whenever Quick Touch is open,
not only in follow/preview. Dragging now takes the existing `lockHit()` for
the whole gesture (with a 10 s lost-release safety), the compact dot has a
real 16 × 28 px hit area, and the capsule shows a **Stop** control in place of
Finish/Send while thinking, working or speaking. Stop emits the global
`stopSpeaking`, calls `cancelTask`, clears the microphone and closes the
capsule, so no invisible task keeps acting. Context captured from Izuki's own
overlay is discarded rather than captioning Izuki itself.

**What is now verified without a provider.** A local OpenAI-compatible mock
brain (`outside the repo`) returned a streamed chat answer and a JSON vision
plan. With it: a typed general request with no selection was sent exactly once
(a synchronous double Send produced one request), the last user turn had one
observed block and one request block with the instruction last, the capsule
closed after the answer, Stop during a 5 s request closed the capsule with no
late answer, drag moved the capsule 200 × 60 px and clamped at the screen edge,
and Mark opened the draw overlay with the plain instruction then sent a vision
request whose text had exactly one observed block and the merged instruction
last. Not verified: a physical pointer (SendInput is not accepted by
WebView2), real microphone speech/waveform, hold/continuous turn-taking,
multi-monitor DPI, and actual takeover/approval steps. Those still need the
owner at the machine.

## What landed

**Activation.** A global shortcut (default `Ctrl+Alt+Q`), a configurable
pointer gesture, an explicit **Open Quick Touch** button in Settings, and an
optional 44 px floating button above the taskbar at the bottom-right of the desktop (off by
default). Gestures: Ctrl + right-click, an opt-in stationary right-button
hold (a normal short right-click still opens its menu), middle-button hold,
side button 1, side button 2, or off. A Ctrl+right drag is rejected by
distance/time; the right and middle holds use a short threshold; side
gestures use the chosen button. The mouse hook is a separate `WH_MOUSE_LL` thread and re-registers
itself like the existing Esc watcher. `quicktouch::apply` updates the flags on
every settings save, so no restart is needed.

**Preferences.** `quick_touch_activation` is `manual` (default), `manual_hey`
or `hey`. `heal` enforces privacy: Manual only always turns
`voice_wake_enabled` off; Hey Nova only turns it on; an invalid value falls
back to Manual. Manual gestures and the shortcut are suppressed in Hey only;
its wake detector calls `quick_touch_wake`, which opens this capsule and emits
`quickTouchActive` so `VoiceEngine` pauses the wake stream behind it. Manual +
Hey Nova still uses the existing full voice session on wake.
`quick_touch_recording` is `click` (default), `hold` or `continuous`;
`quick_touch_floating` keeps the optional floating button on screen. The
overlay window deliberately keeps the shared store on placeholders, so the
capsule reads the real settings directly and refreshes on
`izuki://settings-changed`; it does not mark the overlay as the config owner
(which would break the hand-off that sends requests).

**Capsule.** `src/components/QuickTouch.tsx` is 112 × 32 px compact, expands
to 306 px only when clicked, and uses the shared `docs/app/pillars.js`
renderer at 52 × 18 with real `useDictation` levels. It shows listening,
transcribing, thinking, working, speaking, sent and idle states, a cancel `X`,
a finish `✓`, and an expand/send surface with context and selection preview.
Click-to-record keeps the microphone open while the person uses other apps. In
**Continuous**, after the answer actually stops speaking, the capsule reopens
the microphone by itself; a pause ends the follow-up listen and closes the
capsule after a short grace period. The finish button ends the conversation
instead of starting another turn. The status line listens to the shared
`speaking`/`status` events, so its transitions reflect the real answer rather
than a timer. It does not call `setOverlayInteractive(true)` while compact, so
only the capsule is clickable through hit-testing; only the expanded text box
takes the overlay mouse and keyboard. The compact status dot and the expanded
grip drag the card; the expanded **Mark** button hands the drafted instruction
to the existing draw overlay. `Escape`, cancel, finish, auto-silence and the
close timer all use one cleanup path.

**Context.** `quick_touch_context` returns cursor, foreground process and
title, the smallest control under the pointer (from the existing UIA control
list, so a full-window document does not hide the button) and selected text (UIA TextPattern, password fields excluded). At send time the
caption is refreshed (unless the focused window is the capsule itself, where
the activation context is kept) and passed as structured `ObservedContext`
to the shared request pipeline; the full screen, DOM and visual context still
come from that same engine. The native agent merges that context into its own
observed block, and the person's words remain the only instruction. A request
with no context passes through untouched, so ordinary questions never need a
selection. Context captured from Izuki's own window is discarded.

**Execution.** Sending calls `sendChatCommand`, the same pipeline as chat,
push-to-talk, the ask bar and the screen agent. No new executor, ledger,
approval path or model was added. **Mark** passes the draft and optional
context through a tiny in-memory bridge to the draw overlay (not
localStorage), then opens the existing draw overlay, where circles, boxes,
arrows, freehand, highlighting and multiple regions commit through `runDraw`
as before.

**Settings.** `QuickTouchCard` exposes the three activation preferences, the
gesture, recording mode and a "Try it" button (explicit even in Hey-only); the
shortcut is a normal `HotkeyRow`. Toggling the floating button shows or clears
the overlay immediately. Settings → Shortcuts shows it as **Quick Touch
capsule**.

## Verification

- `npx tsc --noEmit` — pass.
- `npm run build` — pass (Vite chunks > 500 kB warning only).
- `npm run test:quick-touch` — pass (observed-context contract, no AI).
- `cargo check` — pass.
- `IZUKI_TEST_MANIFEST=1 CARGO_TARGET_DIR=target cargo test --lib` —
  **865 passed, 0 failed, 52 ignored** (12.89 s) before this pass.
- This pass: `vision::tests` **36 passed**, `easy::tests` **10 passed**,
  `settings::tests` **14 passed**; full suite **871 passed, 0 failed,
  52 ignored** (12.72 s).
- `cargo test --lib quicktouch` — 1 passed.
- The full suite includes the new `quick_touch_preferences_guard_the_microphone`
  and the default-chord uniqueness test with Quick Touch added.
- Latest PR #269 checks on `c493e2e9`: **web, windows and hand-overlay all
  pass** (CodeRabbit skipped).

The overlay was also rendered in a Vite browser preview at a 431 px viewport
by dispatching the same `overlay-open` and `quick-touch` events the Tauri
bridge uses: the compact capsule measured 112 × 32, the expanded panel
rendered and Cancel closed it, and this caught a real `rounded-full` defect
that made the expanded panel a clipped oval (now a rounded 18 px panel). This
is layout evidence, not the real desktop.

A source review then found and fixed four interaction defects before this
handoff, all covered by the compile/build/suite above:

- The Tauri event listener captured an early render, so releasing hold-to-talk
  could close an empty capsule instead of stopping dictation. Session
  functions are now read through refs and always see the current dictation.
- A short middle-click was swallowed when the middle gesture was selected,
  breaking normal paste/autoscroll. Middle down/up are now observe-only; the
  320 ms timer opens the capsule, and a short click passes through.
- A Ctrl+right drag was swallowed before its distance check. Button-down now
  passes through and only the release that actually opened Quick Touch is
  suppressed; drag releases reach the application.
- Send had a double-click race and a late reply could close a newer capsule.
  A per-session id plus an in-flight guard now ignores stale completions, and
  a successful send clears the draft so it cannot be sent twice.
- The overlay never hydrated real settings, so gesture/recording/floating/
  follow-up modes all read placeholders. The capsule now fetches the real
  settings itself and refreshes on `settings-changed` without marking the
  overlay as the config owner.
- An empty Send in continuous mode could leave a closed microphone because
  `cancel()` had not rendered yet; a forced resume now overrides the stale
  flag. A missed `speaking=false` event cannot wedge follow-ups forever, and
  typing cancels the follow-up microphone instead of being overwritten.
- Quick Touch context is now also present on the chat lane and in recent
  history; the expanded card is measured instead of using a fixed 210 px
  clamp; and the opt-in right-button hold covers the requested gesture while
  preserving normal short right-click menus.

Stop now also emits a Quick Touch cancel so the wake pause cannot stay wedged,
and the pause has a three-minute backstop.

Not verified: the actual Tauri window, mouse hook, global shortcut, microphone,
real waveform levels, focus, multi-monitor/DPI placement or settings
click-through. Nothing was opened on the owner's desktop; the previous
full-app test captured unrelated active content, so this slice stopped at
compile/unit/build until an idle desktop or isolated session is available.
The handoff must not be read as a runtime pass.

## Known gaps / next

1. **Hey Nova routing.** Both Hey-only and Manual + Hey Nova now open this
   capsule through `quick_touch_wake` and pause `VoiceEngine` wake detection
   while it is open. Neither path is runtime-tested yet.
2. **Continuous conversation** now reopens the microphone after the answer's
   real speaking signal goes quiet, and a period of silence ends it. The
   synthetic speaker animation is not real audio: only the microphone bars
   consume actual PCM. Runtime testing with a real voice and app switching is
   still required.
3. **Optional annotations** use the existing draw overlay through **Mark**
   (draft and context are prefilled). The overlay is a separate phase, not a
   second drawing surface inside the capsule; after commit the normal orb/draw
   answer path takes over.
4. **Captured selected text is passed as an optional brief** to the existing
   screen request; the screen engine remains the source of truth for DOM,
   visual and selected-file context. The quiet context path has no
   excluded-app check yet because there is no shared exclusion list in
   Settings to consult.
5. **Floating desktop button** is optional and off by default; when enabled
   it is a 36 px microphone button at the bottom-right. It relies on the
   overlay staying up, so verify it with Island/follow disabled too.
6. **Pen/touch** is inherited from Windows pointer input but not separately
   tested; waveform style selection is fixed to pillars.
7. Runtime acceptance still required: ordinary right-click, Ctrl+right
   activation, opt-in right-button hold, movement rejection, middle hold, side
   buttons, shortcut press and release in click/hold modes, real mic and
   finish/cancel, app switching
   while recording, automatic end-of-speech and continuous follow-ups,
   speaking/working transitions, selected text reaching the request, Mark and
   multiple regions, negative-coordinate monitor and DPI scaling, Escape/Stop,
   and no focus theft. Use an idle desktop or a separate Windows session; do
   not run a full-app capture on the owner's active page.

## Update — shared multimodal contract and activation routes (same day)

The shared boundary is now written down in
`docs/MULTIMODAL-INTERACTION.md`: every input route (voice, keyboard, pointer,
hand, eye) supplies activation plus observed context to the **one** existing
request/approval/Stop engine. It never gets its own model, planner or executor.
Claude: please keep #228's observation spine on the same markers, merge rule
and request boundary; Quick Touch does not add a second envelope.

**Keyboard rebinding was broken for Quick Touch.** `save_settings` rebound the
other shortcuts but not `hotkey_quick_touch`, so a reassigned chord did nothing
until Izuki restarted. It is now in the rebind condition; activation still
applies immediately through `quicktouch::apply`.

**Hand activation is first-class.** Air control's quick gestures (thumb +
middle/ring/little, or a flick) and a taught pose can now be assigned **Quick
Touch**. The new `quick_touch_gesture` command emits the same capsule press as
a pointer gesture, so it obeys **Manual** and **Manual + Hey Nova** and stays
quiet in **Hey Nova only**. It does not press a synthetic chord, so rebinding
the keyboard shortcut cannot break it. The camera path itself is not yet
physically verified.

**Stop hands control back immediately.** The capsule's Stop now calls the
native `panic_stop` path instead of only cancelling the task, and `halt`
releases Air/Eye/automation held buttons and keys before hiding the overlay.
`cancelTask` alone left those to a watchdog, which did not meet the promise on
the Stop button. The new physical guide tests this directly.

**Air/Eye clicks cannot open the capsule.** The pointer hook now ignores only
Injected clicks carrying enigo's `EVENT_MARKER` — the marker every Air, Eye and
automated action uses. It does not ignore all injected input, so an assistive
tool's unmarked click still works. This closes the case where an Air right-click
or an Eye click was read as the person's Quick Touch gesture. Test:
`ignores_only_izukis_own_injected_clicks`.

**Test process ownership is strict.** The agent dispatcher no longer sweeps
processes by command-line pattern; it stops only descendants it recorded, and
only while their PID and start time still match. The acceptance runbook now
starts/stops the isolated copy by recorded PID plus verified executable path.
It explicitly forbids stopping by port, image name or pattern: any of those
can hit the owner's installed Izuki or another agent's instance. The audit
found no QA/test script that stops a process by port; the unsafe pattern was
an ad-hoc cleanup command and is no longer used.

Verified on this pass: full Rust suite **873 passed, 0 failed, 52 ignored**;
`tsc --noEmit`; production build; `npm run test:quick-touch`; focused
`quicktouch::tests` 3/3. In the isolated desktop copy, invoking the new hand
command opened the 112 × 32 capsule in Manual, did **not** open it in Hey-only,
and opened it again after restoring Manual. Not verified: a real camera hand
pose, physical pointer, microphone speech, hold/continuous turn-taking,
multi-monitor/DPI and takeover.

## Native acceptance is still the gate

No isolated Windows session or spare interactive desktop is available in this
workspace. Browser preview proves layout and event wiring only; it cannot
prove the mouse hook, global shortcut, microphone, focus, DPI or real
speaking. `docs/QUICK-TOUCH-ACCEPTANCE.md` is the prepared runbook. The owner's
participation is needed for a real microphone/voice pass (and for any gesture
check on the active desktop); everything that can be checked without that is
recorded above.

## Safe runtime recipe

1. Build the debug app on this branch (`cargo build` in `src-tauri`, or the
   project's Tauri dev command) during an idle period.
2. Open Settings → Quick Touch, choose **Click to record** and **Ctrl +
   right-click** (or the opt-in right-button hold), press **Try it**.
3. Verify the capsule beside the pointer, speak, click `✓`, then verify the
   existing chat/screen pipeline receives the text. Repeat with a plain
   right-click (the normal menu must appear) and a Ctrl+right drag (nothing
   should open). Switch to **Hold to talk** and test press/release, then
   **Manual only** and confirm no wake stream starts.
4. Test on a second monitor with a different scale factor and with the taskbar
   near the capsule; move the capsule if it covers the target.
