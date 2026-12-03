# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.

- One approval card for everything that matters. Before Izuki sends, posts, submits, pays, deletes, accepts terms or runs a command it wrote, it does all the work first, then stops at that one step and shows a card: what it will do, what it prepared and where it goes. Yes does only that step and carries on; No keeps everything else. Stop cancels any waiting card. (Claude)
- Settings → Izuki's permissions: choose Manual, Smart (default) or Auto-Approve, see and remove remembered permissions, reset them all, and read the list of recent decisions. Payments, passwords, permanent deletes, security changes and handing in school work always ask. (Claude)
- Saved flows, replays and watchers now use the same card, and a command Izuki wants to type into a terminal now asks with the command shown instead of being refused. (Claude)
- School work: Izuki writes reports and essays when asked. If the assignment itself says AI isn't allowed, it says so once and still helps. Handing an assignment in always asks first. Graded quizzes and tests are unchanged: Izuki explains, you pick. (Claude)
- Teaching Izuki your voice ("Recognize enrolled voices") works again: each take now listens until you finish the phrase, instead of cutting off after 4 seconds, so a late start no longer makes your takes "sound different". If two takes in a row still disagree, it starts the three takes over instead of getting stuck. (Claude)
- Izuki can ask another AI for you while it works. Say "ask ChatGPT to outline my report and put it in Word" (or Gemini, Claude, Copilot, Perplexity, Grok, DeepSeek, Le Chat, or any chat site's address): it asks in your browser, in a tab of its own, waits until the answer is completely finished, and types it in word for word where it belongs. It asks each question once, Stop ends it, and if you didn't name the site it asks you first. It also no longer refuses to type into ChatGPT when the conversation mentions a quiz or a test. Needs the browser extension's update (1.6.6). (Claude)
- When asking another AI, Izuki writes the question for your goal, checks the answer before using it, asks at most two short follow-ups if something is missing, and never more than four questions per task. If you don't name an AI, it uses the one you already have open. A task picked up again reuses an answer from the last half hour instead of asking again. (Claude)
- Fixes from Freebuff's acceptance run (#221):
  - Izuki no longer mistakes ordinary pages and apps for a graded quiz. Words like "testing", "for example" or "test environment" (as in Izuki's own Settings) don't count, and an article named after a test (like "Blood test - Wikipedia") isn't one either. A quiz word needs a question, points, attempts or answer choices beside it. Real quizzes are still protected.
  - A command with a folder name containing spaces (like `C:\Users\Your Name\…`) now has the path put in quotes, and a missing folder inside your own folders is made first. When a command was meant to make a file, Izuki checks the file is really there before saying it's done. If it isn't, Izuki reads the error and tries a fixed command, asking you again.
  - A command that only printed a warning (npm, git and pip do) is reported as done, with the warning shown; a real error is reported as an error, even when PowerShell exits normally.
  - Saying yes from your phone now shows "going ahead", the same as the PC, instead of "didn't work".
  - Starring, labelling, archiving and marking emails as read in your connected apps no longer ask first: they're easy to undo. Sending, deleting and sharing still ask.
  - The Island now shows how many things are waiting for your OK. You answer on the approval card.
  (Claude)
- Test copies of Izuki that we run while building it now stay completely out of your way. They get their own settings, storage and connections, nothing on your screen, and no keys, microphone, tray icon or background clean-ups. Your own Izuki stays the only one you see. (Claude)
