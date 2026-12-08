# NOVA Spatial — particle reconstruction prototype

A creative prototype of IZUKI's signature transition: one formation of light
comes apart and rebuilds itself as the next formation when the application's
real state changes.

This is **Freebuff's lane** in the NOVA Spatial direction, not a design system.
Claude owns the design architecture, tokens, components and core integration.
This prototype explores one effect and its performance contract, so the final
system can adopt it (or reject it) on evidence.

- Branch: `freebuff/nova-spatial`
- Base: `main` after v1.0.234 (`447b42d8`)
- Coordination: issue #229 and `docs/NOVA-SPATIAL-FREEBUFF.md`
- No product surface imports it yet. Nothing here ships automatically.

## Run it

```bash
node tools/nova-spatial/serve.mjs
# http://127.0.0.1:5183/tools/nova-spatial/
```

The server is loopback-only and dependency-free. The page has no build step.

Controls: the five state buttons (or keys `1`–`5`), quality buttons (or `Q`),
`Motion` and `Microphone` (or `M`). Pointer movement bends the formation.
The microphone button asks the browser for real capture and shows the measured
RMS level; without it the level is zero, never a simulated wave.

## Files

| File | What it is |
| --- | --- |
| `tools/nova-spatial/nova-core.js` | The reusable engine: shapes, GLSL, quality, reduced-motion still frames. No dependencies, no own frame loop, no DOM until called. |
| `tools/nova-spatial/index.html` | The prototype surface: typography, selective glass, controls, responsive layout, non-WebGL fallback. |
| `tools/nova-spatial/demo.js` | Wiring only: buttons, pointer, real microphone RMS, measured FPS, one honest quality adaptation. |
| `tools/nova-spatial/serve.mjs` | Loopback static server for review. |
| `tools/nova-spatial/nova-core.test.mjs` | Deterministic checks for the real module (shapes, curves, mapping, presets). |

## The engine contract

```js
import { createNovaCore } from "./nova-core.js";

const core = createNovaCore(canvas, {
  quality: "balanced",      // immersive | balanced | lightweight
  motion: true,             // false = settled still frames
  colors: { mint: "#78E8D5", violet: "#9D99F5", pink: "#F472B6", pearl: "#F1F5FF" },
});

core.resize(cssWidth, cssHeight, devicePixelRatio);
core.setState("thinking");                 // starts the take-apart/rebuild
core.setPointer(ndcX, ndcY);               // -1..1, optional
core.frame("thinking", measuredLevel, dt); // host owns the clock; dt in seconds
core.still("thinking", measuredLevel);     // reduced motion / screenshot
core.setQuality("lightweight");
core.dispose();
```

State mapping is deliberately small:

| State | Formation |
| --- | --- |
| idle, listening, speaking, complete | orb, with the NOVA ring |
| thinking | infinity loop, with the same ring |
| working | Möbius ribbon, with the same ring |

The ring is present in every formation, so the identity survives the morph.

## Performance contract

| Quality | Points | DPR cap | Pixel cap | Point size |
| --- | ---: | ---: | ---: | ---: |
| Immersive | 26,000 | 2.0 | 4.2 MP | 2.8 |
| Balanced | 14,000 | 1.6 | 3.0 MP | 2.5 |
| Lightweight | 6,000 | 1.25 | 1.8 MP | 2.2 |

- One `drawArrays(POINTS)` call per frame; one buffer per formation, one seed
  buffer, one kind buffer. No per-particle DOM, no texture atlas.
- The host owns the loop. Hidden tabs and off-screen stages stop it; the module
  has no timer of its own.
- The page measures real frame time and drops **once** to Lightweight if the
  device misses the budget, and says so. It does not silently oscillate.
- `prefers-reduced-motion: reduce` starts with motion off; state changes draw a
  single settled frame (`still`) and the page says `STILL`.
- A device without WebGL gets the static CSS orb and a plain explanation.

## Verify

```bash
node --test tools/nova-spatial/nova-core.test.mjs
node tools/html-check.cjs tools/nova-spatial/index.html
node tools/encoding-check.cjs
```

`node --check` does not accept browser ES modules directly; the test above
imports the real `nova-core.js` through a data URL, so its syntax and pure
behaviour are checked for real.

Measured on this PC (Windows, Chrome, software-independent WebGL):

- 7/7 engine tests; `html-check` and `encoding-check` clean; all four modules
  parse as ES modules.
- Desktop 1280×720: no page overflow, Balanced/14,000 points at 60 FPS; the
  thinking formation measured 112 FPS (uncapped `requestAnimationFrame`).
- 390×844 and 320×720: mobile breakpoint active, no horizontal overflow, core
  running, stage 335×422 and 265×360 respectively.
- All five state transitions; Complete returns to Idle after its burst
  window (the burst frame itself was not caught in a still); motion-off
  draws a settled frame and a state change while off still shows the new
  formation; Lightweight reports 6,000 points; no console errors.

Not measured: a physical phone GPU, the Tauri WebView, the microphone
permission path (not exercised here), or a genuinely slow device's automatic
downgrade.

## Not done, on purpose

- Not wired into the website, the desktop panel, Quick Touch or the 3D
  character. Those are design integration, Claude's lane.
- No design tokens, no buttons, no glass component library, no typography
  system: the page's styling is a prototype frame for judging the effect.
- No Three.js dependency. The effect is raw WebGL2/WebGL1 + GLSL, matching
  `docs/app/live-field.js`; Three.js can host the same points later without
  changing the visual contract.
- No physical low-end device, phone GPU or Tauri WebView measurement yet.
- No sound design, haptics or cinematic camera moves. Those belong to the
  wider NOVA Spatial engine once the direction is accepted.
