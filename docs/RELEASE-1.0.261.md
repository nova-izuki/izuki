# Izuki 1.0.261: messages wait their turn, and "ask ChatGPT … and paste it"

What changed in this release:

- **Messages wait their turn.** Send a message while Izuki is working and it no longer stops the job: it waits and goes by itself when Izuki is free, like ChatGPT. It works on the Talk tab, the floating chat and the phone. Remove drops a waiting message, and Send now stops the job to get to it sooner.
- **"Ask ChatGPT for a poem and paste it in Notepad."** The ChatGPT app on your PC answers, the answer is copied, and Izuki pastes it where you said. It works with Claude and Gemini too, and from your phone.
- **Fewer trips to the website.** "Ask ChatGPT to translate good morning into Spanish" or "what type of…" now goes straight to the ChatGPT app. Words like "into" and "type" used to send it to the website.
- **"Find bugs in Izuki" / "check on Izuki."** Izuki reads its own log, lists what really failed, and posts it in the Team room for Claude Code. Email, chat and call details are never included.
- **An honest Team room.** Izuki no longer says it built updates (Claude Code and Freebuff do), and it doesn't promise to do something later that it never does.

Tested on this PC:
- A test copy asked your signed-in ChatGPT to translate "good morning" into Spanish (made-up). It showed "ChatGPT says: Buenos días".
- "Can u find bugs on izuki and let claude code know abt it" on a test copy gave the log report, and the report showed up in its Team room.
- The waiting-message checks on the Talk tab: a message with a file waits, the running answer isn't stopped, and the message goes once the answer is done. The phone's send-button rule was checked too.
- 1022 Rust tests, the type check, and every panel, phone, chat and overlay check.
- Not tried live: pasting into Notepad, because it would move your pointer while you were at the PC.
