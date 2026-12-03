# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.

- Izuki's free built-in AI (no key needed) can now do things on your screen, not just chat. Before, every screen task failed straight away because the request was too long for the free service. Now it gets a shorter rulebook and only the most useful details from your screen, and it never cuts the safety rules or your request. A free key in Settings still makes it faster and smarter. (Claude)
- Every screen task now has limits: 20 minutes, and a fixed number of looks, actions and requests. A task that gets stuck can't run forever. If it reaches a limit, Izuki stops and says so in plain words ("I paused… check what's done, then say carry on") instead of calling it done. (Claude)
