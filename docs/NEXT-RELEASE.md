# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.

- Background mode (Settings → While it works) now really leaves your mouse, keyboard and active window alone, even when Izuki's window is in front. It works through the web page itself or the app's own controls. A step that would need your mouse isn't done that way: Izuki finds another route, or tells you that step needs Focus mode. Before, Background only skipped the full-screen overlay, and still borrowed your cursor or window when you paused. Focus mode is unchanged. (Claude)
- New "Automatic" choice in Settings → While it works. For each step, Izuki takes the least disruptive way that works: its own abilities and app links first, then the web page itself, then the app's own controls, and your mouse only when nothing else can do it and you've paused. Background and Focus work as before.
- When Izuki presses a button in a Windows app without the mouse, it now checks that something in the app actually changed (the window, a dialog opening, the switch itself), and reads typed text back from the box. If nothing changed, it says it may not have worked and looks again, instead of reporting success.
- Izuki stops early when the same thing keeps failing: three of the same failure, or twice needing the mouse in Background mode. It says why, instead of trying the same way until it runs out of steps. (Claude)
- In Background mode, Izuki now looks only at the window it's working in (that app draws itself, even when covered), never at your whole screen. Before, it took a picture of the whole desktop, so it could see, and answer about, other things you had open. (Claude)
- [Freebuff] New website page at izukinova.ai/focus-lock/: try a pretend invoice task with made-up data. Pause it, stop it, undo the last step, or turn on the synthetic demo failure to watch it stop at step 3, roll back that step and keep the count at 2 of 6. The page says clearly that it is a simulation.
- [Freebuff] Website: the homepage has an interactive deep-space hero again (a living starfield, a sunrise over a planet's edge, and an orb you can click to ripple the sky), with quieter pearl buttons and glass across the page (#457).
- [Freebuff] Website: the space hero now rests between touches, the page stars hold still, and reduced motion is respected live; the deep-space look stays the same (#457, #458).
- [Freebuff] The companion, help, pictures, privacy, safety, terms, links, browser-extension pages and the 404 page now share the home page's night sky: deep navy with still stars, pearl headings and buttons, and cool ice-blue icons. No motion was added. The primary Windows download card keeps its light pearl fill and dark, readable text on hover and keyboard focus.
