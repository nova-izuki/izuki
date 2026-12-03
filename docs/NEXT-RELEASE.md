# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.

- Izuki's free built-in AI (no key needed) can now do things on your screen, not just chat. Before, every screen task failed straight away because the request was too long for the free service. Now it gets a shorter rulebook and only the most useful details from your screen, and it never cuts the safety rules or your request. A free key in Settings still makes it faster and smarter. (Claude)
- Izuki’s voice visuals now follow the sound that is actually happening. The phone’s live call has a flowing ribbon driven by the real microphone or reply audio, and the floating orb no longer pretends with a random pulse. On the PC, the small Island waveform moves with the real system output, recovers after headphones or speakers change, and stops when nothing is on screen. (Freebuff)
- The phone’s chats now live in a proper drawer: every saved conversation, the open one marked “Now”, one tap to continue, and a new chat button. The phone top row is one calm line instead of a scrolling toolbar, with an original orbit mark for chats and six 44 px controls; on a 320 px screen it takes a second line rather than squeezing them. Home, Settings and the rest of the tools are still one tap away, and New chat waits in the drawer. (Freebuff)
- Freebuff added an independent unfamiliar-interface benchmark under `tools/interface-bench/`. It measures what the real browser controller can discover and verify, keeps backend-only capability labelled, and records a baseline instead of claiming an untested pass. (#228)
