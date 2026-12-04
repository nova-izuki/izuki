# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.

- Izuki's free built-in AI (no key needed) can now do things on your screen, not just chat. Before, every screen task failed straight away because the request was too long for the free service. Now it gets a shorter rulebook and only the most useful details from your screen, and it never cuts the safety rules or your request. A free key in Settings still makes it faster and smarter. (Claude)
- If an AI plans the same click twice in a row by mistake, Izuki now does it once. A repeat you ask for ("twice", "3 times"), a button you press again and again (+, Next), or a double-click still works. (Claude)

- "Keep going" after a restart is safer. If Izuki stopped right after a step it couldn't confirm (like a Send whose page didn't answer in time), it now remembers that step. When you say "keep going", it first checks whether that step already happened, and doesn't do it twice. (Claude)
- If Izuki is closed, crashes or the PC loses power in the middle of a task, "keep going" after the restart still knows what was done. Any step that was in progress is checked on screen before it could be done twice. (Claude)
- With no AI key, Izuki now waits for the free AI's turn (it answers once every 45 seconds) instead of asking too early and being refused. Before, the message after a refusal could wrongly say you had no AI set up. (Claude)
- With no AI key but Ollama running on your PC, Izuki now uses it too: it answers straight away while the free AI waits for its turn, and nothing leaves your PC. (Claude)
- Every screen task now has limits: 20 minutes, and a fixed number of looks, actions and requests. A task that gets stuck can't run forever. If it reaches a limit, Izuki stops and says so in plain words ("I paused… check what's done, then say carry on") instead of calling it done. (Claude)
- Izuki sees more of a web page. Buttons inside boxes embedded from the same site, and inside self-contained page parts, can now be found and clicked. Switches, sliders, drop-downs and table cells are listed. Izuki can tell whether a box is ticked or a menu is open. Buttons that only appear when you hover are no longer clicked while hidden. Upload boxes now say "choose the file yourself" instead of showing an error. Controls on your screen that the browser extension couldn't see are no longer hidden from Izuki. Needs the browser extension's update (1.6.7). (Claude)
- When Izuki clicks something on a web page, it now checks that it actually worked: a switch turned on, a tick appeared, a list opened. If nothing changed, it says so instead of calling it done, and never clicks the same thing twice to find out. It can also now set custom sliders to a number and pick a choice in a drop-down list by its name. (Claude)
- If Izuki closes (or you press Stop) in the middle of a web task in the Chat tab, the chat now keeps what it had already done, by name ("clicked Add box"). Say "keep going" and it checks the page and carries on, instead of starting over and doing things twice. Before, a reply cut off by Izuki closing showed "That reply didn't come through" and its clicks were forgotten. (Claude)
