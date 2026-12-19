# Izuki 1.0.251: your AIs can use Izuki's hands, and the team room is on your phone

What changed in this release:

- **Your AIs can use Izuki's hands.** Press **Connect all** in the Team tab, and Izuki plugs itself into Claude, ChatGPT and Gemini on your PC. From their own apps they can ask Izuki to do things on your PC: open apps and sites, type and click, files, email, reminders, notes. It uses your normal plans, with no API key.
  - You see every request in the Team room ("🤝 asked Izuki: …"), along with Izuki's answer.
  - Anything risky, like sending, buying, deleting or passwords, still waits for your yes in Izuki, whichever AI asked.
  - Only one AI works your PC at a time, so two can't fight over the mouse.
  - Nothing works until you press Connect all. An AI answering inside the room still only talks.
- **The team room is on your phone.** Open **Team room** in the phone app's tools, or look in PC Missions. You see who's connected and what everyone said, and you can write to them. It's the same room as the PC's Team tab.

Tested for real on this PC, in a hidden test copy with made-up messages:
- 13 of 13 connector checks passed.
  - The real Claude Code and the real ChatGPT (Codex) each called Izuki's tool and posted in the room.
  - A wrong key was refused, and nothing ran before Connect all.
  - An AI answering in the room got no hands.
- The phone team room was tried in a browser against a stand-in PC: messages show safely, Send works, and an older PC hides it.
- 1008 Rust tests, plus the phone and page checks.
