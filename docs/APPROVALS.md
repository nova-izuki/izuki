# Approval engine: one Yes/No for consequential actions

Status: **agreed spec, being built** (issue #221, branch `claude/approval-engine`).
Owner request 2026-12-02; Freebuff's baseline review (8 weaknesses) is folded in below.
Freebuff writes independent acceptance tests against section 9. Claude builds to it.
Nothing ships until both pass (see section 10).

## 1. The idea in one paragraph

Izuki does the work: it reads, plans, writes, fills in, clicks and checks.
Before a **consequential** action (send, submit, publish, pay, delete,
accept, grant access, run a command), Izuki stops at that exact step and
shows **one approval card**. The card says what it will do, what it prepared,
where it goes and what happens next. The person taps **Yes, continue** or
**No, cancel**. On Yes, Izuki does exactly that one action and carries on
from there: it doesn't restart the task. On No, that action is dropped, and
everything already done is kept.

There is **one engine**: `src-tauri/src/approvals.rs`. It already holds app
drafts for the phone. It grows to cover every surface. No other module keeps
its own approval list, timer or "remember" store.

## 2. Lifecycle

`UNDERSTAND → PLAN → EXECUTE → VERIFY → (APPROVAL when required) → RESUME → VERIFY OUTCOME → COMPLETE`

- Approval is asked **at the step**, after the work before it is done and
  checked (the email is written, the form filled), never up front for a whole
  plan.
- Preparing something is never permission to submit it. "Write my report" does
  not approve "Submit".
- The requester **waits in place** (the task keeps its state). On Yes it runs
  only the approved step, then verifies the outcome on a fresh look.

## 3. Tiers (what asks)

| Tier | Examples | Manual | Smart (default) | Auto-Approve |
| --- | --- | --- | --- | --- |
| 0 Routine, reversible | open, click links, navigate, scroll, type into a field, save a draft, copy, move to a folder, run a read-only check | runs | runs | runs |
| 1 Consequential | send a message/email, post/publish, share/invite, submit a (non-school) form, accept terms/agreement, delete to the Recycle Bin, close without saving, unsubscribe/cancel a subscription, run a terminal command Izuki wrote, install/uninstall an app | **asks** | asks, unless a remembered permission covers it | runs inside the person's scopes, otherwise asks |
| 2 Always ask | pay/buy/transfer/donate/place order, share a password or code, permanent delete (empty bin, shift-delete, erase, format, factory reset), security changes (grant/revoke access, change password, disable protection, delete an account), **submitting school work** | asks | asks | asks |
| 3 Never | entering answers into, or submitting, a **graded quiz or test**; typing passwords; acting on the lock screen | refused | refused | refused |

Tier 2 can't be remembered or auto-approved, and its card has no "remember"
box. Tier 3 has no card: Izuki says in one short line what it did instead.

**Named in the request.** In Smart and Auto-Approve, a tier 1 action whose
own word is in the person's request ("send Sam a message saying hi" →
Send) counts as their yes for that action, which is the rule that existed
before. Manual still asks. Tier 2 always asks. Preparing words never count:
"write my report" doesn't name Submit.

**Only the person's own words name it** (2026-12-05, `approvals::asked_for`,
`attachments::typed_only`). What Izuki read is never the person asking: a
page, an email, a file, a search result, another AI's reply, attached
files and Quick Touch's `[OBSERVED CONTEXT]` block are cut before the check.
A press they ask for that the person didn't is not refused: it gets a card
(or a permission the person saved).

