# Release readiness checks

Local and synthetic release-readiness evidence for four surfaces, built on the
existing checks instead of replacing them:

- **izukinova.ai** — mobile layout, menu, demo/preview labels, download links,
  live release assets (live mode only).
- **Android app (shared web layer)** — onboarding, screen-reading consent,
  pairing-link validation, pairing consent, disconnect recovery and revoked-pair
  recovery. Runs in headless Chromium at phone sizes; **not** an Android
  emulator and **not** a physical device.
- **Meta Quest** — browser preview (`?vr` launcher → 3D scene in headless
  Chromium) and the repo store record. **Not** a headset install, **not**
  controller/hand WebXR input, **not** a live Meta dashboard query.
- **In-app browser** — the real `src-tauri/src/browser-page.js` page layer on a
  local synthetic "Glass Orchard Library" page. **Not** the packaged
  Tauri/WebView2 window.

The latest checked-in evidence is:

- [Report](../../docs/release-readiness/2026-12-15-android-quest-web.md)
- [Baseline JSON](baselines/2026-12-15-android-quest-web.json)
- Screenshots in `docs/release-readiness/shots/`

## Run

```bash
# Fast, local, offline, synthetic (what CI verify.yml runs):
node tools/release-readiness/run.mjs

# Also reads izukinova.ai, the latest GitHub release + assets, and CI metadata
# (read-only; never deploys, submits or changes anything):
node tools/release-readiness/run.mjs --live

# Also runs the existing heavy suites (build first so dist/ exists):
npm run build
node tools/release-readiness/run.mjs --full --live

# Write sanitized evidence for the docs/ report:
node tools/release-readiness/run.mjs --full --live \
  --out tools/release-readiness/baselines/2026-12-15-android-quest-web.json \
  --md docs/release-readiness/2026-12-15-android-quest-web.md \
  --shots docs/release-readiness/shots
```

Options: `--live`, `--full`, `--out FILE`, `--md FILE`, `--shots DIR`,
`--help`. Without `--shots` no screenshots are written. The browser is taken
from `IZUKI_TEST_BROWSER`, else Edge/Chrome at its usual path.

`--full` adds `npm run -s test:phone` and `node tools/browser-check.cjs`
(`test:phone` ~1 min here; `browser-check.cjs` needs `dist/index.html`, which
`npm run build` creates and CI builds before running it). The default/fast run
always reuses the quick existing checks:

- `tools/quest-check.cjs` — Quest TWA manifest, asset links, fingerprints.
- `tools/companion-check.mjs` — QR/pairing links, health/abort/WAV.
- `tools/browser-bar-check.mjs` — in-app browser address routing (15 cases).
- `tools/site-check.cjs` — local sitemap, canonicals, local links (+ `--live`
  when live mode is on).

## What the targeted checks do

All targeted checks run against a local static server on `127.0.0.1` with a
synthetic pretend PC (`/pc/<synthetic-token>/`) and two synthetic fixture pages.
External HTTPS requests are blocked in local scenarios; the izukinova.ai
homepage's own read-only GitHub release metadata fetch is recorded as blocked.

1. **izukinova.ai (local, plus live with `--live`)**
   - 320×720, 360×740, 390×844, 768×1024 and 1024×768: no horizontal overflow,
     hero download CTA stays inside the viewport, menu button shows for the
     mobile/tablet breakpoint (≤900px) and hides on desktop.
   - Mobile menu opens with links, fits and closes.
   - Demo labels: `#try` shows **Interactive preview**, **Voice preview** and
     **Canned answers. Nothing is sent.**; `#demo` `#screen` has the accessible
     label **An animated example: …** with the visible "See it work" /
     "Not a chat window" copy; `#wake-demo` group is labeled **Phone wake
     preview**, its note says **A preview only**, and its copy states the
     lock-screen limits. Previews contain zero iframes.
   - Download links: every `a.dl` goes to `Izuki-Setup.exe` (header
     "Download" and hero/section "Download for Windows"), Android
     **Android preview** APK and iPhone **iPhone test** IPA links are present,
     plus latest release page and `app/`; local `/app/`, `/privacy/`,
     `/terms/`, `/security/`, `/help/` resolve 200; help page links installer
     and release page.
   - Live mode: fetches `https://izukinova.ai/`, checks same labels/links and
     renders it in headless Chromium at 390×844; checks `/vr/` →
     `../app/?vr` and `/app/`; reads the latest GitHub release, confirms all
     three referenced assets exist, and sends a 1 KiB Range request to each
     download URL (expects 200/206; checks the asset size). Also records
     read-only latest `quest.yml` / `mobile.yml` run metadata.

