# Izuki 1.0.243: fewer false "I stopped" messages, and skills that check themselves

What changed in this release:

- **Fewer "I stopped before I could verify that the whole task finished" messages.** Izuki was mistaking some finished answers for promises: "Freebuff is open and showing its dashboard", "I've already cleared the temp files". So it went round again, and with a free AI that extra round often hit the per-minute limit and ended with that message. Now words Izuki reads off the screen, and things it says it already did, count as a finish.
- **My Skills: Test runs with no AI.** For a skill you taught with Show me once, Test now does the steps itself in the app you're using. It uses the app's own buttons, so your mouse stays where it is.
  - If a button was renamed, or two buttons have the same name, it stops at that step and tells you which one to fix.
  - If you're in the wrong app, it asks you to open the right one first instead of clicking somewhere else.
  - Send, Delete and Pay buttons still ask you first.
- **Show me once remembers where a task ended.** When you press Done, it adds a last line with the window's name, such as `then the window says "shopping list - Notepad"`. That is how Test knows it really worked. It only counts if the window wasn't already called that before the test. You can delete that line if the name changes every time.
- **My Skills is more honest about how sure it is.** A skill is called Trusted only after it has worked, checked, 3 or more times. One lucky run says "Learning". The top of the page shows how many of your skills are trusted. (Claude, with Freebuff's fixes: a skill only gets a win when Izuki actually used it, not just suggested it. Old skills no longer start with a made-up win, and My Skills fits a phone screen.)
- **The Izuki browser no longer clicks things hidden behind a pop-up.** If a website opens a dialog, Izuki only uses what you could reach. Freebuff's skills check found this.

Not tested yet: Test and Show me once on a real app on your PC. They were checked with automated tests and made-up data. A real run clicks in whatever app you're using, so it waits for a free PC.
