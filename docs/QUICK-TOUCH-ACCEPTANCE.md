# Quick Touch — native acceptance runbook

This is the test that must pass before Quick Touch can be called verified. It
is deliberately separate from CI and the browser preview: CI has no real mic,
pointer hook, focus or monitor geometry, and the browser preview cannot prove
the Tauri window.

Do **not** run the end-to-end capture tests on an active personal desktop.
Use an isolated Windows account, a VM, Windows Sandbox, or a spare PC with no
personal documents open. The overlay may capture the screen during a request;
only test windows should be visible.

## 0. Build and automated gates

Run on the branch under test:

```powershell
npm ci
npx tsc --noEmit
npm run build
npm run test:quick-touch
cd src-tauri
$env:IZUKI_TEST_MANIFEST = "1"
$env:CARGO_TARGET_DIR = "target"
cargo test --lib
```

Expected: typecheck/build and the observed-context check pass; the full Rust
suite passes (**873 passed, 0 failed, 52 ignored** on this branch, including
the new envelope, migration and context tests). The PR's
`web`, `hand-overlay` and `windows` checks must also be green. Automated
checks do not replace any step below.

### AI-free end-to-end pass (local mock brain)

When no provider allowance remains, the send/Stop/Mark paths can still be
tested with a local OpenAI-compatible stub — it never leaves the PC. Point
only the isolated copy's `custom` provider at `http://127.0.0.1:8765/v1`
(model `mock-1`, `brain_mode: backup`), run the stub, and drive the overlay
through WebView2's CDP port. This verifies request plumbing and UI state, not
model quality. Already observed: typed general request with no selection sent
exactly once; one observed block with the instruction last; capsule close;
Stop mid-request with no late answer; drag and edge clamping; Mark prompt plain
and the screen request merged into one envelope. The new hand command was also
invoked through the overlay's CDP session: the capsule opened in Manual, stayed
closed in Hey-only, and reopened after restoring Manual. That proves the native
activation gate, not camera gesture recognition. This pass does **not** verify
a physical pointer, camera hand pose, microphone, hold/continuous turn-taking,
DPI or takeover. Izuki's own Air/Eye/automation clicks carry enigo's marker
and are ignored by the Quick Touch mouse hook; a physical click and another
assistive tool's unmarked click remain usable.

Launch the debug app in the isolated session (`npm run app:dev`, or the built
debug executable). Check the single-instance guard first if the owner's Izuki
is running anywhere else.

### Starting and stopping the isolated copy safely

A test copy has its own app id, data folder and ports (`IZUKI_INSTANCE`), but
a process is only safe to stop when it is the process this run started. Record
the PID at launch and verify its executable path before stopping it:

```powershell
# Section 0 leaves PowerShell in src-tauri; the launch and PID paths below
# are relative to the repository root.
Set-Location ..
$exe = (Resolve-Path .\src-tauri\target\debug\izuki.exe).Path
$env:IZUKI_INSTANCE = "quickaccept"
# "1" turns the desktop hooks on, the Quick Touch mouse hook included: this
# copy has its own data, but shares the real desktop, mouse and keyboard.
$env:IZUKI_TEST_DESKTOP = "1"
New-Item -ItemType Directory -Force ..\quick-qa -ErrorAction Stop | Out-Null
$p = Start-Process -FilePath $exe -PassThru
# The PID and its start time: Windows reuses PIDs, so cleanup checks both.
"$($p.Id) $($p.StartTime.ToFileTimeUtc())" | Set-Content ..\quick-qa\izuki-quickaccept.pid
```

```powershell
$exe = (Resolve-Path .\src-tauri\target\debug\izuki.exe).Path
$testPid, $started = (Get-Content ..\quick-qa\izuki-quickaccept.pid).Split(' ')
$p = Get-Process -Id ([int]$testPid) -ErrorAction Stop
if ($p.Path -eq $exe -and $p.StartTime.ToFileTimeUtc() -eq [long]$started) { Stop-Process -Id $p.Id }
else { Write-Error "PID $testPid is not the isolated Quick Touch build" }
```

Never choose a process by **port** (`Get-NetTCPConnection … | Stop-Process`),
by **name** (`Stop-Process -Name izuki`, `taskkill /IM izuki.exe`) or by a
command-line pattern. Ports are shared and reused, and the owner's installed
Izuki, another agent's instance and this test copy have the same image name.
Only the recorded PID plus the expected executable path is yours to stop.
Stop the mock brain with Ctrl+C in its own terminal; do not kill whatever owns
port 8765.

## 1. Activation and pointer safety

For each item, record pass/fail and the exact gesture used.

- [ ] Plain right-click in Notepad, Explorer and a browser still opens the
      normal context menu. No capsule appears.
- [ ] Ctrl + right-click opens the capsule only on release in click mode; a
      Ctrl + right-click drag across a document opens nothing and leaves the
      document selection alone.
