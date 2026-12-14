# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.
- When an app renames a button a saved skill uses, Izuki no longer just stops. It takes one quick AI look at the buttons on screen, picks the new one, and checks the result. If the check passes, the fixed step is saved as a new version of the skill (Undo brings the old one back). Anything risky, like Delete or Send, still asks you first. (Claude)
