# Waiting for the next release

- Quest and web chat: a failed key no longer hides the free AI's retry time or connection error, and Settings has a Back to chat button next to the key check. (Dot)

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

## After 1.0.232 (claude/nova-connect, issue #229)

- Izuki knows who it is. Every AI it talks to, on the PC, the phone and the web, is told that Izuki was created by Solomon Nwachukwu, and that the AI model answering (Gemini, Llama or another) comes from a separate company that doesn't own Izuki. Asked which model is answering, it says so. (Claude)
- When Gemini is busy on the phone or web app, Izuki now tries your other connected AIs before giving up, and says what happened in plain words instead of showing Google's error message. The technical details are still in the troubleshooting log. (Claude)
- Meta closed its Llama API in July 2026, so Izuki no longer offers it as a free AI. Llama still works through Groq or NVIDIA. (Claude)
- Paste a whole setup: copy an example from an AI's website (a cURL or Python example, an .env file, JSON or YAML) and paste it into Quick setup on the PC, or into Settings on the phone and web app. Izuki finds the service, address, model and key, shows what it found and what it costs, and saves it only after a real test answers. It never runs anything you paste, and it won't send a key to an address that doesn't belong to that key's service. (Claude)
- Settings › AI now starts with four plain choices: Automatic (Izuki picks and switches when one is busy), Free Only (never an AI that charges you; paid services and unknown online ones are skipped), Local Only (only AI on this PC, nothing leaves it) and Custom (the old order-and-backup choices). On the PC for now; the phone and web app follow. (Claude)
- On the phone, web and Quest apps, a key that stops working (wrong, deleted or out of free uses) no longer leaves you stuck: when none of your AIs can answer, Izuki's free built-in AI answers instead, and the troubleshooting log says why. This is the fix for Meta's Quest review ("stuck unable to interact with the AI companion using the provided key"). (Claude)
- The Quest, phone and web apps can hear you with no key at all. A Quest headset's browser can't turn speech into words by itself, so before this a missing or dead key left it deaf. Now Izuki uses the same open speech model as the PC app, running inside the browser: the first time it downloads once (about 60 MB) and after that it hears you in under a second. Your voice never leaves the device. (Claude)
