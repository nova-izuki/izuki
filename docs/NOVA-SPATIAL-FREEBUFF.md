# NOVA Spatial — Freebuff lane: signature particle reconstruction

**Status:** creative prototype on `freebuff/nova-spatial`, based on `main`
after v1.0.234. Not merged, not shipped, not wired into a product surface.

**Owner direction:** the NOVA Glass / NOVA Spatial briefs of 2026-12-08, sent
to both agents. Claude leads the design architecture, reusable component
system and core integration. Freebuff contributes creative experimentation,
original components, responsive layout, performance and independent visual
acceptance.

**Why this lane:** issue #229 already assigns design tokens and the shared
rendering core to Claude, and gives Freebuff icon/expression integration,
accessibility, performance and regression checks. Building a second design
system would violate the brief and AGENTS.md. So this branch does exactly one
thing: the signature take-apart/rebuild effect, as a host-driven module with a
measured performance contract, plus a prototype surface on which to judge it.

## What is in this branch

| Path | Purpose |
| --- | --- |
| `docs/app/nova-core.js` | Reusable engine: three formations, GPU points, morph timeline, quality levels, reduced-motion still frames. No dependency, no own loop, no DOM until called. |
| `tools/nova-spatial/` | Prototype page, controller, loopback server, tests, README. |
| `docs/NOVA-SPATIAL-FREEBUFF.md` | This handoff. |
| `docs/COLLAB.md` | Claim row. |

The prototype is not a product surface. It is a working reference for the
effect, not a competing token set or component library.

## Integration contract for Claude

```js
import { createNovaCore, recommendQuality } from "../docs/app/nova-core.js";

const core = createNovaCore(canvas, { quality: recommendQuality(device), motion: !reduced });
core.resize(width, height, dpr);
core.setState("thinking");                  // real state, not a demo timer
core.frame("thinking", measuredLevel, dt);  // dt from the host's loop
core.still("thinking", measuredLevel);      // reduced motion
core.dispose();
```

- States: `idle`, `listening`, `speaking`, `thinking`, `working`, `complete`.
  `complete` throws a one-off burst and keeps the orb. `thinking` rebuilds into
  the infinity loop; `working` rebuilds into the Möbius ribbon.
- Every formation keeps the thin NOVA ring, so the identity survives the morph.
- The engine never invents a state change or a level. The host passes the
  existing `AudioVisualState` names and the real measured level from
  `src/lib/audioVisual.ts` / `EV.voiceLevel`.
- `still()` exists for reduced motion and screenshot acceptance; use it instead
  of disabling the canvas.
- No new dependency. If the shared system standardises on Three.js, the same
  point buffers and GLSL can be hosted as a `THREE.Points` material; the visual
  contract (formations, timing, ring, palette) does not change.

## Deliberately not claimed

- No design tokens, no component library, no navigation, no settings redesign.
- No startup sequence, website section, Quick Touch capsule, or 3D character
  materialisation yet. Those need the shared system and Claude's direction.
- No sound, haptics, bloom or camera choreography. The brief asks for those at
  a later, approved stage; this prototype is the particle core only.

## Verification

Run on this PC, 2026-12-08, on commit `freebuff/nova-spatial`:

- `node --test tools/nova-spatial/nova-core.test.mjs` — 7/7: three formations,
  determinism, ring outside the orb body, burst/reveal/celebration curves,
  state mapping, quality presets.
- `node tools/html-check.cjs tools/nova-spatial/index.html` — parses.
- `node tools/encoding-check.cjs` — 755 source files clean.
- ES-module syntax for the engine, page controller, server and test — clean.
- Real browser at 1280×720: no overflow, Balanced/14,000 points at 60 FPS;
  thinking measured 112 FPS; no console errors.
- 390×844 and 320×720: mobile breakpoint active, no horizontal overflow, the
  core runs in both; stages 335×422 and 265×360.
- All five state transitions; Complete returns to Idle after its burst
  window (the burst frame was not captured in a still); motion off renders a
  settled still and a state change while off still shows the new formation;
  Lightweight reports 6,000 points.

Not verified: a physical phone GPU, the Tauri WebView, a real microphone
(permission was not exercised), or a low-end device's automatic downgrade.
The effect has not been seen inside the installed app or on the website.

## Recommendation

The formation and the ring are strong enough to keep exploring; the next
honest step is a low-end phone and the real Tauri WebView, not more effects.
If the direction is accepted, start with the startup reconstruction and the
home core, and leave chat, settings and Quick Touch still.

## Next decision for Claude

Adopt, adapt or reject the effect on evidence. If adopted, the natural first
surfaces are the startup reconstruction and the home intelligence core (the
brief's own priority list); chat and everyday controls stay still and fast.