- [ ] Opt-in **Right-button hold**: a normal short right-click still opens
      the normal menu; holding the right button still for ~550 ms opens the
      capsule. Repeat in Explorer, Notepad and a browser.
- [ ] A quick middle-click still pastes on a text selection and starts/stops
      autoscroll in a browser. A deliberate middle hold for ~320 ms opens the
      capsule.
- [ ] Side button 1 and side button 2: the configured one opens the capsule;
      the unconfigured one keeps back/forward. Test both in a browser.
- [ ] Default `Ctrl+Alt+Q` opens the capsule with no focused text field. A
      second press in click mode finishes; in hold mode press/release controls
      the recording.
- [ ] Reassign the shortcut in Settings and verify it takes effect **without a
      restart** (the save now rebinds the Quick Touch chord too), and that a
      conflicting chord is reported instead of silently stealing another
      action.
- [ ] In Settings → Air control, bind a quick hand gesture (thumb + middle,
      ring or little finger, or a flick) to **Quick Touch**. In Manual and
      Manual + Hey Nova, hold that gesture: the capsule opens. In Hey Nova
      only, the same gesture stays quiet. Needs a camera; record it as blocked
      if none is available.
- [ ] Teach a custom Air pose whose action is **Opens Quick Touch**, hold it,
      and verify it opens the same capsule. It must obey the same activation
      mode as the other manual routes.
- [ ] Repeat activation 20 times from different apps. Count accidental opens
      (target: 0) and normal right-click regressions (target: 0).
- [ ] Enable the optional floating button, click it, quit/restart, and verify
      it appears only when enabled. It sits above the taskbar, not on the
      clock, and its 44 px target is easy to tap. Turn it off and verify it
      disappears.
- [ ] Check Escape and the global Stop close the capsule immediately and
      release the wake-word pause (say "Hey Nova" again after Stop).

## 2. The capsule itself

- [ ] Compact capsule is about 112 × 32 px and appears beside the control or
      pointer without covering it. Try a button near the right edge, the
      bottom edge, and a large document. It must stay fully on screen.
- [ ] Drag the status dot (compact) and the grip (expanded). It follows the
      pointer, cannot be dropped off-screen, and clicking the bars still
      expands rather than starting a drag.
- [ ] The expanded card is a rounded panel, not an oval; nothing is clipped at
      100%, 125%, 150% and 200% scaling.
- [ ] The compact waveform is the shared vertical pillars; bars move with
      actual speech and settle when silent. It is not a generic spinner.
- [ ] Listening, transcribing, thinking, working, speaking, sent/idle and
      microphone-unavailable states are distinguishable without reading a
      large panel.
- [ ] The capsule does not steal focus while compact. Type in Notepad with the
      capsule open and confirm every keystroke lands in Notepad.
- [ ] Clicking the bars expands and focuses the text box; Escape closes it and
      returns focus to the previous app. Cancel does not send anything.
- [ ] Reduced-motion mode removes the spring/scale motion but keeps the
      listening indicator visible.
- [ ] Move the capsule to a second monitor with a different scale factor; the
      point, control anchor and drag stay on the intended monitor. Repeat with
      a monitor left of the primary (negative coordinates).

## 3. Recording modes and continuous conversation

Use a quiet room and a real microphone. Do not use the owner's personal audio
for evidence.

### Click to record (default)

- [ ] Ctrl+Alt+Q, let go, speak, wait for automatic end-of-speech. The capsule
      stops the microphone and sends once.
- [ ] Click the check while still speaking: it transcribes and sends once.
- [ ] Click the X while speaking: nothing is sent and the mic indicator stops.
- [ ] Start recording, switch to another app, type there, switch back and
      finish. The recording contains only the intended speech and sends once.
- [ ] Click Send twice quickly. Only one request is sent (no duplicate task).

### Hold to talk

- [ ] Press and hold the shortcut/gesture, speak, release. Release must stop
      and transcribe, not close an empty capsule.
- [ ] Release without speaking: the capsule closes without a request.
- [ ] Hold past the 60-second cap; it finishes safely and reports/records the
      truncated utterance rather than hanging.

### Continuous

- [ ] Open in Continuous, ask "What time is it?"; after the spoken answer
      finishes, the capsule shows Listening again without another click.
- [ ] Ask a natural follow-up ("and tomorrow?"). It is sent as a new turn and
      the conversation context is preserved by the existing chat history.
- [ ] While Izuki is speaking, do not speak; confirm the mic does not reopen
      until the speaking state ends (no self-recording/echo loop).
- [ ] Stay silent after the answer: the follow-up listen ends and the capsule
      closes after the grace period, with no error.
- [ ] Press finish during a follow-up: the current utterance is sent once and
      the conversation ends.
- [ ] Switch apps between turns; the next turn still records and sends.
- [ ] With the microphone unplugged/disabled, the capsule says the microphone
      is unavailable and typing still works.

## 4. Activation preferences

- [ ] Before testing modes, change the gesture/recording settings while the
      capsule is closed and reopen it. The capsule must reflect the newly
      saved mode (it reads the real settings, not the overlay's placeholder
      store).
