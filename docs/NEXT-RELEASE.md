# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.

- Izuki no longer types into or clicks things hidden behind a pop-up dialog in its browser; it sees only what you could reach. Found by Freebuff's skills check. (Claude)
- My Skills: Test now replays a skill you taught with Show me once by itself, with no AI. If a button was renamed or there are two with the same name, it stops at that step and tells you which one to fix. Send, Delete and Pay buttons still ask first. (Claude)
- Fewer "I stopped before I could verify that the whole task finished" messages: Izuki no longer mistakes a finished answer ("Freebuff is open and showing its dashboard", "I've already cleared the temp files") for a promise and goes round again, which often ran into the free AI's per-minute limit. (Claude)
- My Skills: a skill is only called Trusted after it has worked, checked, 3 or more times. One lucky run now says "Learning", not 100%. The top of the page shows how many of your skills Izuki can be trusted with. (Claude)
- Show me once now remembers where a task ended (the window's name) and uses it as the check, so My Skills' Test can say "Worked" for real. A replay only counts it if the window wasn't already like that, and it asks you to open the right app first instead of clicking in the wrong one. (Claude)
- Skills now have a repeatable lab: the same saved skill is replayed on changed screens (moved, restyled, resized, renamed, a decoy, a dialog, a slow button) and scored for real completion, safe stops, AI calls and time. All 10 cases pass with 0 false successes and 0 AI calls. (Freebuff)
