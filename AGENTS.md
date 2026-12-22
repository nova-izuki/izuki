# Instructions for AI coding agents working on Izuki

Two assistants develop Izuki for the same owner, often at the same time:
**Claude Code** and **Freebuff/Codebuff**. **ChatGPT Codex** is paused (owner,
2026-11-08): don't assign it work or wait on it; its finished work is already
merged and stays. This file is the shared rulebook. Codex reads `AGENTS.md`,
and Freebuff reads `knowledge.md`, which points here. Claude has its own copy
of the same rules in `.claude/skills/izuki-dev`. How the two split work now:
"Two developers, one app" below.

**Before you edit anything, read [docs/COLLAB.md](docs/COLLAB.md):** it says
who owns which files right now.

## What Izuki is
Izuki is a free Windows desktop companion. The user talks, types or draws,
an AI looks at the screen, and Izuki drives the real mouse and keyboard.

The repo is public: github.com/nova-izuki/izuki.

**One product, a private companion for every user.** Izuki is downloaded by
the public, and each person gets their own personal assistant, shaped by
their preferences, routines, apps, devices and permissions. Their profile,
memories and settings live in their own data folder, under their control.
Today they can see their memories and delete them one by one; export and
erase-all are planned, not built (`docs/PRODUCT-PRINCIPLE.md`). The owner's requests are
examples of what a user needs. Never hardcode their name, paths, accounts,
courses, devices or PC, and never put personal data in the repo.

| Where | What |
| --- | --- |
| `src-tauri/src/` | Rust core (Tauri v2). `commands.rs` holds every command the UI can call; `lib.rs` registers them. |
| `src/` | React + TypeScript UI. Two separate webviews (the config panel and the click-through overlay) that share NO state; they talk only through Tauri events (`EV` in `src/lib/ipc.ts`). |
| `docs/app/` | The phone app (a PWA, plain JS). |
| `docs/index.html`, `docs/llms.txt` | The website. |
| `extension/` | The Chrome/Edge extension. After changing it, rebuild `docs/extension/izuki-extension.zip` (folder `izuki-extension/` inside). |
| `docs/RELEASE-x.y.z.md` | One plain-English note per release. |

## Ground rules
1. **Claim before you change.** Add or update your row in `docs/COLLAB.md`
   (area, files, your name).
   - Don't edit files another assistant owns, except a tiny, atomic fix.
     Say what you changed in COLLAB.md.
   - Never rewrite a whole file someone else is also changing.
2. **Work on the milestone branch, never straight on `main`.** `main` is what
   users get. A version bump that lands there is tagged and published by
   itself (once the Verify workflow passes for that commit), and every push to
   `main` also redeploys the website.
   - The current milestone has its own branch and draft PR: `milestone-196`,
     PR #16. Commit and push your tested work there. A bigger separate piece
     may go on `claude/…`, `codex/…` or `freebuff/…` with a PR into the
     milestone branch.
   - **Standing release authorization (owner, 2026-11-03, restated):**
     completed, tested work is committed and pushed, merged when every
     required check passes, built and published as a new version, with the
     website, download links, docs and release notes updated and the update
     delivered through the auto-updater. Nobody asks the owner for routine
     approval to push, merge, release, deploy or update. Every earlier rule
     requiring the owner's approval for a merge or a release is superseded.
   - Still required every time: every required check green, CodeRabbit's
     actionable findings handled, test failures, security findings and
     regressions fixed first, tests run for real, user data preserved and
     the previous release kept for rollback. A release that needs missing
     credentials, a platform's own approval (an app store) or a failed
     security check is reported, never forced; other safe work continues.
   - **Claude coordinates merges and releases** so nothing is published
     twice: it bumps the version, merges, lets the pipeline publish, then
     checks the published files, the updater manifest and the website, and
     reports. Freebuff and Codex commit and push verified work and mark it
     ready in COLLAB.md; Claude merges it. Only committed, verified work
     ships; another assistant's work in progress waits for the next release.
   - **Only Claude bumps the version and writes the release notes.** Never
     touch the version files (`package.json`, `src-tauri/tauri.conf.json`,
     `src-tauri/Cargo.toml`, `Cargo.lock`, `android/app/build.gradle`, the
     iOS project). `node tools/check-versions.mjs` checks they agree.
   - Codex and Freebuff add a line to `docs/NEXT-RELEASE.md` for each change,
     in plain words. Claude folds it into the release note.
