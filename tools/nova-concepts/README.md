# NOVA layout studies + Dot (experimental)

Three working layout concepts for IZUKI and Dot, a composer-less ambient
presence study. This folder is a design study, not product code, a token
source or a component library. Nothing here is merged or released.

## Run

From the repo root:

```bash
node tools/nova-spatial/serve.mjs
```

The server honors `NOVA_PORT` (not `PORT`); the default is `5183`. Open
`/tools/nova-concepts/` for the chooser. The chooser links each concept.

## The three layouts

- **Orbit** — a borderless split: conversation field, living particle stage and
  a floating typographic rail. The core is the navigation.
- **Folio** — a floating frosted editorial spread over a dark aurora: chapter
  navigation, a chrome-rimmed aperture, a thread and a facts column, plus a
  floating glass transport composer.
- **Atlas** — a spatial map of five places over the core; choosing one opens a
  workspace with a glass command capsule and context pane.

## Dot — the ambient direction

Dot is the composer-less study: a floating chrome presence over a sample Gmail
window. Click it or press Space to wake; it shows a listening halo and then
one proposed reply. Send / Edit / Not now, a connector sheet (Gmail, Calendar,
Drive, Slack, Notion, web, this PC), web sources with an add-to-calendar write,
an activity ledger, and a settings sheet where consequential writes are locked
to “always ask”. “Type instead” is the fallback, not a composer. Connectors and
OAuth are simulated; no account, model or network is touched.

## Shared material

- Ice `#9EE8FF`, violet `#A99BFF`, orchid `#F0A6FF`, ember `#FF5A3C` as the one
  warm signal, pearl `#F4F7FF` for chrome highlights.
- Chrome conic rims, frosted sheets, aurora fields, specular sweeps and glass
  capsules. Folio keeps its reading text on a stable light sheet; Orbit and
  Atlas keep text on dark glass.
- The mint/green palette is retired. The Glass switch in each settings dialog
  removes backdrop blur globally (`body.no-glass`).

## Interaction

- `1`–`5` switch modes; `/` focuses the composer; `A` returns Atlas to all
  places; `Escape` closes a dialog and returns Atlas from a place.
- Dot: click the dot or press Space to wake; `Escape` sleeps; the connector
  sheet and Gmail send are local demos; “Type instead” opens the fallback.
- Settings dialogs: Control ring (Orbit), Colophon (Folio), Control room
  (Atlas), Presence (Dot).
- Replies are local samples. No model, microphone or screen capture is wired.
  Dot’s OAuth handoff, Gmail send and web sources are simulated too.

## Checks

Run from the repo root:

```bash
for page in index orbit folio atlas dot; do node tools/html-check.cjs "tools/nova-concepts/$page.html"; done
node --check tools/nova-concepts/dot.js
node tools/encoding-check.cjs
node --test tools/nova-spatial/nova-core.test.mjs
```

Manual acceptance: 1280×720, 1024×768, 768×1024, 390×844 and 320×720; no
horizontal overflow; the settings dialogs fit at 320; Atlas Escape returns
from the workspace body; Dot’s panel, connector row and listening overlay fit
at 320, and the connector row wraps instead of hiding apps.

Not verified: a physical phone GPU, the Tauri WebView, a real microphone, a
wake model, real OAuth or Gmail delivery, or a low-end automatic quality
downgrade. The direction has not been integrated or released.
