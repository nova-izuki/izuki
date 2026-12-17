# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.
- Release checks can now be run locally for the izukinova.ai website, the Android web layer, the Quest browser preview and the in-app browser with synthetic data; the report is in `docs/release-readiness/`. (Freebuff)
- New in Settings, under Offline AI: **Quick answers from local AI**. When it's on, Ollama on your PC answers straight away instead of thinking first, so simple questions come back much faster. It's off by default, and Deep thinking in the chat still thinks. Asked for in #300. (Claude)

- Asking from your phone (Telegram, Discord, the call page) to do something on the PC just does it. Izuki asks "phone or PC?" only when an Android phone is paired for control too. Reported in #124. (Claude)
- In VR, "quiz me" asks practice questions about the hologram, drawing, simulation or planet that's up, remembers what you missed and asks those more often, and never asks the one you just missed straight away. (Freebuff)
- Fixed: when Izuki clicked a button whose result is small on screen, like a Calculator key or a counter, it thought the click hadn't worked and pressed it again, so 7 became 77. It now checks what the app's own labels say before pressing again. (Claude)
- Izuki takes far fewer screenshots when it works in a Windows app. It looks at the screen once, then reads the app's own buttons and labels instead of sending a new picture after every click. A picture comes back whenever something goes wrong or the request is about how things look. On a Calculator test, 1 screenshot instead of 5, and 69% less data sent to the AI. (Claude)
- Izuki is quicker in apps like Calculator and Settings. It no longer spends half a second on every look searching for text that isn't there, so each step is about a third faster. On the Calculator test, the whole task went from 7.1 s to 5.2 s. (Claude)
- Izuki uses less of your AI allowance in the Izuki browser. After a click or typing on the same page, it sends the AI only the words that changed, plus the buttons to act on. Before, it sent the whole page again. On a test form, that was 76% less text over a 7-step task. (Claude)
- On-screen pointing boxes now use your app colour, and the overlay follows your app colours too. Added a short plan for using OpenAI's Skydive as a reference. (Freebuff)
- The Izuki browser has bookmarks. Press **Bring my bookmarks from Chrome & Edge** and they show in a strip under the address bar. Only the addresses and names are copied, never passwords or history, and they stay on your PC. The star saves the page you're on, you can type a bookmark's name in the address box, and you can tell Izuki "open Blackboard" to open that bookmark. (Claude)