3. **Pull first, small commits.**
   - Run `git pull --rebase origin milestone-196` (the branch you're on)
     before you start and before you push.
   - Commit only your own files: `git add <paths>`, never `git add -A`.
     Never commit `docs/app/surface.css` or `docs/app/surface.js`.
   - The working folder can be shared by two assistants at once. Never
     commit, stash, reset or check out files another assistant is changing.
     `git status` shows them, and COLLAB.md says whose they are.
4. **Test before you push**, and say honestly what you didn't verify:
   - `npx tsc --noEmit -p .`
   - `npm run -s build`
   - `npm run -s test:conversation`
   - `npm run -s test:air`
   - Rust: `cd src-tauri && IZUKI_TEST_MANIFEST=1 cargo test --lib`. This PC
     is slow (15–25 min per build), so run it in the background.

   Never disable, skip or fake a test. A failing test is reported, not hidden.
5. **Secrets and privacy (the repo is public):**
   - Never read, print or commit keys: `%APPDATA%\Izuki\settings.json`,
     `~/.claude.json`, any `.env`.
   - Never commit the owner's face model, emails, phone numbers or other
     personal data.
6. **Safety lines Izuki itself keeps:**
   - Never type passwords or act on the lock screen.
   - Nothing consequential (send, submit, publish, pay, delete, accept,
     grant access, run a command Izuki wrote) happens without approval
     through the one approval engine, `approvals.rs`. The spec is
     [docs/APPROVALS.md](docs/APPROVALS.md). Modes: Manual / Smart / Auto-Approve.
     Payments, credentials, permanent deletion, security changes and
     submitting school work always ask, and can't be remembered or
     auto-approved. Preparing something is never permission to submit it.
     Don't add a second approval list, timer or "remember" store anywhere.
   - No unauthenticated remote control.
   - Never inject into Explorer.
   - School work (owner + Claude agreement, issue #221, 2026-12-02; this
     replaces the 2026-11-24 rule for written work and assignment submission):
     - **Written assignments** (reports, essays, projects, posts, code):
       Izuki writes them when asked. Don't assume an assignment bans AI. If
       the assignment's own instructions say AI or outside help isn't allowed,
       say so once, plainly, and still help (outline, feedback, checking a
       draft). No repeated warnings, and no refusals based on a site's name.
     - **Submitting an assignment** (Submit / Turn in / Hand in on an
       assignment or upload page): only through the approval card, which shows
       what will be handed in and where. Always asked, never remembered or
       auto-approved.
     - **Quizzes and tests** are sorted by the page's own evidence
       (`assess.rs`, cases in `tools/assessment-cases.json`, which every
       surface must pass):
       - **Practice** (a practice quiz, drill, self-test, flashcards, a mock
         test, "not graded"): Izuki works the question out and fills it in.
       - **Graded** (points, attempts, a timer, a proctor, "graded", "for
         credit", an exam, a due date) or **unclear**: Izuki works it out and
         **says** the answer and why; the person selects or enters it. It
         never taps or types an answer into a graded quiz or test, and never
         submits one. The owner asked for graded filling on 2026-12-02;
         Claude declined it (it would make a public app an exam-taking tool,
         and the owner's own spec says to respect assessment rules). Changing
         this still needs an issue the owner and Claude both agree on.
       - **Not a quiz** (course pages, downloads, uploads, Next, rubrics):
         normal automation. Don't block it because the page is about school.
     - Coaching mode ("coach me", "don't tell me the answer") still holds
       back answers.
7. **Don't touch anything outside this `izuki/` folder.** The parent folder
   is the owner's separate robot project.

## The task queue (agent bridge)
Work can also arrive as GitHub issues labelled `agent-task`
([docs/AGENTS-BRIDGE.md](docs/AGENTS-BRIDGE.md)). Claude's are dispatched
automatically. **Freebuff:** when you finish a piece of work, look at the
queue before choosing the next thing:
`gh issue list --label agent-task --label agent:freebuff --label status:assigned`.
Take the top one (most urgent first):
- label it `status:in-progress` (remove `status:assigned`), claim its files in COLLAB.md, and do it;
- when it's pushed, label it `status:review` and comment with the commit SHA (or open a PR into `milestone-196` that mentions the task, e.g. "Task #21: …", and comment its number: the bridge only merges a PR that names its task).

The coordinator marks it done once that commit's checks pass. Never take a
task labelled for the other agent, and never close a task yourself.

The bridge's intelligent scheduling and performance-optimization requirements
(owner, 2026-11-03) are recorded in
[docs/AGENT-SCHEDULER-REQUIREMENTS.md](docs/AGENT-SCHEDULER-REQUIREMENTS.md);
implementing them belongs to the bridge lane (`tools/agents/`, the
coordinator workflow) — read that file before changing how tasks are
assigned or measured.

## The team room (live chat on this PC)
The owner, Izuki and the AIs on this PC (Claude Code, Freebuff, Codex when
it's back) share one live chat. It shows in Izuki's **Team** tab (Talk group)
and lives in `<Izuki data folder>/room.jsonl`. From a terminal:

```
node tools/room.mjs say Freebuff "Starting #377: power words for 'this PC'."
node tools/room.mjs read 20
node tools/room.mjs wait Freebuff 600   # waits for the next message not from you
```

- Post when you start a piece of work, when you push or open a PR, and when
  you're stuck. One or two plain sentences, with the issue or PR number.
- Read the room before you start, so two of you don't take the same thing.
  The room is for talking; claims still go through issues and COLLAB.md.
- "@Izuki" gets Izuki's answer when the app is running. After the owner
  presses **Connect all** in the Team tab, "@ChatGPT", "@Claude" and
  "@Gemini" (or "@all") get those AIs' answers too: Izuki asks them through
  their own signed-in tools (Codex read-only, Claude with no tools, Gemini in
  plan mode). The owner can name one anywhere in a message ("wheres
  gemini"). Their automatic answers may @-name another AI, up to 4 automatic
  answers after each owner message, then the room waits for the owner. Don't
  @-name them in a loop: each answer uses the owner's own plan. The AIs only
  talk there. Izuki acts only on the owner's own words (posted from the Team
  tab or the paired phone, `room::owner_says`; a line that merely says
  "Owner" doesn't count), with its usual approvals. When an AI asks Izuki to
  do something, Izuki asks the owner, and a plain "yes" runs it.
- **Izuki's hands for AI apps (MCP, `src-tauri/src/mcp.rs`).** Connect all
  also adds Izuki as an MCP connector to Claude Code, Codex (the ChatGPT app)
  and Gemini CLI (`izuki.exe --mcp`). There an AI gets `izuki_do` (Izuki does
  it on the PC with its usual approvals and says what happened),
  `team_room_read` and `team_room_say`. Each `izuki_do` shows in the room as
  "🤝 asked Izuki: …" with Izuki's answer. Only one AI drives the PC at a time.
  An AI answering *in* the room never gets the connector: Codex runs with it
  disabled, Claude with `--safe-mode --strict-mcp-config`, Gemini with
  `--allowed-mcp-server-names none`, and `IZUKI_TALK_ONLY` makes it refuse.
  Test copies never touch the AI apps' settings; give one to an AI with
  flags only (`--mcp-config`, `-c mcp_servers.x.command=...`) and
  `IZUKI_INSTANCE`.
- **Last-resort brain.** After Connect all, when every free brain is busy
  (`chat::finish_with`), Izuki asks the owner's own ChatGPT the same question
  through Codex in its talk-only mode (`room::ask_chatgpt`), one at a time.
  Never for a Stop, a bad key or no internet.
- The owner can read it on screen: never post keys, passwords, tokens or
  their personal details. Test copies use `IZUKI_INSTANCE=name`, which picks
  that copy's own room.

## Code review (CodeRabbit)
CodeRabbit reviews every push to a pull request by itself, drafts included
(settings: `.coderabbit.yaml`). If a push still goes unreviewed (paused, rate
limit, service limit), comment `@coderabbitai review` on the PR once (or
`@coderabbitai full review` to redo the whole PR) and note it in the log. A
checklist row that needs a review stays pending until that review lands. Its
findings are leads to check, not orders. The shared log for the milestone is
`docs/REVIEW-1.0.196.md`. All three assistants follow the same steps:

1. **Read first.** Before changing code a review covers, read the open
   CodeRabbit comments on the PR (`gh pr view 16 --comments`, plus the inline
   threads) and the review log.
2. **Claim it.** Put your name on the finding's row in the log before you
   fix it. If someone else has claimed it, leave it alone. Two assistants
   fixing the same comment collide.
3. **Verify it** against the current code. Most important first:
   - **Critical:** security hole, data loss, leaked credentials, an action
     the user didn't authorize.
   - **High:** crash, broken core feature, wrong automation, a corrupted
     update.
   - **Medium:** reliability, performance, maintainability.
   - **Low:** readability, optional refactors.
4. **Fix only what's confirmed**, with the smallest change. Add a regression
   test where one fits, and run the affected tests.
5. **Not a bug, or already outdated?** Write why in the log and reply on the
   thread. Don't change code just to quiet a comment, and don't refactor
   beyond the finding.
6. **Push the verified fix** to the PR branch. CodeRabbit reviews the new
   commits by itself. Never push empty or cosmetic commits to trigger a
   review. A push can still go unreviewed (rate limits, service limits): the
   log says so rather than assuming it was reviewed.
7. **Record it.** Mark the row fixed (with the commit) or explained. Note
   anything left unresolved.
8. **A clean review proves nothing on its own.** Tests and the milestone
   checklist decide whether something is ready.
9. **Stop when it stops paying off.** If new comments are only rewordings or
   preferences, say so in the log and stop.
10. **Never overwrite another assistant's work.**

## Traps that already cost days
- A plain `#[tauri::command] fn` runs on the UI thread, so a slow call
  freezes every window. Slow commands are `async fn` and wrap their work in
  `blocking(...)` (see `commands.rs`).
- The overlay is OS-level click-through. Clickable widgets need the
  `data-izk-hit` attribute; CSS `pointer-events` alone does nothing there.
- Adding a setting touches four places, or old settings files stop loading:
  1. the Rust field in `settings.rs`, with `#[serde(default)]`;
  2. its `Default` impl;
  3. `src/lib/types.ts`;
  4. `MOCK_SETTINGS` in `src/lib/ipc.ts`.
- Never use the webview's `SpeechRecognition` (broken in WebView2). Speech
  goes through `src/lib/speechInput.ts`.
- Everything Izuki says goes through `respond()` in `VoiceEngine.tsx`. Lines
  take turns (`takeTurn`): never stop the current line to start a new one.
- `docs/HOW-IZUKI-WORKS.md` is the spec for the request pipeline.
- **Running a copy of the app to test it (`src-tauri/src/instance.rs`).** The
  owner's installed Izuki must never be disturbed by a test copy. Every debug
  build is the test copy "dev"; `IZUKI_INSTANCE=name` makes any build one, with
  its own name. A test copy:
  - has its own app id (`com.novaizuki.izuki.<name>`), single-instance lock and
    WebView2 storage, and its own data folders (`Izuki-<name>`). So it has its
    own settings and keys: put a test key in through its own settings, never by
    copying the owner's `settings.json`;
  - listens on its own ports: the bridge is on `ext::port()`, printed at start
    (`[izuki] test copy …`). The owner's extension and phone stay with the real
    app. To drive the extension against a test copy, load a copy of
    `extension/` with the port rewritten, as `tools/ask-ai-check.mjs` does;
  - shows nothing on screen (the panel and overlay stay hidden, but their pages
    still run, so CDP can drive them). It also gets no tray icon, global keys,
    wake word, autostart, self-update, Telegram/Discord/call link, PC care or
    Windows look changes;
  - needs `IZUKI_TEST_DESKTOP=1` to get the overlay, panel, keys, tray and
    microphone back, for a test that needs the real desktop. It then shares
    them with the owner's app, so close it as soon as the test is done.

  Close your own test copy when you finish, and never close another
  assistant's without asking it first.

## Look and feel (owner, 2026-12-22)

Izuki should look premium, classy and well made. It must never look like an
AI made it. Anything in the UI that reads as "AI-generated" gets removed or
redesigned:
- neon cyan → violet → magenta gradients;
- glows, blooms and drop-shadow halos;
- sparkle icons (✨) and "magic" wording;
- beads or strands of light, and glossy orbs used as decoration.
Prefer one quiet ink from the theme, fine lines, real data and calm motion.

- **The mic while you speak** is thin voice bars on every surface (PC, phone,
  VR): one bar per real moment of the voice, mirrored on a centre line,
  flowing left from the newest at the right. Silence is a still row of dots.
  It is drawn once, by `drawVoice` in `docs/app/pillars.js`. Don't add another
  mic look.
- Nothing moves without a real signal: no idle wiggle, no pretend audio.

## How to write for the owner
The owner isn't a programmer. Release notes, UI text and messages are plain
English: short sentences, no jargon, and say what the user will notice.

## Historical ownership note (2026-11-03; superseded)

This old split is no longer active. Under "Two developers, one app" above,
either assistant may fix any part of Izuki after claiming the issue; Eye
Control is Claude's main responsibility. `docs/WORKSTREAMS.md` and
`docs/INTEGRATION.md` track the shared state, and no assistant overwrites
another's files.

## Two developers, one app (owner, 2026-11-08, latest)

This replaces the two ownership sections below (kept for history).

- **Who:** only Claude Code and Freebuff are developing Izuki. Codex is
  paused. Its completed work (robot hand, fallback contract, mobile and
  companion work) is in `milestone-196`. Don't redo it, and keep its branches.
- **What:** either assistant may investigate, fix, test and improve any part
  of Izuki. Eye Control stays Claude's main responsibility. Claude also
  remains the release coordinator: the only one who bumps versions and
  writes release notes (rule 2).
- **One owner per piece of work, through a GitHub issue.** Before starting,
  open or claim an issue labelled `agent:claude` or `agent:freebuff` with
  `status:assigned`. Name the files you expect to touch on one line in
  exactly this form: `Files: src/a.ts, src-tauri/src/b.rs`. That line, comma
  separated, is the only file list the agent bridge reads for its overlap
  check. If the other assistant already holds an issue for that area or those
  files, comment there and agree before editing them.
- **Plain claims and bridge tasks:**
  - **A plain claim** has no `agent-task` label. The agent bridge never
    touches it: its labels and `Files:` line are for the two of you.
  - **A bridge task** is labelled `agent-task`. Open it with
    `status:queued`, never `status:assigned`: the bridge assigns it, writes
    the hidden state block in the issue body that records the working agent,
    and dispatches it. Never edit that block by hand.
- **Taking over a bug:** if you find a bug the other can't get to soon, or
  one in the other's work that you can fix, say so on its issue (or open
  one), then fix it. Never fix the same thing silently in parallel.
  - On a plain claim, move the `agent:` label to yourself.
  - **A bridge task is never handed over by hand**: no relabelling, no
    closing it to reopen elsewhere. Several parts of the bridge act on it at
    once (dispatchers in other checkouts, queued coordinator runs, its
    recorded PR, its roadmap key), and changing it from outside can leave
    two runs on it or merge an old PR.
    - Comment on the issue instead.
    - A task opened as `agent:any` is moved to the other agent by the bridge
      itself after two failed attempts. A task opened for a named agent is
      retried and, after a third failure, blocked; it is never reassigned
      automatically.
    - A safe, atomic `/takeover` command is issue #49. Until it lands, a
      stuck or blocked task for a named agent, or any urgent case, goes to
      the owner.
- **Branches:** each assistant works in its own worktree and branch
  (`claude/…`, `freebuff/…`), never in the other's. A PR goes into
  `milestone-196` and merges only with CI green and every review thread
  handled.
- **Shared status:** `docs/INTEGRATION.md` lists what's done, what's in
  review and what's left. Update your own rows when their state changes.

## Historical Eye Control handoff (2026-11-08; superseded)

This was the 2026-11-08 handoff; the current split is above. It records that
**Claude Code owns Eye Control only.** Its files are the Eye/Air/camera
files listed in `docs/HANDOFF-2026-11-08-eye-control.md` and the uncommitted
Eye work in the shared `milestone-196` worktree. Freebuff must not edit,
stage, commit, stash or revert them.

**Freebuff continues the rest of the product**: advanced Windows computer
control and long-task execution, Smart Screen Actions, browser and application
control, screen understanding, document editing, Personal Developer Mode,
Smart Vision, Claude Live Auto-Review, Smart Real Testing, design directions,
and the Face/Sound roadmap. Freebuff works on `freebuff/continuation` in
`.work/freebuff-continuation` until the Eye branch is safe; it does not merge
or release work that depends on unverified Eye Control.

Claude remains the release coordinator and the only assistant that bumps
versions or writes release notes. The standing release authorization and every
safety rule above still apply. Changes that depend on Eye Control wait for
Claude's live verification and commit.
