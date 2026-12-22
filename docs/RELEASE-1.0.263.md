# Izuki 1.0.263: voice bars that follow you, a calmer look, and instant PC answers

What changed in this release:

- **Voice bars that follow you.** While the mic listens, thin bars flow across the Talk box, the quick-ask box, the Team room, the phone call and VR. Each bar is a real moment of your voice, in one quiet colour that matches light and dark themes. Silence is a still row of dots. The round orb is gone. (Freebuff started this; Claude finished it.)
- **The other sound bars are quiet too.** The Island's music bars, the quick-ask strip, the hold-to-talk chip, the phone's waveform and the TV lose the neon cyan-to-pink gradient and glow. They use one colour that follows your theme, and they stand still when there is no sound.
- **A calmer, more premium look on the PC and phone.** The main buttons are one soft-white key with dark text instead of a violet-to-teal gradient. Selected tabs and the side dock are quiet glass, and the background is a faint wash of your theme colour. The coloured glows, sparkle icons and ✨ labels are gone; every icon now says what its button does. The status screen no longer spins or glows on a timer. Your chosen Island and orb looks are unchanged.
- **A call rests when you tap stop.** The stop key ends the listen even before you've said anything, and the call waits for your tap. While it rests, the microphone is really off.
- **Instant PC answers.** "Am I online?", "is my Wi-Fi working?" and "what Wi-Fi am I on?" answer at once. If the Wi-Fi is up but the internet isn't, Izuki says so and what to try. "What are my PC specs?", "what version of Windows am I running?" and "what graphics card do I have?" give the Windows version, processor, memory and graphics card.
- **"What apps are open?"** lists the windows open on your PC (on the PC, phone and typed Talk) instead of checking your connected accounts. "How much RAM do I have?" says how much is in use out of the total. "How long has my PC been on?" answers at once.
- **Screen time for the week.** It answers "this week", "last week" and "the past week", not only today, and typed Talk gets the real numbers too. "How long is a week" or "playing football" go to the chat instead.
- **Typed Talk gets the real PC checks.** "Why is my PC slow?", "is my PC safe?" and "what's using my CPU/RAM?" give the same diagnosis as asking out loud. "Is my PC safe?" works from the phone too.
- **The PC chat knows today's date and time,** like the phone already did. "How many days until Christmas?" is worked out from today instead of guessed.
- **More private.** After "what apps are open?", the AI no longer sees your window titles, and it never sees your Wi-Fi name. You still see both. Quick answers no longer cancel a task Izuki is in the middle of.

Tested on this PC:
- On a test copy, "am I online", "wifi status", "about my PC" and "what time is it" answered at once. "How long is a week" and a commute question went to the chat.
- The phone's sound bars were drawn in a browser in dark and light themes: clean ink, still dots in silence. The new calm look was checked in screenshots of the PC and phone.
- The call's microphone code was run in a test: resting while the mic starts, two mic requests at once, and ending the call. No microphone is ever left open.
- 1030 Rust tests, the type check, the phone checks (VR 85/85), the Island, panel, theme, tabs and browser checks all passed.
- The iPhone build could not run on the last few changes because GitHub had no Mac free; it passed earlier on the same work.