- [ ] **Manual only**: wake-word listening is off in Settings and no mic
      stream starts when idle. Shortcuts/gestures still open the capsule and
      intentional recording works. Say "Hey Nova" repeatedly: nothing opens.
- [ ] **Hey Nova only**: saying "Hey Nova" opens the capsule and not the full
      orb session. Manual gestures and the Quick Touch shortcut stay quiet;
      the Settings "Try it" button still opens the capsule explicitly.
- [ ] **Manual + Hey Nova**: manual gestures open the capsule; saying "Hey
      Nova" opens the same capsule (not the old full session); no second mic
      stream and no double greeting.
- [ ] While the capsule is open, the wake detector is paused. After cancel,
      finish, Stop or a crash/reload, it resumes (the three-minute backstop
      must not be the normal path).
- [ ] A linked TV/phone that already answered a wake phrase does not also open
      this PC's capsule.

## 5. Context and requests

Use only test documents. Verify what actually reaches the request, not just
what the caption displays.

- [ ] With the cursor over a normal Notepad document, open and ask a general
      question ("what can you help me with?"). The request is not restricted
      to the document; the optional context brief is present but not treated
      as a command.
- [ ] Select a sentence in Notepad and say "summarize this." The selected text
      reaches the screen request and the answer uses it.
- [ ] Point at a specific toolbar button and ask "what does this do?" The
      caption names the smallest control, not the whole window.
- [ ] Point at an Outlook/Thunderbird test email and ask "reply that I can
      work Thursday." The existing screen agent prepares a reply/draft and
      requests approval before sending.
- [ ] Select a file in Explorer and ask "what is this file?" Confirm the
      existing engine reads the file context; if it cannot, record the
      limitation rather than claiming selected files work.
- [ ] Ask a request that spans two apps ("find the address in the browser and
      put it in Notepad"). The capsule must not force the cursor's app as the
      only context; verify the existing cross-app planner handles it.
- [ ] Ask a follow-up that refers to earlier content ("use the one from
      before"). The existing conversation history must carry it.
- [ ] Confirm password fields never contribute selected text.

## 6. Marks and regions

- [ ] Expand Quick Touch, type or speak an instruction, press **Mark**. The
      existing draw overlay opens with the instruction prefilled; the capsule
      closes.
- [ ] Circle a test control and send. Existing circle behavior and the
      teaching pen work.
- [ ] Draw a box around text, an arrow between two controls, and freehand ink;
      multiple marks in one session are kept in order.
- [ ] Highlight a region and ask "explain this"; the answer refers to the
      marked region.
- [ ] Cancel the draw overlay: no request is sent and no stale prompt is
      prefilled on the next ordinary draw (the handoff expires after 2 minutes).
- [ ] Pen/stylus and touch input (if hardware is available) draw the same
      shapes; multiple regions and temporary mark cleanup work.
- [ ] Confirm an existing annotation session is not silently wiped by opening
      Quick Touch while marks are on screen; record the behavior.

## 7. Execution, approvals, Focus/Background and Stop

Use disposable test content only.

- [ ] A background-friendly request (open an app, search a test page) runs
      without stealing the mouse/keyboard for longer than necessary.
- [ ] A request that needs physical input requests Focus mode and shows the
      existing takeover/pause controls.
- [ ] A consequential action (send an email, delete a test file) shows the
      existing approval card; nothing is sent/deleted before Yes.
- [ ] Press Stop mid-task. The cursor/keyboard are released, the capsule closes,
      the task is recorded as stopped, and no late answer appears.
- [ ] Interrupt a multi-step task, resume it, and confirm completed steps are
      not repeated (existing durable ledger).
- [ ] Verify no new executor/model or paid service was introduced: the log
      shows the same chat/screen pipeline as a typed request.

## 8. Performance and privacy

- [ ] With **Manual only** selected (wake listening off), with the capsule
      idle/closed, no microphone or screen-capture indicator is active. Task
      Manager shows no steady CPU/GPU drain from a hidden capsule animation.
      (Manual + Hey Nova keeps its wake listener active by design; in that mode
      check only that the capsule's own capture stops, not the mic icon.)
- [ ] While listening, only the mic indicator is active; no continuous screen
      capture occurs.
- [ ] Opening/closing 20 times does not leak overlay windows or leave a wake
      pause stuck.
- [ ] The capsule never opens on its own while typing, clicking normally,
      switching apps, or using plain right-click / an unconfigured gesture.
      (The configured Ctrl+right gesture is a positive test, in Section 1.)
- [ ] Logs do not contain the selected text, passwords, keys or full screens.

## Evidence and reporting

For each failed item, capture: mode, gesture, app/window title, expected vs
actual, and the relevant `izuki.log` lines (no keys, passwords or personal
content). Mark the run **blocked** rather than passed if the isolated session
or real microphone is unavailable. A green PR and browser preview are not a
native acceptance pass, and no release should be cut from this branch until
this runbook is complete.
