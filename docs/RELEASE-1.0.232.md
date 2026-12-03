# Izuki 1.0.232: one approval card for everything that matters, Izuki can ask other AIs for you, and voice setup works again

What changed in this release:

- **One approval card for everything that matters.** Before Izuki sends, posts, submits, pays, deletes, accepts terms or runs a command it wrote, it does all the work first. Then it stops at that one step and shows a card: what it will do, what it prepared and where it goes. "Yes" does only that step and carries on from there; "No" skips it and keeps everything already done. Several waiting cards show one at a time ("1 of 3"), and the Island shows how many are waiting. You can also answer by saying "yes" or "no" in the chat or by voice, or from your phone.
- **Stop cancels anything waiting.** Stop, Esc, the emergency key, or "stop" from your phone cancels every card that's waiting, including email drafts, and nothing from it can run afterwards. A card left unanswered for 15 minutes is a no.
- **Settings › Izuki's permissions.** Choose how often Izuki asks:
  - **Manual:** it always asks.
  - **Smart** (the default): it asks unless you ticked "Don't ask again" for that kind of action in that app.
  - **Auto-Approve:** it acts on its own only inside the apps, websites or kinds of action you allow.

  You can see and remove each permission, reset them all, and read the list of recent decisions. Payments, passwords, permanent deletes, security changes and handing in school work always ask, in every mode.
- **Saved flows, replays and watchers use the same card**, so a replay never presses Send or Pay on its own. When Izuki wants to type a command into a terminal, it now shows you the command and asks, instead of refusing.
- **Izuki can ask another AI for you.** Say "ask ChatGPT to outline my report and put it in Word" (or Gemini, Claude, Copilot, Perplexity, Grok, DeepSeek, Le Chat, or any chat site's address). It asks in your browser, in a tab of its own, waits until the answer is completely finished, checks it, and types it in word for word where it belongs. It writes the question for your goal, asks at most two short follow-ups, and never more than four questions per task. If you don't name an AI, it uses the one you already have open. Stop ends it. Needs the browser extension's update (1.6.6).
- **School work.** Izuki writes reports and essays when you ask. If the assignment itself says AI isn't allowed, it tells you once and still helps with an outline and feedback. Handing an assignment in always asks first. Graded quizzes and tests are unchanged: Izuki explains the answer and you pick it. Practice quizzes are filled in.
- **Fewer false quiz warnings.** Ordinary pages and apps (Izuki's own Settings, an article like "Blood test - Wikipedia", words like "testing" or "for example") are no longer mistaken for a graded quiz. Real quizzes are still protected.
- **Commands that work in real folders.** A folder name with spaces (like `C:\Users\Your Name\…`) is now quoted, and a missing folder inside your own folders is made first. When a command was meant to make a file, Izuki checks the file is really there before saying it's done. A command that only printed a warning (npm, git and pip do) is reported as done, with the warning shown.
- **Your phone and the PC agree.** Saying yes from your phone now shows "going ahead", the same as the PC, instead of "didn't work".
- **Easy-to-undo email actions don't ask.** Starring, labelling, archiving and marking emails as read in your connected apps just happen. Sending, deleting and sharing still ask.
- **Teaching Izuki your voice works again** ("Recognize enrolled voices"). Each take now listens until you finish the phrase instead of cutting off after 4 seconds, so a late start no longer makes your takes "sound different". If two takes in a row still disagree, it starts the three takes over instead of getting stuck.
- **Test copies stay out of your way.** The copies of Izuki we run while building it now get their own settings and storage, and nothing on your screen. Your own Izuki stays the only one you see.
