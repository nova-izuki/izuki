# NOVA Spatial — Freebuff lane: signature particle reconstruction

**Status:** creative prototype on `freebuff/nova-spatial`, based on `main`
after v1.0.234. Not merged, not shipped, not wired into a product surface.
The concept studio under `tools/nova-concepts/` holds the orb home and the
composer-less **Dot** presence study; both are experimental.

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
| `tools/nova-spatial/nova-core.js` | Reusable engine: three formations, GPU points, morph timeline, quality levels, reduced-motion still frames. No dependency, no own loop, no DOM until called. |
| `tools/nova-spatial/` | Prototype page, controller, loopback server, tests, README. |
| `tools/nova-concepts/` | The orb concept home and the composer-less Dot presence study. The three layout studies (Orbit, Folio, Atlas) now live on `freebuff/nova-layout-studies`. Experimental; not product tokens. |
| `docs/NOVA-SPATIAL-FREEBUFF.md` | This handoff. |
| `docs/COLLAB.md` | Claim row. |

The prototype is not a product surface. It is a working reference for the
effect, not a competing token set or component library. The concept pages are
a separate, equally experimental surface; they exercise navigation and
settings only to judge a direction, and are not a token source.

## Integration contract for Claude

```js
import { createNovaCore, recommendQuality } from "../tools/nova-spatial/nova-core.js";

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

## Concept home (experimental)

`tools/nova-concepts/` holds the orb home and the composer-less Dot study.
The three layout studies now live apart on `freebuff/nova-layout-studies`, so
this review branch stays small:

- **Orbit** — a borderless conversation field against a living particle stage;
  the modes float at the edge, and the core is the navigation.
- **Folio** — a floating frosted editorial spread over a dark aurora; chapter
  navigation, a chrome-rimmed aperture, a thread and a facts column, with a
  glass transport composer.
- **Atlas** — a spatial map of places over the core; choosing a place opens a
  workspace with a glass command capsule and context pane.

The index is now an orb home study from the owner's latest reference: one
glass orb, “Your AI Companion.”, a single voice bar, Automatic and five
one-tap starts. It is a concept for judging the front door, not a Stage
proposal; Stage remains Claude's solid, quieter panel.

The shared material is a study, not a token handoff: ice `#9EE8FF`, violet
`#A99BFF`, orchid `#F0A6FF`, one ember `#FF5A3C` signal and pearl highlights.
Chrome conic rims, frosted sheets, specular sweeps and glass capsules carry the
look; the layouts stay distinct.

Recommendation for the three layout studies (on `freebuff/nova-layout-studies`):
**Dot as the ambient front door; Folio for deep work, Orbit for the
home/arrival moment, Atlas for the website and map.** Claude owns the final
token/component system and decides whether any of it is adopted.

## Ambient presence and connectors (Dot)

Dot is the first study of the direction in the latest brief: no composer, a
presence that wakes, reads the app in front, proposes one action and asks
before a write. It is a local interactive study, not production.

What it demonstrates:

- A chrome dot over a photoreal dark-studio desktop, a sample Gmail window and
  a quiet taskbar. Click the dot, press `Space` or choose **Talk**; a listening
  halo with three tappable suggestions resolves into the presence panel. Sleep
  leaves the breathing dot and a readable “Tap me” pill over the desktop.
- The app in front is Gmail: “In Gmail · 1 new from Sarah”. The panel opens with
  one plain promise — **“I can reply to Sarah.”** — a read → drafted → waiting
  line and one large **Send reply**. **Change it** and **Not now** stay
  secondary. Sending always asks; the settings sheet locks sends, posts,
  deletes and purchases to “always ask”. Sent → Undo is in place.
- Three large shortcuts — **Plan my day**, **Find a file**, **Search the web** —
  open day, Drive and web scenes. The Everything grid adds This PC and More
  apps. A single apps-ready row replaces the old connector chips; it opens the
  Gmail, Google Calendar, Drive, Slack, Notion, web and This PC sheet with a
  simulated provider sign-in and per-app scopes.
- A web answer with three sources and an **Add to calendar** write that asks
  first; an activity ledger; and a “Type instead” fallback that is deliberately
  hidden until needed. The panel uses plain language, a visible AUTO signal and
  no technical connector noise in the main view.

### What is already real in IZUKI

| Capability | Where it lives | Reality |
| --- | --- | --- |
| Gmail and other apps | `src-tauri/src/composio.rs`, `src-tauri/src/accounts.rs`, `src-tauri/src/mail.rs`, `src/components/AppsCard.tsx`, `src/components/InboxCard.tsx`, `src/lib/ipc.ts` (`appsConnect`, `accountsHealth`, `inboxDigest`) | Real, through the user’s own free Composio key. Composio handles each provider’s OAuth, so there is no Google/Microsoft review and no hosting by IZUKI. The first use can open the provider’s sign-in (`composio::link` / `apps_connect`); every account is health-checked and masked in logs. |
| Consequential actions | `src-tauri/src/approvals.rs`, `src/components/ApprovalCard.tsx`, `src-tauri/src/actlog.rs` | Real. `GMAIL_SEND_EMAIL` and similar tools are held, the draft is shown, and only an explicit yes executes. Sends, posts, deletes, purchases and other sensitive writes are `always_ask`; this must not be weakened for “auto direct”. |
| Wake | `src/lib/wakeEngine.ts`, `src-tauri/src/commands.rs` (`list_wakewords`, `import_wakewords`), `src-tauri/src/hotkey.rs`, `src-tauri/src/airsafe.rs` | Real dedicated openWakeWord detector. Models are the user’s own and none is bundled; click, a talk key and the hold-to-talk path always work without one. “Hey Nova” is also stripped as a wake phrase by the command parsers. |
| Orb, Island and Quick Touch | `src/components/NovaOrb.tsx`, `src/components/Island.tsx`, `src/components/QuickTouch.tsx`, `src/components/Hud.tsx`, `src/components/EdgeGlow.tsx`, `docs/app/orb.js` | Real surfaces with listening/thinking/speaking states and an always-available overlay. Dot is a new composition of that presence, not a new renderer. |
| Web | `src-tauri/src/apps.rs` (`web_search_request`, `web_search`), `src-tauri/src/chat.rs` (`Tool::Search`), `src-tauri/src/browser.rs`, `src-tauri/src/ext.rs` | Real web search, page reading and in-app browser, with Gemini grounding and a web switch. Requires the model key; search can be turned off. |
| App routing | `src/lib/conversation.ts` (the apps regex), `src-tauri/src/chat.rs` (Composio prompt), `src-tauri/src/composio.rs` (Tool Router) | Real: app requests go straight to the connected-app lane, with no screen. The missing “auto” is setup friction, not routing. |

