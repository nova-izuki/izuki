# Izuki 1.0.233: the free AI works on your screen, tasks never do a step twice, and a new sound waveform

What changed in this release:

- **The free built-in AI can do things on your screen.** With no AI key, Izuki's free AI used to fail every screen task straight away, because the request was too long for the free service. Now it gets a shorter rulebook and only the most useful details from your screen. It never cuts the safety rules or your request. A free key in Settings still makes it faster and smarter.
- **No key? Izuki waits for the free AI's turn.** The free AI answers about once every 45 seconds. Izuki now waits for that instead of asking too early and being refused, and it no longer wrongly says you have no AI set up. If Ollama is running on your PC, Izuki can use it too, so you get an answer while the free AI waits. With Ollama as your brain and “Only my brain” chosen in Settings, the answers come from your PC, but a web search Izuki runs for you still goes to the web.
- **Tasks never do the same step twice.**
  - If an AI plans the same click twice in a row by mistake, Izuki does it once. A repeat you ask for ("twice", "3 times"), a button meant to be pressed again and again (+, Next), and a double-click still work.
  - If Izuki is closed, crashes or the PC loses power in the middle of a task, "keep going" after the restart still knows what was done. A step that was in progress, or one Izuki couldn't confirm (like a Send whose page didn't answer in time), is checked on screen before Izuki carries on, so it isn't done again by mistake. If the screen can't show whether it happened, check before you say "keep going".
- **Every screen task has limits.** 20 minutes, and a fixed number of looks, actions and requests, so a stuck task can't run forever. At a limit Izuki stops and says so in plain words ("I paused… check what's done, then say carry on") instead of calling it done.
- **Izuki sees and uses more of a web page.**
  - It can find and click buttons inside boxes embedded from the same site and inside self-contained page parts. It lists switches, sliders, drop-downs and table cells, and it can tell whether a box is ticked or a menu is open.
  - Buttons that only appear when you hover are no longer clicked while hidden. Upload boxes say "choose the file yourself" instead of showing an error.
  - After clicking a switch or a tick box, Izuki checks that it worked: the switch turned on, the tick appeared. If nothing changed it says so, and it never clicks twice to find out. Other buttons and lists are pressed once and reported as done. It can also set custom sliders to a number and pick a drop-down choice by name.
  - This needs the browser extension's update (1.6.7).
- **School pages.** On a graded quiz or test in the Izuki browser, chat now refuses in code, not just by instruction, to pick an answer choice, type an answer or press Submit. It doesn't cover every graded quiz yet: an answer shown as a plain link, or a quiz inside an embedded part of the page, isn't recognised. It explains, and you enter the answer. Moving to the next question still works. The quiz rule also always reaches the AI in full, even when Izuki sends a shorter request.
- **Your own project stays private.** For questions about your own project, app or its review ("how's the review going?", "did my pull request pass?"), Izuki now checks your linked apps, or asks which project you mean, instead of searching the public web for it.
- **A new sound waveform, everywhere.** Izuki's sound picture is now rounded vertical bars in IZUKI's cyan, violet and pink. They move with the real microphone, Izuki's reply or the PC's sound, with the newest sound in the middle. The phone's chat and calls, the PC Island, hold-to-talk, the chat box while you dictate, and the TV all draw the same one. Settings → Your orb → Sound visualization offers Automatic, Vertical waveform, Orb, Minimal line and Off. The PC Island's strip is bigger and easier to read at low volume, it recovers when you switch headphones or speakers, and a hidden or Off surface draws nothing, which saves battery and CPU.
- **The phone's chats.**
  - Chats live in a proper drawer: every saved conversation, the open one marked "Now", one tap to continue, and a New chat button. You can search titles and what was said.
  - Deleting a chat from the drawer offers Undo for eight seconds, while the drawer stays open.
  - The top row is one calm line instead of a scrolling toolbar. Short conversations sit just above the message box, and Settings rows no longer cut their values off on small phones.
- **For developers:** a new unfamiliar-interface benchmark under `tools/interface-bench/` measures what Izuki's browser control can really find and verify, and records a baseline instead of claiming an untested pass.

Your settings, chats, AI keys and saved routines carry over as they are.
