# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.

- Izuki's free built-in AI (no key needed) can now do things on your screen, not just chat. Before, every screen task failed straight away because the request was too long for the free service. Now it gets a shorter rulebook and only the most useful details from your screen, and it never cuts the safety rules or your request. A free key in Settings still makes it faster and smarter. (Claude)
- Izuki sees more of a web page. Buttons inside boxes embedded from the same site, and inside self-contained page parts, can now be found and clicked. Switches, sliders, drop-downs and table cells are listed. Izuki can tell whether a box is ticked or a menu is open. Buttons that only appear when you hover are no longer clicked while hidden. Upload boxes now say "choose the file yourself" instead of showing an error. Controls on your screen that the browser extension couldn't see are no longer hidden from Izuki. Needs the browser extension's update (1.6.7). (Claude)
- When Izuki clicks something on a web page, it now checks that it actually worked: a switch turned on, a tick appeared, a list opened. If nothing changed, it says so instead of calling it done, and never clicks the same thing twice to find out. It can also now set custom sliders to a number and pick a choice in a drop-down list by its name. (Claude)
