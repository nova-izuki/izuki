# Izuki 1.0.248: "Hey Izuki, shut down", and a plainer home

What changed in this release:

- **Shut down, restart, sign out and sleep by voice.** Say "Hey Izuki, shut down", "restart my PC", "sign out of Windows" or "put my PC to sleep".
  - Shut down, restart and sign out close every app, so Izuki asks first: "Every app closes and anything not saved is lost." Say yes or tap Yes on the card. Say no and nothing happens.
  - An app with unsaved work can still stop Windows from closing it.
  - Sleep loses nothing, so it goes straight away, like "lock my PC".
  - Words that mean something else, like "restart the video" or "turn off captions", never touch the PC.
- **A plainer home.** No glass blur, glow, starfield or gradient text. It has solid dark surfaces, one flat colour from your app colours, and normal text. Every button and shortcut is where it was. (Freebuff)
- **The chat keeps your place.** Scroll up while Izuki is still answering and you stay where you are. A **Jump to latest** button appears when new words arrive. (Freebuff)
- **In VR:** listening shows one thin ring round the orb, and holograms with many parts stand them in two rows with labels you can read. (Freebuff)
- **Plain words when the AI fails.** If the free AI is down while you make flashcards or save notes by voice, Izuki says so in one sentence instead of reading out the service's error code.
- The website's demo says plainly that it's a preview: no reminder is scheduled and nothing is added to your calendar. (Freebuff)

Tested for real on this PC, in hidden test copies with made-up data:
- Power words: 6 of 6 checks passed. "Hey Izuki, shut down" asked first, and "no" ran nothing. "Restart my PC" then "yes" went ahead. Sleep answered at once. "Restart the video" left the PC alone.
  - Test copies never power anything off; they only log what they would run. The real shut down, restart, sign-out and sleep haven't been run on hardware yet.
- The new home in the packaged app at 1280 wide, plus the home and page checks at 1280, 760 and 460.
- Chat scrolling, overlay checks, the VR checks (85/85) and the website demo at phone and desktop widths.
- The free starter AI (Pollinations) has been failing on its side, so no flashcards were actually made in testing. A free key in Settings → Izuki's brain avoids it.
