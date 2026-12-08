# Izuki 1.0.234: Quick Touch, web tasks that never redo a step, and background missions

What changed in this release:

- **Quick Touch, a new way to talk to Izuki.** Press Ctrl+Alt+Q or Ctrl+right-click and a small capsule appears beside the pointer. Click to record, keep using your other apps while you speak, then click to finish. In Settings → Quick Touch you can switch to holding the button while you speak, or a conversation that keeps listening after each answer. You can also pick another gesture: holding the right or middle button still, or a mouse side button. There's an optional small floating button too, and a Mark button that hands your words to the drawing overlay. A plain right-click and a normal middle-click work exactly as before unless you choose that gesture. If Hey Nova was on before this update, it stays on.
- **Web tasks never do a step twice.**
  - Izuki keeps its own record of what a web task has done: each click, drag, upload, typed text, choice, saved file, command and workflow, with whether it was checked. If Izuki closes, crashes or you press Stop, "keep going" picks up where it left off. A step it already did, like placing an order, isn't done again, unless you asked for more ("add two boxes" still adds the second).
  - A step whose result isn't known is checked on the page before Izuki carries on. A workflow (which may send something) or a press of Enter isn't repeated without asking you. A step that failed can be tried again.
  - Izuki checks what a change really did instead of trusting its own report: a saved file is read back, and a command that ends with an error counts as failed. You can see each step in Settings → Privacy → "What Izuki did", with a 🌐 for the Izuki browser.
  - If the AI asks for the same action twice in a row, Izuki does it once and looks at the page first. Repeats you ask for ("twice", "again") and buttons meant to be pressed again and again (+, Next) still work.
- **Missions work in the background.** A mission uses Izuki's own tools (web pages, files, Izuki's browser) without touching your mouse. If it truly needs your screen, it waits and says "Needs your screen". It starts by itself when you step away, or right away when you press "Do it on my screen".
  - Each mission can be paused, resumed, cancelled (even while it runs) or moved to the front, from the PC and from the phone. A mission added from your phone is marked 📱 and can't read this PC's files or clipboard.
  - "Try again" on a mission that didn't finish picks it up where it was, without redoing what it already did.
  - A mission has its own conversation, so it doesn't mix with your phone chat.
- **The Chat tab can do more in the Izuki browser.**
  - Upload a file to a website (an assignment, a receipt, a form). Izuki asks first on the approval card, showing the file and the site, and attaches it only after your yes. Pressing Submit is still a separate step you approve. It won't upload files that hold passwords, keys or sign-ins.
  - Downloads land in your Downloads folder, and the chat is told where each one went, so "download the report and tell me what it says" works in one go.
  - Use your clipboard: "what did I copy?" or "copy the tracking number". It won't read out anything that looks like a password or code.
  - Drag a list item or a card to a new place, resize a panel by its handle, select text, ctrl- or shift-click several items, double-click, right-click and press and hold. Drags move like a hand, so pages that ignore instant jumps still respond. It can also click and drag inside drawing areas, such as maps, charts and drawing apps.
  - After each click, Izuki tells the AI what changed on the page, so it checks the result instead of clicking again.
  - Izuki remembers the route a web task took when it worked (the address and the buttons by name, never what you typed), so a similar task next time spends fewer free-AI replies finding its way.
- **A page can't press Send, Pay or Delete for you.** If a page, an email or an AI reply asks Izuki to press one of these in the Izuki browser, Izuki asks you first with a card, unless you asked for it yourself or saved a permission in Settings → Izuki's permissions. If what's filled in changes before your yes, nothing is pressed.
- **The free AI goes further.**
  - Long tasks are no longer refused for being too long: Izuki trims the conversation to fit, keeping its rules whole and the newest part first.
  - When you name one web address from your phone, a call, Telegram or a mission, Izuki opens it straight away. The weather for a named place and a search you ask for in so many words work the same way. Each saves one free-AI turn (about 45 seconds).
  - When the free AI has used its replies for the day, the phone, voice and missions say so and when it resets, instead of showing an error. Missions wait for the reset, and wait out the free AI's 45-second turn instead of timing out.
- **The same rules everywhere.** The Chat tab, voice, hands-free, the phone, calls, Telegram and missions all handle an AI that mixes talk with steps the same way: the real step runs, and anything the AI made up after it is dropped. "Done" after a step that failed is corrected. From the phone, a call or Telegram, your PC's files and clipboard stay off-limits.
- **Eye and Air Control aim better.** In Eye Control, when your look lands near several buttons, they fan out as big numbered chips: look at one or say its number, then double blink or say "click". Moving the real mouse with your eyes is still switched off. In Air Control's Balanced and Precision modes, the ring slows down when your hand does on a small target, so a shaky hand doesn't throw it off.
- **Smaller fixes.** A question that mentions weekdays ("what time does it open on weekdays?") is no longer taken as a request to set up a routine.

Your settings, chats, AI keys and saved routines carry over as they are.