### What “auto direct” can and cannot mean

- **Possible now:** after the one-time Composio key, the first request for an app
  can open its sign-in in place, then future requests use the linked account.
  Reading, sorting, drafting, searching and preparing can run automatically;
  the presence can suggest the next action from the Inbox/briefing code.
- **Possible with the surface:** the dot can be the front door and the Apps tab
  can become a place you visit only to manage connections. The key can be
  pasted once (the existing `setup.ts` already recognises a Composio key) and
  the first app link can happen inside the presence.
- **Not possible without the provider:** no Gmail connection without the user’s
  Composio account/key and Google’s consent screen. IZUKI must never ask for or
  see the Google password, and there is no honest way to skip that consent.
- **Not allowed:** silent sends, posts, deletes, purchases or account changes.
  “Auto direct” is auto-prepare plus one visible yes, not an approval bypass.
- **Not universal:** Composio covers the apps with APIs; other desktop apps need
  the existing `automation.rs` / `uia.rs` path. Some apps will never be a clean
  connector.

### What Dot simulates

The OAuth handoff, the Gmail send and delivery, the web sources and the
connector states are local samples in `tools/nova-concepts/dot.js`; the page
says so in its top bar and sheets. No account, network, microphone or model is
touched. The production work is a surface and wiring job for Claude: reuse the
brain, voice, Composio, web and approval routes; do not build a second
connector stack.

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
- `node tools/encoding-check.cjs` — 769 source files clean.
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

- `node tools/html-check.cjs` on `index`, `orbit`, `folio`, `atlas` and `dot`
  — all parse; ES-module syntax for `concept.js` and `dot.js` is clean.
- Real browser at 1280×720 and 1024×768: no horizontal overflow on the three
  concepts; Folio has no document overflow at 720px height.
- 768×1024 portrait and 390×844 / 320×720 phones: no horizontal overflow on the
  three concepts; the Folio chapter strip fits at 320, and all three settings
  dialogs fit at 320.
- Atlas `Escape` returns to the map from the workspace body as well as from the
  command input.
- Dot, 1280×720: panel 780×471 at x=250, bottom 602; no document overflow;
  dot wakes through the listening overlay; all three wake suggestions resolve;
  Send → Sent → Undo; Change it → Save draft; day, files, web and Everything
  scenes; apps-ready row opens the connector sheet; Drive connect → “5 apps
  ready”; settings sheet; no console errors.
- Dot, 390×844: panel 390×613 at the bottom; no horizontal overflow; all three
  quick actions, apps row and footer reachable; dot hidden while awake and shown
  asleep with “Tap me to wake”; listening overlay 472px tall, fully visible.
- Dot, 320×720: panel 320×602, bottom 720; no horizontal overflow; the apps row
  and all scenes fit without a hidden control; sleep dot and hint pill stay
  inside the viewport; listening overlay 460px tall and fits. At 1280, the
  fallback “Type instead” opens, accepts text and closes.
- The desktop sleep check caught one real defect: the old hint was white text
  over the white mail window. It is now a dark, blurred pill with a readable
  label.
- `node tools/encoding-check.cjs` — 769 source files clean (the three new Dot
  files included).
- The material pass touched only `tools/nova-concepts/` and this handoff; no
  product files and no version bump.

Not verified: a physical phone GPU, the Tauri WebView, a real microphone or
wake model (permission was not exercised), a real Composio/Gmail OAuth flow or
message delivery, or a low-end device's automatic downgrade. The effect and the
layout studies have not been seen inside the installed app or on the website;
the glass direction has not been accepted yet.

## Recommendation

The formation and the ring are strong enough to keep exploring; the next
honest step is a low-end phone and the real Tauri WebView, not more effects.
If the direction is accepted, start with the startup reconstruction and the
home core, and leave chat, settings and Quick Touch still.

For the layout studies on `freebuff/nova-layout-studies`, the recommendation is
Dot as the ambient front door, Folio for daily work, Orbit for the home/arrival
moment and Atlas for the website/map. The glass material is shared; the layouts
are not.

## Next decision for Claude

Adopt, adapt or reject the effect, the orb home, Dot and the three layout
studies (on their own branch) on evidence. If
the ambient direction is adopted, the honest first slice is not a new backend:
make the existing orb/Island presence the front door, keep the composer as the
fallback, surface the existing Inbox/Composio/approval flows in place, and let
the first Gmail/app request open the provider sign-in. The key onboarding and
connection management can stay in Apps at first; moving them into the presence
is the second slice. Do not weaken `approvals.rs` for the demo. Claude owns
tokens, components and integration; chat and everyday controls stay still and
fast.
