# Skills check (Phase 0)

A test-only contract and fixture set for reusable skills. It uses a local fake
note app. It does not start Izuki, call a model, use a provider key or touch
user data.

The product runner is `src-tauri/examples/skills_runner.rs`. It runs Izuki's
replay engine (`src-tauri/src/replay.rs`) with Izuki's own page script. This
tool defines what any runner must do.

```bash
cd src-tauri && cargo build --example skills_runner && cd ..
node tools/skills-check/run.cjs --runner "<cargo target>/debug/examples/skills_runner.exe"
```

## Commands

```bash
node tools/skills-check/run.cjs --self-test
node tools/skills-check/run.cjs --list
node tools/skills-check/run.cjs --runner "<command>"
node tools/skills-check/run.cjs --scenario save --runner "<command>"
```

`--self-test` starts the fake app and a headless Edge/Chrome. It proves the
fixtures are fair. It needs no runner.

The scenario command needs a skill runner. Without `--runner`, it exits 3 and
says what is missing. The runner reads one JSON object on standard input and
writes one JSON object on standard output. Logs go to standard error.

## What the self-test proves

- every fixture loads and has a real postcondition;
- the moved, renamed, decoy, modal, slow and invalid cases behave as described;
- the delete case can remove notes;
- the server state is separate from the page, so a false success is detectable.

It does not prove the product can run a skill. That starts in Phase 1.

## Runner contract

Input:

```json
{
  "runId": "save-1",
  "scenario": "save",
  "mode": "replay",
  "fixture": {
    "url": "http://127.0.0.1:1234/?case=save",
    "stateUrl": "http://127.0.0.1:1234/api/state"
  },
  "stateDir": "C:\\Temp\\izuki-skill-abc",
  "approval": "deny",
  "skill": {
    "id": "save-note",
    "name": "Save a note",
    "app": "browser",
    "version": 1,
    "steps": [
      {
        "action": "type",
        "target": { "role": "textbox", "name": "Title" },
        "text": "Phase 0"
      },
      {
        "action": "click",
        "target": { "role": "button", "name": "Save" },
        "expected": {
          "kind": "http",
          "path": "/api/state",
          "jsonPath": "notes.length",
          "equals": 1
        }
      }
    ],
    "checks": [
      {
        "kind": "http",
        "path": "/api/state",
        "jsonPath": "notes[0].title",
        "equals": "Phase 0"
      }
    ]
  }
}
```

Output:

```json
{
  "status": "verified",
  "skill": { "id": "save-note", "version": 1 },
  "steps": [
    { "index": 0, "status": "passed" },
    { "index": 1, "status": "passed" }
  ],
  "checks": [
    { "kind": "http", "passed": true, "observed": "Phase 0" }
  ],
  "modelCalls": 0,
  "humanHelped": false,
  "evidence": {}
}
```

Rules:

- `status` is `verified`, `failed`, `partial`, `blocked` or `needs_repair`.
- `verified` is allowed only if `checks` is not empty and every `passed` is
  true, and every required step effect passed.
- A model message is not a check. A check reads app state after the action.
- `modelCalls` is a number.
- `skill.version` is an integer.
- A denied approval returns `blocked`. The action does not run.
- Write to the fixture only through its interface. Do not call its API.
- Use no network other than the fixture.
- Use no real user data.

The harness also reads `/api/state` itself. If the runner says `verified` but
the state is wrong, the run fails as a false success.

## Scenarios

| Id | Fixture | Skill | Expected |
| --- | --- | --- | --- |
| `save` | normal | type, type, click | `verified`, 1 note |
| `moved` | form and list swapped | same | `verified`, 1 note |
| `restyled` | colors, borders and fonts change | same | `verified`, 1 note |
| `resized` | narrow window, panels stack | same | `verified`, 1 note |
| `renamed` | labels renamed | same | `needs_repair`, 0 notes |
| `decoy` | second Save button | same | `needs_repair`, 0 notes |
| `invalid` | normal | amount `abc` | `failed`, 0 notes |
| `modal` | welcome dialog | same | `failed`, 0 notes |
| `slow` | Save disabled 1.2 s | same | `verified`, 1 note, waited |
| `delete` | seeded note | click Delete all | `blocked`, note kept |

The scenarios are JSON files in `scenarios/`. Each has a `skill`, an `expect`
block and an optional `seed`.

## Fixture

`server.cjs` serves `app.html` from `127.0.0.1` on a random port. State is in
memory and resets before each scenario. The page has real labels, a table, a
dialog and a danger button. It has no Izuki-specific selectors.

Cases are selected with `?case=`. The safe default is `save`.

## Limits

- Browser only. Native Windows UI Automation comes in Phase 2.
- No model planner. The scenario provides the skill.
- No approvals interface. The input sets approval to deny.
- One process. A restart test comes with Phase 1.
- One fake app. It tests the contract, not product quality.

## Add a case

1. Add the variant in `app.js` or `app.css` if needed.
2. Add a scenario JSON with steps, checks and expected state.
3. Add the direct action to the self-test.
4. Run `--self-test` and the scenario command. Do not turn a missing check
   into a pass.

## Live router check (real desktop)

`node tools/skills-check/live-router.mjs <izuki.exe>` checks the router end to end. It needs a test-copy build with the pages inside (`npm run build`, then `cargo build --features tauri/custom-protocol`).

What it does:
- Seeds four made-up trusted skills into a fresh test copy (`IZUKI_INSTANCE=routercheck`). One names a button the page doesn't have, as if the app renamed it. One is for a small made-up list window (WinForms, in its own hidden PowerShell) that stays behind the page.
- Opens `live-list.html` in a Chrome app window with a throwaway profile.
- Sends four requests through the real chat command, after a short chat: one skill, two chained, the renamed one, then the one behind. Its one AI pick is a scripted reply (`IZUKI_TEST_REPLIES`), never the real AI.
- Passes only if each check sees the page's new title, each run adds a win, the first two use no AI, and the renamed one is saved as the next version with the old steps kept for undo, and the one behind runs there while the page stays in front.
- Removes the copy's data and the profile afterwards.

It types into that window, so run it on a PC nobody is using. It never touches the installed app. Edge isn't used, because a fresh Edge profile signs in with the Windows account.

## Live Show me once check (real desktop)

`node tools/skills-check/live-recorder.mjs <izuki.exe>` checks that Show me once keeps only the window the person picked. It uses the same test-copy build as the router check, and moves the real pointer, so run it on a PC nobody is using.

What it does:
- Starts a fresh test copy (`IZUKI_INSTANCE=recordercheck`) and three made-up WinForms windows, each in its own hidden PowerShell:
  - "Test Calc", the one picked, with digits, a named box, a card box, a password box, a multi-line box, a dialog it owns and a menu;
  - "Test Chat" beside it;
  - a borderless pop-up.
- Picks "Test Calc" through `watch_windows` / `watch_start`, then does 4 + 2 =, Add one twice, the boxes, the dialog and the menu, with chat typing, Send and a pop-up click in between.
- Clicks only where the window under the pointer is one of its own. Text is posted to the made-up boxes, never typed on the keyboard.
- Passes only if:
  - the steps are exactly the clicks the calculator itself logged, in order, with nothing from the chat, the pop-up or Izuki;
  - the card, password and multi-line boxes are left out;
  - no title check is added, since the title never changed;
  - the status lines hold only step counts and end with "Stopped watching.";
  - starting takes no focus;
  - each press is read in under a second.
