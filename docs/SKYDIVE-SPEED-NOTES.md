# Where a screen-agent step spends its time (task #365)

Measured 2026-12-16 by Claude. Part 1 of `docs/SKYDIVE-REFERENCE.md` (#363):
should Izuki stream the screen live, or does something else cost more?

## How it was measured

- **Task:** Windows Calculator, 7 + 8 =, one key per round, 4 rounds plus a final "done" look.
- **Setup:** the real desktop, driven by a silent test copy (`IZUKI_INSTANCE`, speech off).
- **AI:** a fake OpenAI-style server on 127.0.0.1 that answers from the numbered controls in a few milliseconds. So **these numbers are Izuki's own time, not a real model's.** Nothing left the PC, and no request body was logged or kept.
- **Script:** `node tools/app-look-live-check.mjs <label=izuki.exe>` (`DEBUG=1 TIMING=1` prints the timing lines).
- **Timing lines:** each round now logs a `[timing]` line (`brain.rs`), split into:
  - the look and the AI answer;
  - the steps;
  - checks, settle and the next capture.

  Each look also logs its own split: how long it took to prepare, whether it had a screenshot, and how long the AI took.

## Results

The whole task, two runs each, with the delay in my own test turned off:

| | #364 only (main + double-press fix) | #366 |
|---|---|---|
| Screenshots sent | 5 | **1** |
| Bytes sent to the AI | ~1.57 MB | **~0.49 MB** |
| Whole task | ~7.1 s | **~5.2 s** |
| Display at the end | 15 | 15 |

Per round in #366, from the timing lines, before and after the no-document cache below:

| Per later round | Window-only looks, no cache | With the cache |
|---|---|---|
| Prepare the look (controls, words, picture) | ~740 ms | **~310 ms** |
| AI answer (fake, instant) | 2–3 ms | 2–3 ms |
| Steps (one click) | ~220 ms | ~220 ms |
| Checks, settle, next capture | ~500–640 ms | ~490–550 ms |
| **Round** | **~1.5–1.6 s** | **~1.05 s** |

### Why preparing a look took 740 ms

The look waits up to 700 ms for the window's words. An app with no document area, like Calculator or Settings, works like this:
1. Izuki spent about 500 ms searching for a document area that isn't there.
2. Then it read the screen with OCR, about 320 ms.
3. That came to about 820–950 ms, past the 700 ms wait, so the words were thrown away on every look.

`uia::document_text` now remembers for 10 seconds that a window has no document area. The words then arrive in about 310 ms, and they are actually used.

## What the numbers say

- **With a real model, the model wait dominates.** `brain.rs` records 3.5–7 s per look for a vision model (2026-11-23), against about 1 s of Izuki's own time per round. A live screen feed would not shorten the model's thinking. It would send the model more pictures, which is the cost the owner wants to avoid: battery, speed and free allowances.
- **What helps is sending less, less often.** #366 sends the screenshot once per app and then reads the app's own controls, and #362 does the same for the Izuki browser's page reads. Each skipped picture is a smaller, faster request, roughly 1,000–3,700 tokens fewer depending on the provider.
- **No always-on stream.** This matches #365 ("do not add an always-on stream outside a task") and the owner's wish.

## Not measured yet

- A real model's wait on these looks. It needs a screen with nothing private on it, because the look includes open window titles and, without a picture, OCR text of the screen.
- Settling, about 500 ms. It is the largest local stage left and the next thing to look at.
- Tasks longer than four steps, and apps whose controls have poor names, which may need the picture more often.
