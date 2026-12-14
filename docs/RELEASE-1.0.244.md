# Izuki 1.0.244: tasks you taught run on their own, and chain together

What changed in this release:

- **Tasks you taught Izuki now run on their own.** A task you showed Izuki (Show me once) that has worked, checked, 3 or more times is "Trusted". When you ask for it again, Izuki does it straight from your saved steps.
  - No AI is used, so it's faster, it's free, and it works offline.
  - Izuki still checks the result at the end, and tells you what it saw.
  - Send, Delete and Pay still ask you first.
  - It only does this when exactly one of your skills matches what you asked. If two could match, or none is trusted yet, the AI does the task as before. Izuki never guesses.
  - If a step has changed (a renamed button, say), Izuki notes the step in My Skills so you can fix it, and the AI finishes the task.
- **Skills chain together.** Ask "rename my latest download, then move it to invoices" and Izuki runs your two saved skills one after the other, checking each. If the second one goes wrong, Izuki tells you what it already did and where it stopped, instead of starting over and doing the first part twice.
- **"Bring Chrome to the front" works at once.** "Switch to Spotify", "pull up Freebuff", "go back to Word": Izuki brings an open app forward straight away, with no AI and no guessing. It used to take the AI several tries.
- **Use recommended settings shows that it worked.** The button now saves right away, reads your settings back to check them, and shows a green "Saved and checked" box. If something didn't save, an amber box says so.
- **A skills lab checks the learning engine before each release.** Freebuff built a test that replays saved skills on changed screens: moved buttons, new colours, a smaller window, renamed buttons, a look-alike button, a pop-up and a slow page. It scores how often the task really finished, how often Izuki stopped safely instead of guessing, and how many AI calls it used. All cases pass, with 0 false successes and 0 AI calls. (Freebuff)

Not tested yet: trusted skills running by themselves, and chained skills, on a real app on your PC. They were checked with automated tests and made-up data. A real run clicks in whatever app you're using, so it waits for a free PC. To try it: teach a small Notepad task with Show me once, then ask Izuki for it by name 3 times. The AI follows your steps and checks each run. When My Skills says Trusted, the next time you ask, it runs on its own.
