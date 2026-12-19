# Izuki 1.0.253: your watchers on your phone

What changed in this release:

- **Your watchers on your phone.** PC Missions on your phone now lists what your PC is watching for you, like a price drop or a new email. You can see whether each one is watching, paused, or has spotted its thing, and tap **Pause** or **Resume**. Your PC's Watchers tab changes too.
  - With that, every PC tab except My Skills has a phone side.

Tested on this PC:
- The phone part was tried in a browser against a stand-in PC. Names show safely, and Pause sends the right request and flips the row to Resume. The test also caught a clash with the Watch button before it shipped, which is fixed.
- Phone and page checks.
