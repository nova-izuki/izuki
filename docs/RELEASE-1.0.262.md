# Izuki 1.0.262: timers you can pause, edit your last message, and an honest Team room

What changed in this release:

- **Timers pause and resume.** "Pause the tea timer", "resume my timer". It works by voice, typing, the phone, the Island (Pause and Resume buttons on each timer) and in VR. "What timers do I have?" lists the running and paused ones. "A timer for 2 minutes called tea" is named Tea, and "cancel the 10 minutes timer" picks that one. "Don't cancel the timer" does nothing.
- **Real lists.** "What timers do I have?" and "what reminders do I have?" give the real list on the PC, phone and Discord. Before, the chat guessed.
- **Edit your last message, like ChatGPT.** Press the pencil next to it on the Talk tab (or More → Edit my question on the phone). Your words go back in the box so you can fix them and send again.
- **An honest Team room.** Izuki can't say it checked or finished something it never ran ("I've finished the checks… no bugs"). It can't promise to review something later either. When it means to check itself, it really runs the bug check and posts what it found. Misheard voice words like "books" for bugs are read in context.
- **Busy free AIs are waited out.** When every free AI is busy for a moment, a PC task now waits (up to 90 seconds, with a countdown) and carries on. Before, it gave up after two tries.
- **Quick answers from the PC itself.** "How much RAM am I using?" and "what's the date today" answer at once.
- **Screen fixes (Freebuff).** "What was I doing at 3 am?" now checks the morning. Asking about texting no longer gets the answer for X. A screen recording shows a live red pill on the Island with a Stop button. What Izuki can access has a Forget what Recall noted button.
- **The section bar folds itself (Freebuff).** When you scroll, press somewhere else or Tab away, the open section bar at the top of a tab goes back to one slim row.

Tested on this PC:
- On a test copy with made-up timers, I tested start, pause, resume, cancel and list by voice command. I also tested the Island's Pause and Resume buttons by timer, and cancelling a 10-minute timer by its length while a 1-minute one ran.
- I tested the Team room on a test copy with a pretend AI, using made-up messages. When it promised to "review the build and send a report to Claude Code", the bug check really ran and was posted. A second empty promise became the honest line.
- On a test copy, RAM, the date, named timers, the reminder list, and "check on Izuki" all answered correctly.
- 1023 Rust tests, the type check, the Island chat checks, the phone checks (VR 85/85) and the Quest check all passed.
- Not in this release: the flowing-lines mic (#432) is waiting on its last review fixes and comes next.
