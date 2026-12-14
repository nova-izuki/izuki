# Izuki 1.0.246: skills that fix themselves and work behind you

What changed in this release:

- **A renamed button no longer breaks a skill.** Apps change their buttons, and a skill that pressed "Add to list" used to stop when it became "Add item". Now Izuki takes one quick AI look at the buttons on screen, picks the new one, and checks the result.
  - Only if the check passes is the fix saved, as a new version of the skill. Undo in My Skills brings the old one back.
  - It looks once per run. If a second button is gone too, it stops and tells you which step to fix.
  - If its pick is something like Delete or Send, it asks you first, as always.
- **Skills run even when their app is behind.** Before, a skill only ran if its app was the window in front. But when you type in Izuki's chat, the chat is in front. Now, if the app is open in one window, Izuki does the steps there from behind. It doesn't move your mouse or take your keyboard, and the window you were using stays in front. If the app has two windows open, Izuki doesn't guess which one.
- **Skills Izuki learns in a chat get sensible names.** They're named after what you asked, not your whole conversation, and older ones are tidied the same way. When Izuki does a task itself by pressing named buttons, it now keeps those steps by name too. So after 3 checked wins, that skill also runs with no AI.

Tested for real on this PC, in a test copy with made-up data (`tools/skills-check/live-router.mjs`):
- A skill with a renamed button found the new one, passed its check, and was saved as version 2.
- A skill whose app was behind ran there in about a tenth of a second, and the page in front stayed in front.
