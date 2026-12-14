# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.

- "Bring Freebuff to the front", "switch to Chrome", "pull up Spotify": Izuki now brings an open app forward at once, with no AI and no guessing. It used to take the AI several tries. (Claude)
- Pressing **Use recommended settings** now saves right away, reads the settings back to check them, and shows a green "Saved and checked" box. If something didn't save, it says so in amber instead.
- A task you've taught Izuki and that has worked 3+ times (checked) now runs straight from your saved steps when you ask for it again: no AI, faster, and it works offline. Izuki still checks the result, and asks before Send, Delete or Pay.
- Skills now chain: ask "rename my latest download, then move it to invoices" and Izuki runs your two saved skills one after the other, checking each. If the second one goes wrong, it tells you what it already did instead of starting over.
- Quick Touch's floating button now sits above the taskbar, not on the clock, and its 44 px size is easier to tap. (Freebuff)
