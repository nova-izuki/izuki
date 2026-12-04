# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.

- Izuki's free built-in AI (no key needed) can now do things on your screen, not just chat. Before, every screen task failed straight away because the request was too long for the free service. Now it gets a shorter rulebook and only the most useful details from your screen, and it never cuts the safety rules or your request. A free key in Settings still makes it faster and smarter. (Claude)
- With no AI key, Izuki now waits for the free AI's turn (it answers once every 45 seconds) instead of asking too early and being refused. Before, the message after a refusal could wrongly say you had no AI set up. (Claude)
- With no AI key but Ollama running on your PC, Izuki now uses it too: it answers straight away while the free AI waits for its turn, and nothing leaves your PC. (Claude)
