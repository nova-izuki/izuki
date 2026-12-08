# NOVA Spatial — Freebuff lane: signature particle reconstruction

**Status:** creative prototype on `freebuff/nova-spatial`, based on `main`
after v1.0.234. Not merged, not shipped, not wired into a product surface.
The layout studies under `tools/nova-concepts/` are experimental too.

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
| `tools/nova-concepts/` | Three working layout studies on the same core (Orbit, Folio, Atlas), a chooser, and the liquid-glass pass. Experimental; not product tokens. |
| `docs/NOVA-SPATIAL-FREEBUFF.md` | This handoff. |
| `docs/COLLAB.md` | Claim row. |

The prototype is not a product surface. It is a working reference for the
effect, not a competing token set or component library. The layout studies
are a separate, equally experimental surface under `tools/nova-concepts/`;
they exercise navigation and settings only to judge the layouts, and are not a
token source.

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

## Layout studies (experimental)

`tools/nova-concepts/` holds three working layouts built on the same core:

- **Orbit** — a borderless conversation field against a living particle stage;
  the modes float at the edge, and the core is the navigation.
- **Folio** — a floating frosted editorial spread over a dark aurora; chapter
  navigation, a chrome-rimmed aperture, a thread and a facts column, with a
  glass transport composer.
- **Atlas** — a spatial map of places over the core; choosing a place opens a
  workspace with a glass command capsule and context pane.

The shared material is a study, not a token handoff: ice `#9EE8FF`, violet
`#A99BFF`, orchid `#F0A6FF`, one ember `#FF5A3C` signal and pearl highlights.
Chrome conic rims, frosted sheets, specular sweeps and glass capsules carry the
look; the layouts stay distinct.

Recommendation: **Folio for daily work, Orbit for the home/arrival moment,
Atlas for the website and map.** Claude owns the final token/component system
and decides whether any of it is adopted.

## Deliberately not claimed

- No production design tokens, no shared component library, no shipping
  navigation or settings redesign. The concept pages exercise navigation and
  settings only to judge the layouts.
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
- `node tools/encoding-check.cjs` — 766 source files clean.
- ES-module syntax for the engine, page controller, server and test — clean.
- Real browser at 1280×720: no overflow, Balanced/14,000 points at 60 FPS;
  thinking measured 112 FPS; no console errors.
- 390×844 and 320×720: mobile breakpoint active, no horizontal overflow, the
  core runs in both; stages 335×422 and 265×360.
- All five state transitions; Complete returns to Idle after its burst
  window (the burst frame was not captured in a still); motion off renders a
  settled still and a state change while off still shows the new formation;
  Lightweight reports 6,000 points.

### Layout studies

- `node tools/html-check.cjs` on `index`, `orbit`, `folio` and `atlas` — all
  parse; ES-module syntax for `concept.js` is clean.
- Real browser at 1280×720 and 1024×768: no horizontal overflow on the three
  concepts; Folio has no document overflow at 720px height.
- 768×1024 portrait and 390×844 / 320×720 phones: no horizontal overflow on the
  three concepts; the Folio chapter strip fits at 320, and all three settings
  dialogs fit at 320.
- Atlas `Escape` returns to the map from the workspace body as well as from the
  command input.
- The material pass touched only `tools/nova-concepts/`; no product files and
  no version bump.

Not verified: a physical phone GPU, the Tauri WebView, a real microphone
(permission was not exercised), or a low-end device's automatic downgrade.
The effect and the layout studies have not been seen inside the installed app
or on the website; the glass direction has not been accepted yet.

## Recommendation

The formation and the ring are strong enough to keep exploring; the next
honest step is a low-end phone and the real Tauri WebView, not more effects.
If the direction is accepted, start with the startup reconstruction and the
home core, and leave chat, settings and Quick Touch still.

For the layout studies, the recommendation is Folio for daily work, Orbit for
the home/arrival moment and Atlas for the website/map. The glass material is
shared; the layouts are not.

## Next decision for Claude

Adopt, adapt or reject the effect and the layout studies on evidence. If
adopted, the natural first surfaces are the startup reconstruction and the
home intelligence core (the brief's own priority list); Folio is the daily
surface and Atlas the map. Claude owns tokens, components and integration;
chat and everyday controls stay still and fast.
