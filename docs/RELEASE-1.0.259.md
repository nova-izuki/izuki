# Izuki 1.0.259: a smarter Team room, and "what are they saying?"

What changed in this release:

- **The Team room talks on its own.** Izuki knows which AIs are in the room right now and brings one in when it would answer better (code, a long write-up, a second opinion). It searches the web first for news, scores and prices, and can do what you ask on the PC straight from the room.
- **Your ChatGPT as a backup brain.** When every free brain is busy, Izuki asks the ChatGPT you're signed in to on this PC instead of giving up. To have ChatGPT answer first, turn on Settings → My ChatGPT answers first. It's slower and uses your ChatGPT plan.
- **"What are they saying?"** Ask while a video, lecture or call is playing. Izuki listens to your PC's sound (not the mic) for 20 seconds, then quotes what was said. Say "summarize this video" for a short summary. It only listens when you ask, and nothing is saved. You need a free Groq or Gemini key for this.
- **"Why is my sound so low?"** Izuki reads your real Windows volume and each app's slider, then says what's wrong. Say "fix my sound" to have it fixed.
- **Volume comes back after Izuki talks.** An app that was quiet while Izuki was speaking (Chrome, say) now goes back to its normal volume, even if it had stopped playing in between.
- **"Open Chrome and search for X" does one Google search.** It no longer goes to YouTube or opens a second browser.
- **The floating chat doesn't get stuck.** You can send a new message while Izuki is still working. It stops waiting if the answer never starts. Dragging ends properly when you let go anywhere.
- **The task card goes away when the task is done.**
- **Fewer wasted tries.** A local Ollama model that isn't downloaded is no longer asked on every look. It's tried again every 10 minutes, so it works by itself once you download it.
- **Section bars open everything.** When the quick-jump options at the top of a tab don't all fit, "All N" opens them into rows, so every part is one press away. Minimise, Escape or picking a part folds it back. [Freebuff]

Tested on this PC:
- Test copies only, with made-up content: the floating chat, the task card, the sound check (read-only), ChatGPT answering when the free brain is busy and when you choose it first, and the "what are they saying?" request reaching the listener.
- 1021 Rust tests, the type check, the overlay checks and the panel checks.
