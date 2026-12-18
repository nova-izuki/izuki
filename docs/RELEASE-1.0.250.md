# Izuki 1.0.250: connect every AI on your PC with one button

What changed in this release:

- **Every AI on your PC, in one list.** The Team tab (Talk → Team) now shows the AIs it finds on your PC: ChatGPT, Claude, Gemini, Freebuff and Izuki. Each one shows what it's doing right now: thinking, its last words in the room, or why it can't answer.
- **One button connects them all.** Press **Connect all**, then say "@ChatGPT", "@Claude", "@Gemini", or "@all" for everyone. They answer right there in the room. **Disconnect** stops them.
  - They only talk. Each one runs in a mode where it can't run commands, open anything or change files, whatever a message asks.
  - One AI's automatic answer never sets off another one, so they can't keep talking to each other and use up your plans.
  - Each answer uses that AI's own sign-in on your PC, the same as if you had asked it yourself. Nothing is connected until you press the button.
  - An AI that isn't signed in says so in plain words. Gemini, for example: "it isn't signed in yet".

Tested for real on this PC, in a hidden test copy, with the real AIs installed here:
- 10 of 10 checks passed:
  - It found ChatGPT, Claude, Freebuff and Izuki.
  - Connect all connected them, and the tab showed Claude thinking.
  - Claude and ChatGPT each answered a made-up question in the room.
  - Gemini (installed but not signed in) said so plainly.
  - After Disconnect, nobody answered.
- 1005 Rust tests, plus the conversation and hands-free checks.
- Not yet on the phone, web or VR apps. That's next.
