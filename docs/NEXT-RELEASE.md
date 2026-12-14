# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.
- Skills Izuki learns during a chat are now named after what you asked, not your whole conversation, and older ones are tidied the same way. And when Izuki does a task itself by pressing named buttons, it keeps those steps by name, so after 3 checked wins that skill can run with no AI too. (Claude)
- When an app renames a button a saved skill uses, Izuki no longer just stops. It takes one quick AI look at the buttons on screen, picks the new one, and checks the result. If the check passes, the fixed step is saved as a new version of the skill (Undo brings the old one back). Anything risky, like Delete or Send, still asks you first. (Claude)
- A saved skill now also runs when its app is open but not in front, for example while you're typing in Izuki's chat. Izuki works in that app's window from behind, without moving your mouse or taking your keyboard, and leaves the window you were using in front. If the app has two windows open, Izuki doesn't guess. (Claude)
