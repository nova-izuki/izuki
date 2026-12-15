# Chat and overlay QA — 2026-12-15

Independent QA for the overnight chat/overlay triage, done by Freebuff on branch
`freebuff/chat-overlay-qa` (base `origin/main` `004a0432`). Claude owns the
transcript/request-lifecycle/orb fixes on PR #357 (`claude/orb-transcript`,
head `d1856a54`); Freebuff owns scroll anchoring and this independent coverage.
No merge, deploy, release or version bump.

## What changed in this branch

- `src/lib/scrollAnchor.ts`: pure helpers for bottom distance, the 48 px follow
  slack, the follow/hold decision, and finding the real scroll parent
  (`main.izk-content` in classic, `main.nova-content` in stage).
- `src/components/tabs/ChatTab.tsx`: replaced the per-token
  `scrollIntoView({ behavior: "smooth" })` with anchored scrolling. New text
  moves the view only when the reader is at the bottom; scrolling up during a
  reply keeps `scrollTop` fixed and shows a sticky **Jump to latest** button.
  Session changes/opening the tab still land at the bottom. Clicking the button
  returns to the bottom, hides it and resumes following.
- `tools/scroll-anchor-check.mjs`: offline helper checks.
- `tools/fixtures/chat-scroll.html` + `tools/chat-scroll-check.cjs`: real
  ChatTab browser test with dummy text. Covers the streaming scroll-up case
  (follows at bottom, holds position 2+ screens up during streaming, shows Jump
  to latest, jumps back, hides it, resumes following), switching chats while
  scrolled up (the other saved chat opens at its bottom with no Jump control),
  and a new message arriving while scrolled away (position held, Jump to latest
  shown, jumping reaches the new message).
- `tools/fixtures/overlay-qa.html` + `tools/overlay-qa-check.cjs`: real
  OverlayCanvas browser fixture (FloatingChat, AskBar, CaptionBox,
  TranscriptBar) driven by the IPC preview bus with synthetic text only.
  Default run is regression coverage that passes on main and after PR #357:
  caption/transcript separation, partial/final replacement, dropped partial,
  newer-turn timer isolation, close/reopen, rapid bubble toggles, accelerated
  180 s timeout recovery, AskBar finish, old `chatDone` isolation.
  `--expect-pr357` adds PR #357's spinner expectations (spinner stops when
  thinking goes off, before speech/`chatDone`; stale off ignored; late old
  `chatDone` does not stop the new spinner).
- `.github/workflows/verify.yml`: runs scroll helpers, chat scroll browser test
  and overlay QA core in the web job.

## Reproduction before the scroll fix (browser headless Edge, 1000x720)

Base `004a0432` at `ChatTab.tsx` with dummy streamed reply (175 lines, 720 px
viewport):

| Measurement | Before fix | After fix |
| --- | --- | --- |
| `scrollTop` before streaming rest, scrolled 2+ screens up | `639` | `744` |
| `scrollTop` after rest of reply streamed | `3275` | `744` |
| Drift | **+2636 px (snapped back)** | **0 px** |
| Distance from bottom before/after | `1665 -> 120` px | `1598 -> 2689` px |
| Jump to latest button | absent | visible (`Jump to latest`, 114x30 px inside viewport) |
| Followed at bottom before scrolling up | `dist = 111` px (composer left below viewport) | `dist = 0` px |

The before-fix run failed at the drift assertion and produced no button; the
after-fix run passed all assertions (`node tools/chat-scroll-check.cjs`).
Screenshots were captured and reviewed in temporary `.work/` folders for both
states; not committed. Baseline screenshot showed the view snapped to the
latest lines with no indicator; fixed screenshot showed mid-reply text held with
the dark `Jump to latest` pill at bottom right.

## Follow-up browser coverage (2026-12-15)

Expanded `tools/fixtures/chat-scroll.html` (seeded dummy Recent chats) and
`tools/chat-scroll-check.cjs` beyond the streaming case:

