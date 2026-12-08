# NOVA Spatial: design branch

The owner's direction (2026-12-08): an original, award-level look for every Izuki
surface, a signature particle reconstruction, three working layout concepts before
anything is rebuilt, and none of it allowed to slow stable releases.

This folder holds standalone previews. Nothing here is wired into the app, the phone
app or the website yet.

## Run it

```
npx vite design/nova-spatial --port 5199
```

Open http://localhost:5199/. The hub links the three layout concepts and the core.

## What's here

| File | What it is |
|---|---|
| `../../src/lib/novaCore.js` | The signature core: one GPU particle system (Three.js, custom GLSL). Every grain holds two forms, the core sphere and the NOVA mark. The signature move dissolves one in a left-to-right sweep and rebuilds the other. |
| `core.html` | The core on its own: every state, the three quality levels, light and dark. |
| `stage.html`, `command.html`, `strata.html` | Concepts A, B and C. Each plays the same sample task. |
| `nova.css` | NOVA Glass tokens: Obsidian `#090D15`, Glass `#202D40`, Nova mint `#78E8D5`, Aurora `#9D99F5`, Pearl `#F1F5FF`, plus a light theme. |
| `icons.js` | The first IZUKI icons: one family on a 24-unit grid with a 1.6 stroke. They replace emoji and stock icon sets. |
| `demo.js` | The sample task all three concepts play. |

## Rules the core follows

- **It moves only for real states:** idle, listening, thinking, working, needs-you, error. Listening follows the microphone level the device measures; nothing is recorded or sent. No animation stands in for progress that isn't happening.
- **Quality levels:** Lightweight 9k grains, Balanced 36k, Immersive 90k. The recommendation comes from the measured GPU cost of a frame, not from frame timing, because a hidden or busy window throttles frame timing.
- **Measured on the owner's PC** (integrated AMD Radeon, 1280×800): 0.76, 2.48 and 3.09 ms of a 16.7 ms frame.
- **Graceful fallbacks:**
  - it pauses when the window is hidden;
  - reduced motion turns the dissolve into a short fade;
  - the light theme draws grains as ink, because added light vanishes on white;
  - without WebGL it falls back to a static SVG mark.
- **`advance(seconds)`** steps the animation in simulated time, so screenshots and future visual tests can be repeated exactly.

## Next, once the owner picks a direction

1. Turn the tokens and icons into the app's real design layer (`src/styles.css` `@theme`, a shared icon component). One system, used by the desktop app, the phone and web app (`docs/app`), the extension and the site.
2. Rebuild the chosen layout in the desktop app behind a setting, surface by surface, keeping every feature and setting where people can still find it.
3. Bring Quick Touch, PC Island, voice and missions onto the same core and motion.
4. Do the website last, and make it the most spectacular. The Download button must never wait for an animation.

## Split with Freebuff (proposed, not yet agreed)

- **Claude:** the design system, the core renderer and the integration into the app.
- **Freebuff:** independent visual acceptance on real screens, responsive layouts, accessibility checks, motion and performance tuning, and original component ideas built on these tokens, not a second system.
