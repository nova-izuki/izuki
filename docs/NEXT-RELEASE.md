# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.

- Background mode (Settings → While it works) now really leaves your mouse, keyboard and active window alone, even when Izuki's window is in front. It works through the web page itself or the app's own controls. A step that would need your mouse isn't done that way: Izuki finds another route, or tells you that step needs Focus mode. Before, Background only skipped the full-screen overlay, and still borrowed your cursor or window when you paused. Focus mode is unchanged. (Claude)
- New "Automatic" choice in Settings → While it works. For each step, Izuki takes the least disruptive way that works: its own abilities and app links first, then the web page itself, then the app's own controls, and your mouse only when nothing else can do it and you've paused. Background and Focus work as before.
- When Izuki presses a button in a Windows app without the mouse, it now checks that something in the app actually changed (the window, a dialog opening, the switch itself), and reads typed text back from the box. If nothing changed, it says it may not have worked and looks again, instead of reporting success.
- Izuki stops early when the same thing keeps failing: three of the same failure, or twice needing the mouse in Background mode. It says why, instead of trying the same way until it runs out of steps. (Claude)
- In Background mode, Izuki now looks only at the window it's working in (that app draws itself, even when covered), never at your whole screen. Before, it took a picture of the whole desktop, so it could see, and answer about, other things you had open. (Claude)
