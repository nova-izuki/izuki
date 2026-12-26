# Izuki 1.0.267: "do it on my PC" from your phone, who's waiting on your reply, and safer PC links

What changed in this release:

- **"Do it on my PC" from the phone.** Ask your phone about something, then say "do it for me on my PC", "set it up on my PC" or "go ahead on my PC": it goes to the PC with the last few messages, so the PC knows what "it" is. Anything that needs your yes still asks first, and Izuki still never types a password.
- **Long jobs still reach your phone.** If the PC takes longer than the phone waits, the answer comes as a notification ("Done on your PC", "Your PC needs you" or "Your PC couldn't finish that"). Tap it to read the whole answer, kept on the PC for a week for that phone only. The notification names which PC it came from, so it opens correctly even after you switch PCs. If that pairing is gone or the answer has expired, the phone says so plainly.
- **Remote is safer with more than one PC.** Switching PCs, closing or reopening Remote starts fresh. Typed text, passwords, folders, downloads, uploads, terminal commands, "Ask Izuki" replies, trackpad moves and held buttons from one PC never reach another. Tapping or typing waits until the new PC's own screen shows. "Ask Izuki" in Remote now waits for long answers too.
- **"Who's waiting on my reply?"** Ask "what emails do I need to reply to?" or "did I forget to reply to anyone?" and Izuki lists recent emails from people you haven't answered, newest first, on the PC, the phone and Discord. It only reads: nothing is sent unless you say yes to a draft. If it couldn't check an account, it says which one.
- **Meta's closed Llama API is switched off.** Meta closed it in July 2026, so calls to it only failed and slowed things down. It's now off and marked closed in Settings, setup and the phone's brain picker. Your saved key is kept. Meta's Llama models still work through Groq and NVIDIA.
- **Your Gemini key stays out of web addresses.** When Izuki lists Gemini models, the key now goes in a request header, the same as every other Gemini call.
- **The TV never acts on an old PC's answer.** If you re-pair or unlink the TV while a request is on its way, the late answer from the old link is dropped, and jobs from before the pairing are never replayed.
- **Clearer settings.** Settings and Talk share one plain choice for how Izuki works, and Smart Connect says plainly that nothing turns on unless you choose it. (Freebuff)
- **Website.** A new Focus Lock demo page lets you try a pretend task with made-up data: pause it, stop it, undo a step or watch a demo failure roll back. The inner pages now share the home page's night-sky look. (Freebuff)

Tested on this PC:
- On the exact release branch: 1062 Rust tests, the type check and build, and every web, phone, site, voice, panel and browser check passed. Every new safety fix has a test that fails on the code before it. Platform builds (Windows, web, Android, iPhone project) passed on the reviewed branch, three independent reviews cleared it, and the one issue a full Codex review found (Remote's Ask) is fixed with a test.
- Not tried on a physical phone, TV or tablet, and the phone-to-PC handoff wasn't run end to end on a real screen.
- Strict Background mode improvements (#268) are still being reviewed and are not in this release.
