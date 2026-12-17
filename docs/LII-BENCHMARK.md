# Independent benchmark: fewer screenshots, less page text, and browser bookmarks (task #367)

Measured 2026-12-17 by Freebuff, from issue #367. The owner asked for independent
numbers on Claude's "less screenshots, less AI" changes, not the builder's own.

**Rules kept:** hidden Izuki test copies only (`IZUKI_INSTANCE`, own data folder,
wiped before and after), made-up content only, no real AI, nothing sent off the PC.
No merge and no version bump. The desktop checks ran while the owner was away,
because they move the real pointer and click. Test scripts were temporary and
deleted; the installed Izuki app was not touched.

## Builds used

| label | branch | commit | notes |
|---|---|---|---|
| `main` | `main` | `a1f11dc2` | already has #361 (bookmarks) and #363 |
| `main 1.0.247` | `main` | `a94fe782` | has #362, #364, #366 and #371 (made-up browser profiles for test copies); used for the bookmarks import rerun |
| `#362` | `claude/lii-page-changes` | `35009bee` | page steps send only what changed |
| `#364` | `claude/no-double-press` | `55c6a101` | double-press fix |
| `#366` | `claude/lii-app-changes` | `27849eb9` | stacked on #364; window-only looks |

Made like the check scripts ask: `npm run build`, then
`cargo build --features tauri/custom-protocol` (debug profile). Not installed.
The installed Izuki app was not touched.

## 1. Page steps send only what changed (#362) — my numbers agree

Command: `node tools/page-read-cost-check.mjs before=<main> after=<#362>`

| build | first read | per step after (avg) | 7 reads total | avg step ms | last read ok |
|---|---|---|---|---|---|
| `main` | 3,597 | 3,648 | 25,486 | 625 | true |
| `#362` | 3,597 | **408** | **6,047** | 629 | true |

(Characters of page text sent to the AI; about 4 characters per token.)

- Total text sent: 25,486 → 6,047 characters, **about −76%**.
- Claude reported 3,596 → 407 per step and 6,040 in total on their own run.
  My run agrees within normal run-to-run noise. The first read is identical
  (3,597), and the last read still shows the new item and the numbered things.
- Step time is the same (625 vs 629 ms): the gain is text sent to the AI, not
  local speed.

## 2. Izuki browser bookmarks (#361 in `main`, #371 import test) — all pass, bar looks right

Command: `node tools/browser-bookmarks-live-check.mjs <main.exe>` on a hidden
test copy with made-up pages on 127.0.0.1. All 12 checks passed:

- the star saves a bookmark; a `javascript:` bookmark is refused;
- the strip shows the bookmark; the star is off on a page not saved;
- `[BROWSE: made-up course]` opens the bookmark and the address bar follows;
- the star is on for a bookmarked page, removes it, and saves the page again
  named by the page's own title;
- typing a bookmark name in the address box opens it;
- bookmarks stay in the test copy's own folder (`bookmarks.json`).

**Extra check (the PR said the two-row bar was not checked by eye):** I saved
two made-up bookmarks, opened the made-up course page, and captured the real
browser bar window (1180×80) plus its layout:

- address row 46 px, bookmarks row 34 px (native bar height is 80 px — matches);
- the bookmark chips and the import button fit on one row, no cut-off, no scroll;
- a long bookmark name is trimmed with "…"; the star shows filled for the saved page;
- the import button changes its label to "Bring more from Chrome & Edge" once
  bookmarks exist.

Screenshot looked at. Nothing needs fixing.

**Import button, rerun after #371 (main 1.0.247, `a94fe782`): all pass.** On
the first build (`a1f11dc2`) I did not press the import button: it read the
real Chrome/Edge/Brave profiles, and there was no switch to a made-up folder.
#371 adds `IZUKI_TEST_BROWSER_DATA`: a test copy then reads bookmarks only
from that folder and never from the real browsers; the installed app is
unchanged. On that build I rebuilt `main` (`a94fe782`) and reran the updated
`tools/browser-bookmarks-live-check.mjs`, which presses the bar's real import
button. All 15 checks printed PASS, including the 12 from the earlier run:

- pressing Bring my bookmarks adds only the new page to the strip;
- an imported `javascript:` bookmark is left out;
- both made-up profiles (Chrome and Edge) are read (`profiles 2`);
- importing again adds nothing (`added 0`).

