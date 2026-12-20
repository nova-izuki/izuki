# Izuki 1.0.258: sign in with one button, and hear the Team room answer

What changed in this release:

- **Sign in with one button.** When ChatGPT, Claude or Gemini can't answer in the Team room because it isn't signed in, its card says "Not signed in yet" and shows a **Sign in** button. Pressing it opens that AI's own sign-in and takes you to its website. For Gemini, pick "Sign in with Google". You sign in there once; Izuki never sees your password. When you close the sign-in window, Izuki asks that AI your question again, so you don't have to retype it.
- **Hear the Team room answer.** After you speak into the Team room with the mic, the AIs' answers are read out loud for the next three minutes, one after another, on your PC and your phone. Typing never starts this, and muted replies stay muted.
- **Auto colours stay cool.** Auto no longer turns gold in the morning: it's ocean blue by day and violet Nova at night. Gold and Sunset are still one tap away in Settings → App colours. [Freebuff]
- **Ctrl+Alt+H whenever Izuki is on screen.** It now hides Izuki whenever it's showing, not only when another app is in front. Press it again to bring Izuki back. [Freebuff]
- **The hide key keeps clear of the emergency stop.** It can't be set to the eye-control emergency stop key.

Tested on this PC:
- The Team tab with a pretend AI that isn't signed in: the Sign in button shows only on its card and opens the right sign-in. It wasn't pressed in your real app, since signing in is yours to do.
- The phone's PC Missions against a stand-in PC: an answer that comes before you speak isn't read out, and after you speak the reply is read out once.
- 1010 Rust tests, the type check, the window keys check and the panel checks.
