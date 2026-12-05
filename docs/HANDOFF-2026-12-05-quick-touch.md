# Quick Touch handoff — 2026-12-05 (Freebuff)

Branch: `freebuff/quick-touch`, based on `main` after PR #265 merged
(`5e099d96`, the shared pillar renderer). No version bump and no release.

## What landed

**Activation.** A global shortcut (default `Ctrl+Alt+Q`), a configurable
pointer gesture, an explicit **Open Quick Touch** button in Settings, and an
optional 36 px floating button at the bottom-right of the desktop (off by
default). Gestures: Ctrl + right-click (plain right-click is untouched), middle-button
hold, side button 1, side button 2, or off. A Ctrl+right drag is rejected by
distance/time; middle and side gestures use a short hold or the chosen side
button. The mouse hook is a separate `WH_MOUSE_LL` thread and re-registers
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
`quick_touch_floating` keeps the optional floating button on screen.

**Capsule.** `src/components/QuickTouch.tsx` is 112 × 32 px compact, expands
to 306 px only when clicked, and uses the shared `docs/app/pillars.js`
renderer at 52 × 18 with real `useDictation` levels. It shows listening,
transcribing, thinking, sent and idle states, a cancel `X`, a finish `✓`, and
an expand/send surface with context and selection preview. Click-to-record
keeps the microphone open while the person uses other apps. It does not call
`setOverlayInteractive(true)` while compact, so only the capsule is clickable
through hit-testing; only the expanded text box takes the overlay mouse and
keyboard. `Escape`, cancel, finish, auto-silence and the close timer all use
one cleanup path.

**Context.** `quick_touch_context` returns cursor, foreground process and
title, the smallest control under the pointer (from the existing UIA control
list, so a full-window document does not hide the button) and selected text
(UIA TextPattern, password fields excluded). The full screen,
DOM and visual context still come from the existing engine when the request
is sent; this command is only the quiet caption and a fast hint.

**Execution.** Sending calls `sendChatCommand`, the same pipeline as chat,
push-to-talk, the ask bar and the screen agent. No new executor, ledger,
approval path or model was added.

**Settings.** `QuickTouchCard` exposes the three activation preferences, the
gesture, recording mode and a "Try it" button (explicit even in Hey-only); the
shortcut is a normal `HotkeyRow`. Toggling the floating button shows or clears
the overlay immediately. Settings → Shortcuts shows it as **Quick Touch
capsule**.

## Verification

- `npx tsc --noEmit` — pass.
- `npm run build` — pass (Vite chunks > 500 kB warning only).
- `cargo check` — pass.
- `IZUKI_TEST_MANIFEST=1 CARGO_TARGET_DIR=target cargo test --lib` —
  **865 passed, 0 failed, 52 ignored** (12.89 s).
- `cargo test --lib quicktouch` — 1 passed.
- The full suite includes the new `quick_touch_preferences_guard_the_microphone`
  and the default-chord uniqueness test with Quick Touch added.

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

Stop now also emits a Quick Touch cancel so the wake pause cannot stay wedged,
and the pause has a three-minute backstop.

Not verified: the actual Tauri window, mouse hook, global shortcut, microphone,
real waveform levels, focus, multi-monitor/DPI placement or settings
click-through. Nothing was opened on the owner's desktop; the previous
full-app test captured unrelated active content, so this slice stopped at
compile/unit/build until an idle desktop or isolated session is available.
The handoff must not be read as a runtime pass.

## Known gaps / next

1. **Hey Nova routing.** Hey-only now opens this capsule through
   `quick_touch_wake` and pauses `VoiceEngine` wake detection while it is
   open. Manual + Hey Nova still opens the existing full voice session (the
   greeting/orb path); route it here too only after deciding whether that
   replaces the established wake behaviour. The Hey-only path is compiled but
   not runtime-tested.
2. **Continuous conversation** keeps the capsule open after a send but does
   not auto-open the microphone while Izuki may still be speaking. It is
   intentionally tap-to-next turn until a quiet/answer-finished signal is
   wired.
3. **Optional annotations** (circle, rectangle, arrow, pen, multiple regions)
   still use the existing draw overlay; Quick Touch does not stage marks.
4. **Captured selected text is shown, not yet passed to the request.** The
   request still goes through `sendChatCommand`, whose existing screen context
   is the source of truth; wiring the caption selection into that request must
   be done in the shared context path, not as a second prompt format here.
   The quiet context path also has no excluded-app check yet because there is
   no shared exclusion list in Settings to consult.
5. **Floating desktop button** is optional and off by default; when enabled
   it is a 36 px microphone button at the bottom-right. It relies on the
   overlay staying up, so verify it with Island/follow disabled too.
6. **Pen/touch** is inherited from Windows pointer input but not separately
   tested; waveform style selection is fixed to pillars.
7. Runtime acceptance still required: ordinary right-click, Ctrl+right
   activation, movement rejection, middle hold, side buttons, shortcut press
   and release in click/hold modes, real mic and finish/cancel, app switching
   while recording, selected text, app/control caption, negative-coordinate
   monitor and DPI scaling, Escape/Stop, and no focus theft. Use an idle
   desktop or a separate Windows session; do not run a full-app capture on the
   owner's active page.

## Safe runtime recipe

1. Build the debug app on this branch (`cargo build` in `src-tauri`, or the
   project's Tauri dev command) during an idle period.
2. Open Settings → Quick Touch, choose **Click to record** and **Ctrl +
   right-click**, press **Try it**.
3. Verify the capsule beside the pointer, speak, click `✓`, then verify the
   existing chat/screen pipeline receives the text. Repeat with a plain
   right-click (the normal menu must appear) and a Ctrl+right drag (nothing
   should open). Switch to **Hold to talk** and test press/release, then
   **Manual only** and confirm no wake stream starts.
4. Test on a second monitor with a different scale factor and with the taskbar
   near the capsule; move the capsule if it covers the target.
