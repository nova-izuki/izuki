# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.

- Quick Touch's floating button now sits above the taskbar, not on the clock, and its 44 px size is easier to tap. (Freebuff)
- Trusted skills now also run by themselves in the middle of a chat. Before, a short request after any chat message carried the chat along with it, so it never matched your skill. Text copied from a web page can never start a skill. (Claude)
- "Bring Freebuff to the front", "switch to Chrome", "pull up Spotify": Izuki now brings an open app forward at once, with no AI and no guessing. It used to take the AI several tries. (Claude)
- Skills now have a repeatable lab: the same saved skill is replayed on changed screens (moved, restyled, resized, renamed, a decoy, a dialog, a slow button) and scored for real completion, safe stops, AI calls and time. All 10 cases pass with 0 false successes and 0 AI calls. (Freebuff)
- The skills lab now writes a visual report: score cards, the change from the previous run, and one card per case, with filters and a Print button. (Freebuff)
- Pressing **Use recommended settings** now saves right away, reads the settings back to check them, and shows a green "Saved and checked" box. If something didn't save, it says so in amber instead.
- A task you've taught Izuki and that has worked 3+ times (checked) now runs straight from your saved steps when you ask for it again: no AI, faster, and it works offline. Izuki still checks the result, and asks before Send, Delete or Pay.
- Skills now chain: ask "rename my latest download, then move it to invoices" and Izuki runs your two saved skills one after the other, checking each. If the second one goes wrong, it tells you what it already did instead of starting over.
- Home now says how many tasks Izuki can do on its own, using the real trusted count from your skills. One tap opens My Skills. (Freebuff)
- My Skills and Easy settings now wear the same liquid glass: the trust tiles show a real fill from your record, and the checked result settles in without a bounce. Reduced motion is respected. (Freebuff)
- VR: hologram parts now have their real shapes, not a ball for everything: box, cylinder, cone, ring, capsule, wing, wheel and plate. Each shape uses one shared geometry, so more parts do not cost more memory. (Freebuff)
- VR: a thin ring now circles the orb while a call is listening, and it breathes with your voice. It fades out at the end and is not drawn at all while idle. (Freebuff)