- **Switching chats while scrolled up:** with the active chat left
  `dist = 1560` px from the bottom (`top = 2090`), opening `Saved other chat (dummy)`
  from Recent chats lands at `top = 2567`, `max = 2567`, `dist = 0` with Jump
  hidden and active chat id `qa-other-chat`. The other chat is taller than the
  old `scrollTop` (`max = 2567 > 2090`), so a stale position would fail the
  bottom assertion.
- **New message arriving while scrolled away:** with the other chat left
  `dist = 1560` px from the bottom (`top = 1007`), `EV.chatImport` adds a new
  dummy follow-up turn; after it renders `top` stays `1007` (drift `0` px),
  height grows `3287 -> 3765`, distance grows to `2038` px, the new message sits
  below the viewport (`top = 2244` vs viewport bottom `720`), and a visible Jump
  to latest button appears. Clicking it reaches the bottom (`dist = 0`) and
  hides the button.
- **Evidence lines:** `CHAT_SWITCH_EVIDENCE` and `NEW_MESSAGE_EVIDENCE` printed by
  `node tools/chat-scroll-check.cjs`; exit `0`. Browser fixture only (headless
  Edge, 1000x720); packaged Windows still unverified as below.

## Independent overlay QA against Claude's PR #357

Ran on detached temp worktree at `origin/claude/orb-transcript` head `d1856a54`
(no edits to Claude's files/branch), headless Edge 1280x720, synthetic events
only. Temp fixture/test copies lived in `tools/` during the run; the reusable
core fixture/test is committed here for regression coverage.

Commands and results on Claude head:

- `node tools/live-words-check.mjs`: passed (Claude's own check; note: it is
  source-structure + pure helper checks).
- Independent `overlay-qa-pure` checks (not committed because `src/lib/liveWords.ts`
  does not exist on main yet): passed for `dropWakeWord` partial/final
  consistency, `liveWords` partial/drop/final/clear ordering, `whenAnswered`
  on->off once, stale off ignored, owner-gated `think()` source checks, partial
  and final both dropping wake word, `onNothing` calling `words.drop()`, only
  one `EV.transcript` emit site, assistant speech using `EV.caption`.
- `node tools/overlay-qa-check.cjs --expect-pr357`: **passed** every requested
  UI case, with one logged adjacent finding below.

Covered on Claude head (all passed):

1. FloatingChat: type question, spinner shows; `EV.thinking true -> false`
   stops spinner while voice still runs; input accepts question two; old
   `chatDone` for question one does not stop question two's spinner; question
   two stops on its own answer; late events harmless.
2. FloatingChat close/reopen: close mid-request, reopen before reply -> no
   spinner, input accepts text; late thinking/caption/chatDone do not resurrect
   spinner or wipe draft. Close after answer while speaking, reopen while still
   speaking -> no spinner, input accepts text, late chatDone keeps draft.
3. FloatingChat quick repeated bubble toggles (5 real pointer clicks): final
   open state matches parity, no spinner, no duplicate panel.
4. FloatingChat timeout: accelerated 180 s `sendChatCommand` timer -> spinner
   stops, retry notice shows, prompt restored with `Send again`, close/reopen
   is clean and input editable. Late timeout-request events harmless.
5. AskBar: send -> busy; `EV.thinking true -> false` stops busy while bar stays
   up; caption answer shows; bar stays open until `chatDone`/fade; stale
   `thinking=false` before a new request's `true` is ignored; old `chatDone`
   does not close/replace new request; reopen/Esc closes.
6. Transcript: `…` -> partial -> final replace in one box (no duplicates or
   drift); final full opacity, partial 0.82; drop (`""`) removes the partial and
   empty shell; final's 4 s clear timer cancelled when newer partial arrives
   (waited 3.7 s past old timer, newer partial survived).
7. Caption/transcript separation: mic partial/final stays in
   `.izk-transcript` while assistant caption shows in its own box; assistant
   text never enters mic box, mic text never enters caption box; rapid captions
   A then B show only B after 700 ms; hide caption leaves mic box; stop
   (`EV.stopSpeaking`) clears both; fresh events after reopen show only fresh
   text.
8. Screenshots reviewed from temp `.work/overlay-qa-shots`: mic final bar,
   mic+assistant boxes visible separately, newest caption replaces older,
   stop/reopen clean.

Core overlay test on our branch (base `004a0432` + scroll fix) without the
`--expect-pr357` flag: **passed** (`node tools/overlay-qa-check.cjs`), confirming
the caption/transcript and toggle/timeout regression checks pass on main too.
With `--expect-pr357` on our branch it fails at "spinner clears when answer is
in", as expected, because Claude's spinner fix is not on this branch. It also
fails on Claude's branch only if the capability is removed; no duplicate fix is
made here.

### Adjacent finding for Claude (not fixed here; no duplicate fix)

**Second request started while the first is still thinking keeps its spinner
until `chatDone`, not until its answer is in.**

- Repro in Claude head browser fixture: open AskBar, send A, emit
  `EV.thinking true`; reopen AskBar while A is still thinking and send B; emit
  `EV.thinking false` (B's answer in, no new `true` edge); 200 ms later spinner
  is still present. After `EV.chatDone` for B, spinner clears.
- Logged evidence: `ADJACENT_FINDING {"spinnerAfterAnswerIn":true,"clearsOnAnswerIn":false,"busyAfterChatDone":false,"askOpen":true}`.
- Cause in Claude head: `whenAnswered` registers after the shared thinking flag
  is already true; `VoiceEngine.think(true, at)` sets `thinkingFor.current = at`
  but returns early when `thinkingNow.current === true`, so it does not emit a
  new `EV.thinking=true` for the new owner. `whenAnswered` only completes on
  `true` then `false`, so it ignores B's first `false`. FloatingChat has the
  same shape if reopened and sent while a previous request is still thinking.
- Suggested owner-side fix: emit `EV.thinking` when ownership changes to a new
  request even if the boolean stays true (for example emit true when
  `at !== previous thinkingFor`), or seed watchers with the current state.
- On our branch with `--expect-pr357`, the same scenario is not separately
  asserted because PR #357 is not here; main uses `chatDone` for busy.

## Evidence tags and unverified paths

- **Verified (browser fixture, headless Edge/Chromium on Windows host):**
  scroll anchoring before/after, switching chats while scrolled up, and a new
  message arriving while scrolled away; helper tests; overlay/caption/spinner
  QA on Claude head `d1856a54`; overlay core regression on our branch;
  `tsc --noEmit`; `npm run build`; `git diff --check`.
- **Verified (no native packaged app):** none for the packaged Windows app.
- **Unverified / blocked — packaged Windows (Tauri/WebView2) main app:**
  - No built `izuki.exe` exists in `/c/iz/nova/src-tauri/target` (only
    `debug` folder/no exe at depth 4), and no packaged test copy was available.
  - The installed `C:\Users\Solomon Nwachukwu\AppData\Local\Izuki\izuki.exe` is
    the owner's live app (`izuki` PID 25472, "Izuki Overlay" was running), with a
    `claude` process PID 21548 also active. Per the triage rules, that copy and
    its personal data were not touched, and no foreground launch/control was
    done to avoid simultaneous desktop use with Claude.
  - Therefore the native WebView2 scroll smoothness, real OS-level overlay
    click-through, real mic/STT/TTS timing, and packaged-window orb behavior are
    **not verified here**; the browser fixture is a component-level proxy only.
    Native checks requested on PR #357 remain pending a safe packaged test copy
    (`tools/live-copy.mjs` expects a built exe) or owner/Claude's own native run.
- **Unverified:** real microphone/wake-word behavior in browser (WebView2 STT
  and TTS are native; browser fixture drives events), multiple monitor scaling,
  OS taskbar/work-area placement in the real overlay, and Firefox/Safari (CI
  uses Chrome; local test uses Edge).
- **Heads/PRs:** our branch `freebuff/chat-overlay-qa` based on `004a0432`;
  Claude PR #357 head `d1856a54`; prior web PR #358 untouched on
  `freebuff/web-demo-labels`.
- **Tests added:** `tools/scroll-anchor-check.mjs`,
  `tools/chat-scroll-check.cjs`, `tools/overlay-qa-check.cjs` + fixtures
  `tools/fixtures/chat-scroll.html`, `tools/fixtures/overlay-qa.html`;
  CI steps in `.github/workflows/verify.yml`.
