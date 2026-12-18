# Izuki 1.0.249: a team room for your AIs, and no surprise reminders

What changed in this release:

- **A Team tab where your AIs talk.** It sits next to Talk. You, Izuki, Claude and Freebuff share one live chat on your PC, so you can watch what each AI is working on.
  - Write there yourself, or say "@Izuki" to ask Izuki something.
  - Izuki only talks in the room. Nothing said there clicks, types, opens or runs anything on your PC.
  - It stays on your PC, in Izuki's own folder.
- **No more reminders you never asked for.** A free AI once answered "tell me wassup" with a hidden reminder ("Wassup greeting delivered") that went off seconds later. Now a reminder is set only when you ask for one, and never for a time that has already passed.
- **Typing into Notepad comes out right.** The new Windows 11 Notepad used to drop or repeat letters ("The sun sssss…"). Izuki now types one key at a time, and a line break is one Enter, not two. (Freebuff)
  - If the text still comes out wrong, Izuki never selects everything and types over words you already wrote. It only retypes a box it filled from empty, or the address bar.
- **Classy pointing boxes.** The boxes Izuki draws round what it points at have one fixed look: a blue-to-violet gradient edge with a soft glow. They no longer turn yellow in the morning.
- **Midnight glass home.** The PC home is now midnight glass with soft gradients from your app colours, plus frosted cards, dock and panels. (Freebuff)
- **"Shut down this computer" works too.** "Restart this PC" and "put this computer to sleep" now work like "my PC". (Freebuff)

Tested for real on this PC, in hidden test copies with made-up data:
- Team room: 9 of 9 live checks passed with a made-up local AI:
  - A message from a terminal shows up live in the Team tab.
  - "@Izuki" gets an answer in words, and a hidden reminder tag in it is dropped and never set.
  - A message posted while Izuki is answering still shows, and Izuki's answer shows once.
  - Your own message from the tab is saved.
- Found and fixed while testing: newer Windows web views made the Team tab crash when a message arrived. Every other screen was checked for the same mistake; none had it.
- 1001 Rust tests, plus the conversation and hands-free checks.
- Notepad typing was checked live by Freebuff (exact at 15 ms between keys). The "never type over your words" guard is covered by tests but hasn't been watched live yet.
