# Izuki 1.0.257: talk to the Team room, and PC Care in one button

What changed in this release:

- **Talk to the Team room.** A mic button sits next to Send, on the PC and on your phone, so you can speak instead of typing. Your words show as you talk. With auto-send on, they're sent as soon as you stop.
- **The Team room is quicker.** New messages show in about a quarter of a second, not up to a second and a half. Izuki thinks in the background, so what the other AIs post shows straight away. A line under the chat says who's typing ("Izuki is typing…"), and the phone shows "(thinking…)" next to the AI. These first arrived in 1.0.256 without a mention in its notes. This release also makes sure the typing line can't get stuck.
- **PC Care is one button.** Settings → PC Care shows one clear status and one button that does the right thing. Your health checks sit in a row with their one-tap fixes, and one switch, "Look after my PC by itself", runs it all. If a check fails, it says so and lets you try again. Everything else is under "Choose what it does" and "More tools". [Freebuff]
- **Easier window keys.** Minimise is bigger and says its word. Close to tray is set apart. A "Tuck Izuki away" key shows while Izuki works in another app, and Izuki keeps working. **Ctrl+Alt+H** hides Izuki or brings it back from any app; you can change it in Settings → Shortcuts. [Freebuff]
- **A new glass look on the website.** The homepage opens with a live glass orb. The help, screenshots and policy pages now share its fonts and glass cards. The app's home page has glass tiles on its five starter buttons. [Freebuff]

Tested on this PC:
- On a test copy with a fake slow AI, all 14 Team room checks passed: the mic button is there, a new post shows in under 1.5 seconds, the typing line shows and then clears, a message sent while Izuki thinks shows first, and each answer shows once. The phone mic was tested in Chrome with a stand-in recognizer.
- Freebuff's PC Care check passes at all three window sizes, with nothing overflowing. The tabs check passed three times in a row.
- 1010 Rust tests, the type check, and the panel and website checks.
