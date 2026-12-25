# Izuki 1.0.266: a calmer, premium phone app, a new website hero, and maximise that works everywhere

What changed in this release:

- **The phone app has a new look.** It has one quiet dark palette with warm ink, fine lines and a single orange accent. The neon gradients, glows and emoji are gone. The home screen, chats, tools, settings, the call screen and the PC remote all share it. Settings and the remote use simple line icons. The Stop button is a darker red, so its white text is easy to read (4.78:1 contrast, checked by a test). Every feature is still where it was.
- **The website's homepage hero.** It has an interactive deep-space scene: a starfield, a sunrise over a planet's edge, and an orb you can tap to ripple the sky. It rests between touches, the page stars hold still, and it follows your reduced-motion setting as soon as you change it. (Freebuff, #457 and #458.)
- **"Maximise the Freebuff window" works now.** Apps that draw their own title bar (Electron apps, Windows Terminal) used to refuse the click. When you ask Izuki to maximise or minimise a window, it now does that through Windows itself and checks that it happened. Maximise on a window that's already maximised restores it, the same as the button. Close is still a real click.

Tested on this PC:
- 1038 Rust tests, the type check, the version check, the phone checks, the conversation checks (117), the site checks and the browser checks passed. The final CI for #458 and #459 passed, including the iPhone project and the Android builds.
- The new phone look was checked in a desktop browser at phone size. It hasn't been tried on a physical iPhone or Android phone yet. Maximise on a custom-title-bar app hasn't been tried live yet.
