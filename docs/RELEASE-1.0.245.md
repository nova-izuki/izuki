# Izuki 1.0.245: your skills work mid-chat, and Home shows what Izuki has learned

What changed in this release:

- **Trusted skills now run by themselves in the middle of a chat too.** In 1.0.244 a trusted skill ran on its own only when you hadn't chatted first. After any chat message, a short request carried the chat along with it, so it never matched your skill. Now Izuki matches on what you asked.
  - Words on a web page or in copied text can never start a skill.
  - Tested for real on this PC, in a test copy with made-up data. "Add milk to my test list" ran in under half a second with no AI, and a two-skill request in under a second. Both were checked from the window afterwards.
- **Home shows what Izuki has learned.** Under the command bar: "Izuki can now do 3 of your 5 tasks". It counts only skills that worked, checked, 3 or more times. Tap it to open My Skills. If you haven't taught it anything yet, it says "Show Izuki a task once and it learns it". (Freebuff)
- **My Skills and Easy settings look like liquid glass.** The trust tiles fill up from your real record. The green "Saved and checked" box settles in gently. If you've turned on reduced motion in Windows, it stays still. (Freebuff)
- **Quick Touch's floating button stays above the taskbar.** It no longer sits on the clock, and it's bigger and easier to tap. (Freebuff)
- **VR:** hologram parts have their real shapes (box, cylinder, cone, ring, wing, wheel and more), not a ball for everything. A thin ring circles the orb while a call is listening, and it breathes with your voice. (Freebuff)

Not tested yet: the VR changes on a real headset (checked with automated tests), and Quick Touch's new spot on a real screen.
