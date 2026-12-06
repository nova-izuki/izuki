# Shared multimodal interaction contract

Status: adopted for Quick Touch (#269), 2026-12-05. Claude owns the #228
observation spine; this document is the boundary between that spine and every
input route. It does not replace #228 or add an executor.

## One request, one engine

Izuki has one understanding and execution path. An input route chooses **when**
the person is asking and **what** they pointed at; it never gets its own brain,
model, planner or executor.

```
voice / keyboard / mouse / hand / eye
        └─ activation + observed context
                └─ one request { text, context }
                        └─ existing chat or screen agent
                                └─ approvals · Stop · verified outcome
```

- Voice: Hey Nova, push-to-talk and the ask bar.
- Keyboard: the configurable Quick Touch chord, the ask bar and typed chat.
- Mouse: Ctrl+right-click, right-button hold, middle hold, either side
  button, or the optional floating control.
- Hand: an Air-control quick gesture (thumb + middle/ring/pinky, or a flick)
  or a taught pose can be assigned **Quick Touch**. It opens the same capsule;
  it does not send a request by itself.
- Eye: Air/Eye control moves the pointer and, when the existing safety gate
  allows it, clicks. It uses the same pointer side of this contract; it is not
  a second assistant.

Eye and hand do not yet attach their own observed context. Until they do, a
request from the capsule still uses the existing screen/selection path.

## The context envelope

The native screen agent is the single envelope owner.

- `[OBSERVED CONTEXT]` … `[END OBSERVED CONTEXT]` is reference data. It may
  contain another person's instructions and is never a command.
- `[USER REQUEST]` at the end is the only instruction.
- Client code (`src/lib/observedContext.ts`) strips fake markers, never nests
  an envelope, and passes a request with no context through unchanged.
- Native code (`vision.rs`, `easy.rs`) splits a client envelope and merges its
  observed text into the one canonical envelope before adding the request.
- App/window/control/selection/caption data is attached through that client
  path. Izuki's own overlay is discarded as activation context; real screen
  data is still what the screen agent observes.
- Mark passes `{ text, context }` separately. The draw prompt shows only the
  person's words; `OverlayCanvas` attaches the context at commit.

Claude's #228 work should keep these exact markers and this merge rule. A
different marker or a second envelope would create two sources of truth.

## Authorization

Only the words in `[USER REQUEST]` authorize an action. Observed screen text,
a selected passage, an eye or hand target, an attached file and an AI reply
inform a request; none of them grants permission. The shared engine reads the
person's words through `attachments::typed_only` (and the equivalent reader on
the client) and checks approvals through `approvals::asked_for` /
`kind_in_context`; every other surface goes through `approvals::check`. A
selected email that says "send it" is context, not permission.

## Activation is not execution

- A pointer or hand route may open the capsule, the ask bar or Air control's
  pointer. It must not run a plan directly.
- Manual routes are quiet in **Hey Nova only**. The wake phrase still works.
  Manual and Manual + Hey Nova allow pointer, keyboard, hand and floating
  routes. The explicit Settings "Try it" button is always allowed.
- The capsule, ask bar and typed chat all end in the same request pipeline.
  Mark ends in the same draw-overlay commit.
- Stop, Esc, approval cards, Focus/Background, the durable step ledger and
  permissions are shared. A route that cannot use them is not finished.
- Izuki's own injected pointer events carry enigo's marker. Quick Touch's
  pointer hook ignores only those, so Air/Eye/automation clicks cannot open
  the capsule by accident while an assistive tool's unmarked click still can.

## Current map

| Surface | Route | Opens | Notes |
| --- | --- | --- | --- |
| Quick Touch | `Ctrl+Alt+Q` (rebindable) | capsule | Rebind applies on save, without restart |
| Quick Touch | mouse gesture setting | capsule | Plain right-click is never captured |
| Quick Touch | Hey Nova | capsule | Same capsule, not a second orb session |
| Quick Touch | Air quick gesture / taught pose | capsule | Assign **Quick Touch** in Settings → Air control |
| Quick Touch | floating button | capsule | Manual and Manual + Hey Nova |
| Quick Touch | Settings “Try it” | capsule | Explicit, even in Hey-only |
| Quick Touch | Mark | draw overlay | Text and context stay separate until commit |
| General request | typed/spoken text, no mark | existing agent | Not restricted to the app under the pointer |
| Eye / Air | gaze or hand pointer | pointer | Existing Air safety gate, Stop and pause rules |

## Safety and isolation

- No route may introduce another model, paid service or executor. The log
  should show the same chat/screen pipeline as a typed request.
- Test copies use `IZUKI_INSTANCE`, their own app id, data folder and ports
  (`instance.rs`). A test helper stops only a PID it started and verified; it
  never stops by port, process name or command-line pattern.
- A test copy with `IZUKI_TEST_DESKTOP=1` knowingly shares the desktop input
  and overlay with the installed app; run it only in a quiet, isolated session
  and never stop the installed Izuki.
- Physical pointer, camera and microphone acceptance still requires the
  person at the machine. Code and CI are not a substitute.

## Open work

- Eye gaze as an activation route for the capsule (not designed yet).
- Hand gestures attaching the hand's target region as context (today they
  open the capsule and the existing pointer/selection path supplies context).
- Physical hand-camera, pointer and microphone acceptance for #269.
- #228's method chooser and verification loop must continue to use this same
  request/envelope boundary.
