# Skydive as a reference for Izuki

OpenAI released Skydive on 14 December 2026 in the ChatGPT desktop app for
macOS (Pro outside the EEA, UK and Switzerland; Business Premium everywhere;
Windows is "soon"). Source: https://openai.com/index/meet-skydive/

The owner asked to use all parts of Skydive as a reference. This note maps its
four parts to what Izuki has today, what this branch changed, and what is left.
It makes no claim that OpenAI copied Izuki, and it copies no Skydive name,
logo, wording or layout. Keep Izuki's own mark, words and code.

## 1. Speed and live watching

**Skydive:** it streams a live video feed of the desktop and live audio tokens
into the model, so the model sees the screen while it acts. OpenAI claims 17x
faster (Default) and 26x faster (Fastest) than the earlier ChatGPT computer
use, about 2 minutes instead of 11 minutes per OSWorld task. It says screen
images, video and microphone audio from the app are not stored or retained.

**Izuki today:** it works in a look, act, look-again loop. Between steps Live
Eyes waits for the screen to settle (`src-tauri/src/brain.rs`). A task can show
a live picture of its own window (`EV.taskShot`, `TaskStage.tsx`). Voice and
screenshots are request/response, not one continuous stream.
`docs/HOW-IZUKI-WORKS.md` section 7 lists the speed targets; Economy mode
avoids extra screen-model calls.

**Gap and owner:** this is the real remaining gap. It touches `brain.rs`,
`planner.rs`, `vision.rs`, `capture.rs`, the provider transport and
`VoiceEngine.tsx`, which are Claude's lane. Freebuff will not edit those files
alone. Suggested first steps for Claude:

1. Measure where each step spends time: capture, model wait, action, screen
   settle.
2. Try a cheaper live look only while a task runs: lower resolution and rate,
   with Stop and privacy limits kept.
3. Change the model protocol only after those numbers show it is worth it.

## 2. Drawing, notes and on-screen text

**Skydive:** overlay graphics on top of the screen, circles that show where to
click, answers as on-screen text, and a user request to change the text or
background colour.

**Izuki today:**

- `src/components/PenLayer.tsx` draws sketchy circles, boxes, underlines,
  arrows and handwritten notes while explaining; a new task clears them.
- `src/components/PointOutLayer.tsx` circles, arrows or boxes a target before
  acting.
- `src/components/CalloutChips.tsx` with `extract_callouts` in `brain.rs`
  shows labelled region chips from a `::points` block.
- `src/components/CaptionBox.tsx` shows the live answer on screen; it can be
  dragged, resized, kept, copied and scrolled. Its colour comes from
  Settings -> Looks -> Chat & caption colours.

**This branch (Freebuff):** callout chips now use the one flat app accent
(`--izk-c`) instead of hard-coded blue. The label text uses `--izk-on-c`, the
ink with more contrast on that accent (dark ink on light accents, white on dark
ones). The label also stays on screen: near the top edge it moves below the
box, and near the right edge it pulls in. The overlay is its own webview and
did not apply the app theme before; `src/hooks/useAppTheme.ts` now reads
`app_theme` and `app_theme_color`, applies them, and follows
`izuki://settings-changed`, so Settings -> App colours reaches the overlay.

**Left for later:** a plain request such as "make the on-screen text yellow"
should reach the existing chat/caption colour setting (intent routing and
settings, Claude's lane). Callout labels stay short region labels, not full
replies.

## 3. Cutting in mid-task

**Skydive:** stop with an on-screen Stop button, Escape pressed twice, or the
session shortcut; the person's input wins; it pauses before irreversible
actions.

**Izuki today:**

- One Esc stops while Izuki is busy (`src-tauri/src/hotkey.rs` key watch and
  `src/lib/escapeStop.ts`). Ctrl+Shift+Q is the emergency stop.
- Talking over Izuki cuts it off, and a new request replaces the old one.
- `person_touched`, `user_is_active` and `Yielded` in `brain.rs` pause a step
  while the person uses the keyboard or mouse, and yield when they change
  window or stop.
- Send, submit, pay, delete and similar actions go through the approval
  engine (`approvals.rs`).

**Gap:** none for Freebuff. One Esc is shorter than Skydive's two presses.

## 4. Look

**Skydive:** one small icon and a quiet on-screen guide.

**Izuki:** PR #360 makes the PC home plain: solid surfaces, one flat accent,
normal text. This branch carries the same accent into the overlay pointing
chips and syncs the app theme to the overlay.

## Changed on this branch (`freebuff/skydive-ref`)

- `src/components/CalloutChips.tsx`: accent-coloured flat callouts; labels
  stay inside the screen.
- `src/lib/themes.ts`: `onAccentInk` and `--izk-on-c` in `applyTheme`.
- `src/hooks/useAppTheme.ts`: overlay reads and follows the app theme.
- `src/components/OverlayCanvas.tsx`: calls `useAppTheme`.
- `docs/SKYDIVE-REFERENCE.md`, `docs/COLLAB.md`, `docs/NEXT-RELEASE.md`.

No version bump, merge or release.

## Sources

- OpenAI, "Meet Skydive", 14 December 2026:
  https://openai.com/index/meet-skydive/
- Local behaviour: `docs/HOW-IZUKI-WORKS.md` and the file references above.
