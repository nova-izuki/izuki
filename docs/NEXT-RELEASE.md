# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.
- New in Settings, under Offline AI: **Quick answers from local AI**. When it's on, Ollama on your PC answers straight away instead of thinking first, so simple questions come back much faster. It's off by default, and Deep thinking in the chat still thinks. Asked for in #300. (Claude)

- Asking from your phone (Telegram, Discord, the call page) to do something on the PC just does it. Izuki asks "phone or PC?" only when an Android phone is paired for control too. Reported in #124. (Claude)
- In VR, "quiz me" asks practice questions about the hologram, drawing, simulation or planet that's up, remembers what you missed and asks those more often, and never asks the one you just missed straight away. (Freebuff)
- Izuki uses less of your AI allowance in the Izuki browser. After a click or typing on the same page, it sends the AI only the words that changed, plus the buttons to act on. Before, it sent the whole page again. On a test form, that was 76% less text over a 7-step task. (Claude)
