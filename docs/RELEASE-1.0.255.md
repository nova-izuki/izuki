# Izuki 1.0.255: free up space in one tap

What changed in this release:

- **Free up space, in the Files tab.** A new card shows how full your C: drive is and what can safely go.
  - **Free up space** clears old temp files, crash reports and old caches in one tap.
  - **Empty Recycle Bin** asks before it empties anything.
  - **Keep it clean by itself**: once a day, extra copies of downloads go to the Recycle Bin and things that have sat there for 30 days are deleted. When C: is nearly full, old temp files are cleared too, and you hear how much came back.
  - Your own files are never deleted.
- **The Team room always answers you.** A message with no @name now gets a reply from Izuki. ChatGPT, Claude and Gemini still answer only when you name them or say @all, because each reply uses their own plan.
- **Faster answers after a tool runs.** When a reply needs a tool, Izuki's second round no longer asks the AIs that just failed (busy, retired or out of credit).

Tested on this PC:
- On a test copy, the Files tab showed the real numbers for this PC: C: 662.7 GB free, about 318 MB safe to clear, and 8 items in the Recycle Bin. The switch turns on both tidy settings. Clean up wasn't pressed, so nothing was deleted.
- 1010 Rust tests (with new ones for the Team room and the skipped AIs), the type check and the build.
