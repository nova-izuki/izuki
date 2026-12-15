# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.
- New in Settings, under Offline AI: **Quick answers from local AI**. When it's on, Ollama on your PC answers straight away instead of thinking first, so simple questions come back much faster. It's off by default, and Deep thinking in the chat still thinks. Asked for in #300. (Claude)

- Asking from your phone (Telegram, Discord, the call page) to do something on the PC just does it. Izuki asks "phone or PC?" only when an Android phone is paired for control too. Reported in #124. (Claude)
- In VR, "quiz me" asks practice questions about the hologram, drawing, simulation or planet that's up, remembers what you missed and asks those more often, and never asks the one you just missed straight away. (Freebuff)
- The public web demo now calls its reminder and calendar results previews, says plainly that no reminder was scheduled and nothing was added to the calendar, labels the composer Sample request / Run example with a visible note that no reminders or events are created, and calls the scroll/YouTube example a simulation. (Freebuff)