**Not tested: the Rust unit tests for bookmarks.** I could not rerun
`cargo test --lib bookmarks` here (its test exe exited with
`STATUS_ENTRYPOINT_NOT_FOUND` in my shared build folder — an artifact of that
folder, not a test failure), so I make no claim either way on those. The live
checks above cover the import path through the real app.

## 3. Windows app looks (#364, #366) — 2 runs each, made-up tasks, result checked in the app

Fake AI: an OpenAI-style server on 127.0.0.1 that answers from the numbered
controls in the request, so bytes and time are Izuki's own work, not a real
model's wait. Nothing left the PC, and request bodies were never kept (only
their sizes). Two runs per build for each task.

**Two method notes:**

- **Calculator needed a bring-to-front step on this PC.** In
  `tools/app-look-live-check.mjs` (from `claude/lii-app-changes`), `cmd /c start ""
  calculator:` opened Calculator behind another window (VS Code stayed in
  front), so the first look read the wrong window. A temporary copy of the
  script brings the Calculator frame to the front (Alt tap + SetForegroundWindow)
  before the task starts. Nothing else in the script changed. The runs below
  are from the #364 and #366 test builds.
- **Notepad's typing task did not work, on either build.** Izuki's type step
  put garbled text into the new Notepad (`sun sssss…` on #366, `sun ears` on
  #364) and its own read-back check failed (`typed_mismatch`). The same on
  #364 and #366, so this is older behaviour, not from these changes. The
  Notepad task here therefore clicks a named button, with the result checked
  in the app.

### 3a. Calculator: 7 + 8 = 15 (`tools/app-look-live-check.mjs`)

Task prompt: "In the Calculator window, click the buttons seven, plus, eight
and then equals." The fake AI answers: Seven, Plus, Eight, Equals, then done.

| build / run | AI looks | with screenshot | window only | bytes sent to AI | task ms | display 0 → 15 |
|---|---|---|---|---|---|---|
| #364 a | 5 | 5 | 0 | 1,400,735 | 6,857 | true |
| #364 b | 5 | 5 | 0 | 1,393,327 | 6,892 | true |
| #366 a | 5 | 1 | 4 | 466,381 | 5,013 | true |
| #366 b | 5 | 1 | 4 | 468,469 | 5,057 | true |
| **#364 mean** | 5 | 5 | 0 | **1,397,031 (~1.40 MB)** | **6,875 (~6.9 s)** | 2/2 |
| **#366 mean** | 5 | **1** | **4** | **467,425 (~0.47 MB)** | **5,035 (~5.0 s)** | 2/2 |

- Screenshots sent: 5 → 1. Bytes sent: **−66.5%**. Whole task: **−26.8%**.
- **Agrees with Claude's own run** on the same script: 5 → 1 screenshots,
  ~1.57 MB → ~0.49 MB, ~7.1 s → ~5.2 s, display 15. My numbers are about
  1.40 → 0.47 MB and 6.9 → 5.0 s — within normal run-to-run noise.
- In #366 the first look has the screenshot (286–289 KB) and the four later
  looks are window-only (~44.9 KB each; 58 named controls).
- Later-round timing in #366 (`TIMING=1`): look prepared in 276–356 ms with no
  screenshot, fake AI 1–2 ms, steps 217–220 ms, checks and settle 468–523 ms;
  one later round takes about 1.00–1.09 s. Matches Claude's ~1.05 s per later
  round and ~310 ms look prep.
- #364 does not print the `[timing]` lines on this branch, so its rounds were
  not split.

### 3b. Notepad: click "Add New Tab"

Task prompt: "In the Notepad window, click the Add New Tab button." Notepad
was started with a made-up temp file (`izuki-made-up-note.txt`, one made-up
line), one tab open. Checked in the app with UI Automation: tab count was 1
before and 2 after.

| build / run | AI looks | with screenshot | window only | bytes sent to AI | task ms | tabs 1 → 2 |
|---|---|---|---|---|---|---|
| #364 a | 2 | 2 | 0 | 404,017 | 1,525 | true |
| #364 b | 2 | 2 | 0 | 376,903 | 1,576 | true |
| #366 a | 2 | 1 | 1 | 243,020 | 1,406 | true |
| #366 b | 2 | 1 | 1 | 226,150 | 1,569 | true |
| **#364 mean** | 2 | 2 | 0 | **390,460 (~0.39 MB)** | **1,551** | 2/2 |
| **#366 mean** | 2 | **1** | **1** | **234,585 (~0.23 MB)** | **1,488** | 2/2 |

- Screenshots sent: 2 → 1. Bytes sent: **−39.9%**. Task time is about the same
  (−4.1%): on a 2-look task, startup and the first look dominate.
- The #366 window-only look used 45 named controls and about 41–42 KB, against
  186–204 KB for a look with the screenshot.

### 3c. Settings: open the "Bluetooth & devices" page

Task prompt: "In the Settings window, open the Bluetooth & devices page."
Settings opened on its home page (breadcrumb "System"). Checked in the app:
the breadcrumb becomes "Bluetooth & devices" and the page's Bluetooth toggle
is present. Read-only: nothing was switched or changed.

| build / run | AI looks | with screenshot | window only | bytes sent to AI | task ms | page opened |
|---|---|---|---|---|---|---|
| #364 a | 2 | 2 | 0 | 564,319 | 2,460 | true |
| #364 b | 2 | 2 | 0 | 564,379 | 2,557 | true |
| #366 a | 2 | 1 | 1 | 329,402 | 1,868 | true |
| #366 b | 2 | 1 | 1 | 326,094 | 1,933 | true |
| **#364 mean** | 2 | 2 | 0 | **564,349 (~0.56 MB)** | **2,509 (~2.5 s)** | 2/2 |
| **#366 mean** | 2 | **1** | **1** | **327,748 (~0.33 MB)** | **1,901 (~1.9 s)** | 2/2 |

- Screenshots sent: 2 → 1. Bytes sent: **−41.9%**. Whole task: **−24.2%**.
- The #366 window-only look used 54 named controls and about 44 KB, against
  about 282 KB for a look with the screenshot.

### What the desktop numbers say

- On all three apps, #366 sends one screenshot for a two-look task and no
  screenshot on the later look. The first look always has the picture (the app
  counts as "seen" only after one look); later looks use the window's named
  controls.
- Smaller requests, faster rounds: Calculator's four later looks cut total
  bytes by about two thirds and task time by about a quarter — the same as
  Claude reported. Notepad and Settings show the same pattern on their one
  later look.
- The #366 guard held in the apps tested: Notepad (45 named controls) and
  Settings (54) both had enough named controls for a window-only look. Apps
  with few named controls were not tested.
- These are Izuki's own times with a fake AI (1–10 ms answers). A real model's
  wait was not measured.

## Code reading notes (not measurements)

- **#366** uses a window-only look only when all of these hold: it is a later
  look at the same app (`seen`), not a close-up, no picture requested, the app
  is not in the grid case, the foreground app is not a browser (7 browser
  names), there are **at least 8 named controls**, and the person's own words
  do not ask about how things look. Apps with a sparse UI Automation tree may
  keep taking screenshots.
- **#366** `needs_picture()` now cuts the request at `\n\nSteps already tried:`
  before checking words like "screen". `run_task()` builds its later-look note
  with that exact text, so the note no longer forces a picture. Matches its unit
  test `a_windows_app_seen_once_is_read_by_its_controls_after`.
- **#364** checks the window fingerprint (`controls_print`) only when the small
  screen comparison already says "unchanged", so it adds no UI Automation walk
  when the pixels did change.
- **#362** `changed_words()` compares lines as sets: adding one more copy of a
  line that is already there (five "Delete" rows becoming six) is not reported
  as New. Claude noted this in the PR. Numbered things are still listed in full,
  and `[BROWSE: here]` still reads the whole page.
- The page test is one simple form on 127.0.0.1. Real sites that rewrite most
  of their text in one step fall back to a whole read by design; no real site
  was tested.

## Limits of this benchmark

- Bookmark unit tests were not rerun here; the shared build folder could not
  start them (`STATUS_ENTRYPOINT_NOT_FOUND`). All live bookmark checks,
  including the import button on #371, pass.
- No real AI model was used, so model wait time is not included.
- Only tasks with 1–4 steps and three apps were tested (Calculator, Notepad,
  Settings). Apps with few named controls, longer tasks and browser windows
  were not tested.
- The Notepad typing problem (garbled text, then `typed_mismatch`) is noted in
  section 3. It is the same on #364 and #366 and is not part of this benchmark.
- The installed Izuki app and the packaged Windows build were not tested.