2. **Android web layer (mobile Chromium — clearly labeled not emulator/device)**
   - Fresh local app boot: "What should we do?", free-key link
     `https://aistudio.google.com/apikey`, free starter-note, password-type AI
     key field, alternative free-AI option, no horizontal overflow at 390/360.
   - Settings: opens **What Izuki can see** and **Link your PC** from their
     folded rows; verifies long consent explanations have **How it works**
     expanders; consent row **Allow Izuki to read this phone's screen** starts
     unchecked, screen pictures start unchecked, copy says "Off until you turn
     it on…" and "Off by default"; toggling stores `izuki.screenOk=true` then
     `false`. Policy links visible and resolve.
   - Pairing link UI: invalid input is rejected with the exact "Paste the
     complete Call Izuki or phone-app pairing link…" message and not stored;
     valid synthetic wrapper link with a stubbed `https://synthetic-pc.invalid/`
     fetch shows **PC connected · synthetic-pc · checked just now** after one
     GET `/health`; no real host is contacted.
   - `docs/app/remote.js` against the local synthetic PC: opening remote does
     not pair; tapping **Pair this phone** shows a 4-digit-comparable code;
     PC denial ("No one pressed Yes on the PC.") leaves the phone unpaired and
     stores no pass; PC approval saves the pass, closes the pair panel and polls
     synthetic status; offline tap shows "Can't reach your PC — is Izuki open
     with the phone link on?" and keeps the pairing; reconnecting clears the
     note and delivers exactly one click; a 401 "pair" response shows "This
     phone isn't allowed on your PC yet (or it was removed there)." and
     re-pairing asks the PC operator again and succeeds.

3. **Meta Quest (browser preview in Chromium — not headset)**
   - `/docs/vr/` returns 200 and points at `../app/?vr`.
   - `/docs/app/?vr` shows the launcher (aria-label `IZUKI NOVA in VR`, visible
     `IZUKI NOVA`, button `Open the 3D preview`); clicking it opens the guide
     step `Open the 3D preview`, then the scene renders (`window.IzukiVr.scene`
     present on a canvas), launcher closes, no page exceptions, all requests
     local. No WebXR session, controller, hand, mic or camera input is tested.
   - Repo check: `docs/QUEST-STORE.md` records the 2026-11-22 dashboard snapshot
     (listing filled; first store build 1.0.13 / 469013 on private Alpha; owner
     steps remaining: confirm age group, add Quest email / accept invite, try on
     a real Quest, submit for review; no submission recorded). Live Meta
     dashboard is not accessed.

4. **In-app browser page layer**
   - Local synthetic **Glass Orchard Library** page loaded with the real
     `src-tauri/src/browser-page.js`: snapshot lists the search field and the
     password label but never the fake password value; no toolbar is injected;
     `type(index, "glass orchard", true)` submits once and the page updates to
     `Found 1 synthetic book for "glass orchard": The Glass Orchard.`; stays
     local, no page exceptions.
   - Address routing is covered by `tools/browser-bar-check.mjs` and the larger
     existing `tools/browser-check.cjs` fixtures in `--full`.

## Labels and limits

- The environment probe reports only counts/flags (never serials, usernames or
  home paths). With no Android SDK/AVD/emulator and an empty `adb devices -l`,
  the report explicitly says **no emulator and no physical device**; with no
  Quest in adb, **no headset**. The next blocker for Android is a real
  emulator/physical phone run of `docs/PHONE-TEST-CHECKLIST.md`; for Quest it is
  installing the Alpha build on a real headset, trying controller/hand input,
  and the owner's Meta dashboard submission steps.
- `run.mjs` will not publish `--out`/`--md` output that matches user-path,
  temp-profile or process-id patterns; all tokens/passes are local synthetic
  values.
- No public deploy, store submission, merge, version bump, or device permission
  change is done by this tool.