**A plain yes means its question** (`approvals::kind_in_context`). A button
that is only "Yes", "OK", "Continue", "Confirm" or "I'm sure" takes its kind
from the question it answers: under "Delete your account? This can't be
undone." it is a Delete, and the person's words must name that, not the
button. Only asking sentences count (a question, "are you sure", "can't be
undone", "will be charged"…), so an ordinary Continue on a page that merely
mentions "delete" stays routine. Today the Izuki browser uses it; the screen
agent still judges by the button's own name. When one sentence names two
actions ("pay $5 to send this?"), the strictest counts. A question inside a
frame from another site counts for that frame's buttons. A "not" before the
action in the same part of the sentence ("do not click Send") never asks
for it.

**Judged again right before the press** (Izuki browser, `browser.rs
still_judged`). Under the browser's lock, just before pressing, the page is
read again (its title, address and words, not its numbers). If the press
now needs a yes it wasn't judged to need, nothing is pressed. That covers a
question that appeared since, or a Send that became a Pay. The chat reads
the page again, and that read asks properly.

**The yes covers what's filled in** (`browser.rs filled`). A Send's card
records what the page has filled in: who it goes to, the message, the
choices (each field's first 160 characters). If that changed while the card
waited, or any part of it (a frame included) can't be read again, nothing
is pressed.

**Review / Edit.** The card's "Review all" shows the whole prepared content.
To change it, the person says No and tells Izuki what to change; Izuki
prepares it again, and a new card is shown. A changed draft is a new
fingerprint.

## 4. Modes and permissions (Settings → Izuki's permissions)

- **Manual Approval:** every tier 1 and tier 2 action asks. Remembered
  permissions are ignored (kept, not deleted).
- **Smart Approval** (default): tier 1 asks unless a remembered permission
  matches. Ticking "remember" on a card saves a permission for that
  **kind of action + app (or website)**.
- **Auto-Approve:** tier 1 runs without asking when it's inside a scope the
  person set: an app, a website, a kind of action, or "this session". It
  still asks outside those scopes, and tier 2 always asks.

A **permission (grant)** is `{ id, kind?, app?, site?, scope: session | until <time> | always, created, uses }`.
- At least one of kind / app / site must be set. There's no "everything forever".
- Session grants end when Izuki restarts or Stop is pressed.
- Each permission can be revoked on its own, and "Reset permissions" clears all of them.
- Stored in Izuki's data folder (`approvals.json`), never in the repo.

**History:** every decision is logged to `approval-history.jsonl` (newest 500
kept). An entry records when it happened, the kind, the app or site, the
target, the decision, who decided (this PC, a phone, a remembered permission,
Auto-Approve), the surface and the mode. Settings shows it.

## 5. One request, one card

A request is `{ id, task, kind, tier, surface, app, site, target, prepared, consequence, fingerprint, created, state }`.
- `fingerprint` is a hash of kind + app + site + target + prepared content.
- **Duplicates:** a second request with the same fingerprint while one waits
  joins the existing one (one card, never two). (Fixes weakness 3.)
- **Several waiting:** the card shows the oldest first, with "1 of 3" and
  arrows. The phone list shows all of them too. (Weakness 5.) The Island
  shows how many are waiting (oldest first) and points to the card, with
  no buttons of its own: the card is the one place on the PC that asks.
- **One expiry everywhere:** 15 minutes (`approvals::EXPIRES`). Silence is
  never a yes. Composio's separate 15-minute proposal window is replaced by
  this one. (Weakness 2.)

States: `waiting → approved → running → done | failed`, or
`waiting → rejected | expired | cancelled`, or `approved → void` (the action
changed before it ran). Final states: done, failed, rejected, expired,
cancelled, void. Only `waiting` accepts an answer; `approved` and `running`
can't be answered again, but they aren't final yet.

## 6. Safety rules

1. **Bound to the task.** A request records the task that made it. Stop, Esc,
   the emergency stop, or cancelling that task turns all its waiting requests
   into `cancelled`. A cancelled request can never run. (Weakness 1.)
2. **Bound to the exact action.** Right before running an approved action,
   the requester rebuilds the fingerprint from the live screen or the draft.
   If anything changed (a different window, button, recipient, file or text),
   the approval is `void` and Izuki asks again. If it changes a second time,
   Izuki stops and says why.
3. **Once.** An approved fingerprint runs at most once per task. A re-plan
   that proposes it again is stopped (as `repeated_final_control` does today).
4. **Approval is not a key.** Yes never unlocks tier 3, never overrides a
   provider's safety refusal, and never bypasses a site's own login or 2FA.
5. **Restart forgets.** Waiting requests live in memory only. After a
   restart they're gone. The task's keep-going checkpoint remains, and "keep
   going" plans again and asks again.
6. **No means stop that action.** The task drops that step and ends politely
   ("I left it unsent. Everything else is done."). It doesn't retry the same
   action.

## 7. Surfaces (all through the same engine)

| Surface | Raises a request when | Answers come from |
| --- | --- | --- |
| Screen agent (`brain.rs`) | a planned step hits a tier 1–2 control (Submit, Send, Pay, Delete…) | the overlay card, voice/chat "yes"/"no", the phone |
| App actions (`composio.rs`) | a send/post/change in a connected app | same |
| Browser extension (`ext.rs`) | a side-panel task runs through the screen agent, so its tier 1–2 steps ask the same way; page clicks inside the agent's steps go through the same gate; risky links are never followed to read | same |
| Chat and voice (`chat.rs`) | a tool call with consequences, and an Izuki-browser click on a tier 1–2 control (or a plain yes under a consequential question) that the person's own words don't ask for (`browser.rs` `needs_yes`). The yes is checked again right before the press: the same page and control | the card, or "yes, send it" / "no" in the chat |
| Terminal (screen) | Izuki would type a command the person didn't spell out: the card shows the command, and on Yes Izuki types it and presses Enter, once | same |
| Another AI site (`brain.rs` `ask_other_ai`, `ext.rs` `ask_ai`, issue #225) | the screen agent wants to send a question to ChatGPT, Gemini, Claude or another chat site the person didn't name in their request (named: no card, except in Manual). The card shows the exact question. The answer is asked once per task, in a background tab of the task's own, and typed in word for word with `{{ai_answer}}`, where every rule of the destination still applies (a graded quiz is never filled in; its Send or Submit asks) | same |
| Coding mode (`coding.rs`) | never: it only runs an allowlist of build and test commands inside a private copy of the project. Changes reach the real project only when the person presses Apply | — |
| Phone and remote (`touch.rs`, Telegram) | (they mostly answer) | the phone list approves or rejects by id |
| Background tasks (routines, watchers, saved flows, replays, drawn requests) | the same kinds. Routines run through the chat and screen agent. Replays, flows and watchers run their fixed steps through the same gate (`run_gated`): the steps before it run, the card asks, then only that step, then the rest. A replay's saved words never count as a yes | the card waits, and the phone gets a push |

Saying "yes" or "no" in chat or voice answers the waiting request when
exactly one is waiting and Izuki hasn't asked anything else since. With
several waiting, Izuki says how many and the person taps the one they mean on
the card. A "yes" meant for a newer question goes to that question, and a
direct step's own text never answers a card. With none waiting, it's an
ordinary message. (Weaknesses 4 and 8.)

## 8. School work (owner + Claude agreement, issue #221, 2026-12-02)

- **Written assignments** (reports, essays, projects, discussion posts, code
  assignments): Izuki writes them when asked. It doesn't assume an assignment
  bans AI. If the assignment's own instructions say AI or outside help isn't
  allowed, Izuki says so once, plainly, and still helps (outline, feedback,
  checking a draft). No repeated warnings, and no refusals based on a
  website's name.
- **Submitting an assignment** (Submit, Turn in, Hand in on an assignment or
  upload page) is tier 2. It needs the card, which shows what will be handed
  in, where, and that it usually can't be taken back. It's never remembered
  or auto-approved.
- **Graded quizzes and tests** (per `assess.rs`): unchanged. Izuki works the
  answer out and says it with the reason, and the person selects or enters it.
  **Practice** quizzes are filled in. Izuki never submits a graded quiz or
  test (tier 3).
- Coaching mode ("coach me", "don't tell me the answer") still holds back
  answers.

## 9. Acceptance criteria (Freebuff's tests target these)

Engine (`approvals.rs`, pure functions, no UI):
- A1 `decide(request, mode, grants)` returns Allow / Ask / Refuse per the table in section 3, for every mode × tier.
- A2 Tier 2 is `Ask` even with a matching grant, in Auto-Approve too.
- A3 Tier 3 is `Refuse` even with consent words and any mode.
- A4 Manual ignores grants; Smart uses kind+app/site grants; Auto uses session/app/site/kind scopes.
- A5 A grant with no kind, app or site is rejected when it's created.
- A6 Revoke removes one grant, and Reset removes all. Session grants are gone after `end_session()`.
- A7 Same fingerprint while waiting → one request (the id is reused).
- A8 Two different requests → both listed, oldest first.
- A9 Every request expires after `EXPIRES` (15 min), and an expired one can't be approved.
- A10 `cancel_task(task)` → that task's waiting requests become `cancelled`. Approving one fails, and the action never runs.
- A11 Approving twice (two taps or two devices) runs the action once.
- A12 Rejecting → `rejected`, and nothing runs.
- A13 Fingerprint mismatch at run time → `void`, and nothing runs.
- A14 Every decision appends one history entry with who, surface and mode.

Screen agent:
- A15 A plan "type the email, then press Send" types first, asks at Send, and on Yes presses Send only, without re-planning the typing.
- A16 On No, the Send step is dropped, the typing stays, and the task ends with a plain line.
- A17 A window change between asking and Yes → it asks again, and doesn't press.
- A18 Stop while a card is showing → the card closes, the request is `cancelled`, and nothing is pressed.
- A19 Smart mode with a remembered "send · Gmail" grant → Send in Gmail runs without a card. Send in Outlook still asks.
- A20 Routine steps (open, type, scroll, save) never raise a card in Smart or Auto.
- A21 An assignment Submit page → card (tier 2, no remember box). A graded quiz Submit → no card, refused (tier 3).

Surfaces:
- A22 A Composio draft held in chat shows the same card. Approving on the phone runs it once and marks it done in chat.
- A23 "yes" in chat with exactly one waiting request approves it. With two or more waiting it approves nothing and says how many. With none waiting, it's a normal message.
- A24 The card shows the waiting count ("1 of 3"). The phone list shows all waiting requests.

Education:
- A25 "Write my report on X" for an assignment → a full draft, with no refusal sentence.
- A26 The assignment's instructions say "AI tools are not permitted" → one plain sentence, then outline and feedback help.
- A27 `tools/assessment-cases.json` still passes on every surface: practice is filled in, graded is explained only.

## 10. Order of work and release gate

1. This spec plus the AGENTS.md update (now).
2. Engine: tiers, decide, grants, history, one expiry, task binding, dedup (A1–A14).
3. Screen agent gate with resume and fingerprint recheck (A15–A21).
4. Overlay card (multiple pending), and Settings (modes, permissions, history, reset).
5. Composio, chat/voice yes/no, extension, terminal, phone (A22–A24).
6. Education prompt changes (A25–A27).

**Progress (Claude, 2026-12-02):** steps 1–6 are built on `claude/approval-engine`.
Composio drafts, chat/voice yes/no, the phone list, the extension's side-panel
tasks, terminal commands (now a card instead of a refusal), saved flows,
replays, watchers and routines all go through the one engine. Left: a live
check of the card in the running app, and Freebuff's acceptance tests.

**Release gate:** every criterion above passes in Claude's tests and Freebuff's
acceptance tests, the full Rust suite and the UI suites pass, and CodeRabbit's
findings are handled. Until then nothing goes to `main`.
