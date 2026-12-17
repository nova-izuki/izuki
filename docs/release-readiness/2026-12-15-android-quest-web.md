# Release readiness check — Android, Meta Quest, izukinova.ai and in-app browser

- Generated: 2026-12-15T05:38:44.017Z
- Branch / commit: `freebuff/release-readiness` at `004a04327375`
- Synthetic data and local windows only. No public deploy, store submission, merge, device permission changes, real account or real device data were used.
- Live read-only checks ran (izukinova.ai + GitHub release metadata). Existing heavy suites ran (test:phone, browser-check.cjs).

> **Labels:** Android results below are the shared web layer in headless Chromium at phone viewports (**not an emulator and not a physical device**). Quest results below are the **browser preview in headless Chromium**, not an installed headset build and not controller/hand WebXR input. Meta status is the repo record + read-only GitHub metadata, **not a Meta dashboard query**. The in-app browser result is the page automation layer (`browser-page.js`) in headless Chromium, **not the packaged Tauri/WebView2 window**.

## Next blocker per platform

| Platform | Verified in this pass | Not verified here | Next blocker |
| --- | --- | --- | --- |
| **izukinova.ai** | Local + live mobile layout (320/360/390/768), demo/preview labels, mobile menu, download links and live asset URLs; existing site/quest/companion/browser bar checks. | Deploy of any further site change; real Safari/iOS browser rendering. | None for these checks. Normal website deploy is separate and was not performed; mobile checks ran in Chromium, not Safari. |
| **Android app** | Web-layer onboarding, free-key setup, screen-reading consent (off by default, opt-in/opt-out), pairing link validation + synthetic health check, PC-approved pairing consent, disconnect retry and revoked-pair recovery; existing phone suites in CI/--full. | **No emulator run and no physical device run** — none available (no Android SDK/AVD/emulator on this machine); none connected (`adb devices -l` shows no devices). Native APK install/update, Android permission dialogs, Accessibility/overlay/wake behavior and native WebView are untested here. | **Run `docs/PHONE-TEST-CHECKLIST.md` on a physical Android phone or an installed emulator**: install signed preview APK, check microphone/notification/overlay permission dialogs, screen-reading consent, wake/lock-screen limits, update and disconnect recovery in the native app. |
| **Meta Quest** | Browser preview: launcher + 3D scene open in headless Chromium; `/vr/` routes to `/app/?vr`; repo store record checked; existing quest-check (TWA manifest/assetlinks) and VR logic tests pass. | **Real headset installation, controller/hand input and microphone/camera behavior** — none connected (no headset in adb; not tested on headset). Meta dashboard submission state was not queried live. | **Install the Alpha build on a real Quest** (owner: add Quest account email under Alpha → Users/accept Meta invite, confirm build age group), try controller/hand input and mic/camera, then **submit for review** in the Meta dashboard. Repo record (2026-11-22): listing saved, build **1.0.13 (469013)** on private Alpha; no review submission recorded. |
| **In-app browser** | Safe synthetic workflow (open local Glass Orchard Library page, snapshot excludes fake password, search "glass orchard" submits once, result updates, no toolbar injected); address bar safety checks pass. | **Real packaged Tauri/WebView2 window**, real downloads/file pickers and real signed-in sites were not run. | **Verify the packaged desktop app's in-app browser** in a build (load a synthetic/local page, use address bar, check private fields and one submission) if release sign-off requires the packaged WebView2 window; no real sites or accounts needed. |

## Environment and labels

- Android emulator: **none available (no Android SDK/AVD/emulator on this machine)** (SDK: absent, AVD: absent, emulator binary: absent, Java: present).
- Android physical device: **none connected (`adb devices -l` shows no devices)** (adb: found; physical=0, emulator=0, Quest=0; no serials recorded).
- Meta Quest headset: **none connected (no headset in adb; not tested on headset)**.
- In-app browser: **page automation layer in headless Chromium; NOT the packaged Tauri/WebView2 window**.
- Headless browser: `Edg/159.0.4402.55`; Node `v26.12.1`.

## Automated checks

| Check | Result | Time | Evidence |
| --- | --- | --- | --- |
| existing: quest-check | PASS | 0.0 s | quest: 18 checks passed |
| existing: companion-check | PASS | 0.2 s | Rendered QR decoding, strict pairing links, read-only health checks, fluid stability and real WAV envelopes pass. |
| existing: browser-bar-check | PASS | 0.1 s | ok 15 cases: addresses open, everything else is searched. |
| existing: site-check-local | PASS | 0.1 s | Site check: every page indexable, canonical, with icons; no broken local links. |
| existing: site-check-live | PASS | 3.5 s | Site check: every page indexable, canonical, with icons; no broken local links. |
| existing: phone-tests | PASS | 56.8 s | ok |
| existing: browser-check-existing | PASS | 30.2 s | Website: updated feature cards, download links and mobile/desktop widths pass. |
| web: izukinova.ai local mobile layout, demo labels, download links | PASS | 10.2 s | see details below |
| android web layer: onboarding, settings, screen-reading consent and pairing link | PASS | 3.1 s | see details below |
| android web layer: pairing consent, disconnect recovery and revoked-pair recovery (remote.js, synthetic PC) | PASS | 3.0 s | see details below |
| in-app browser: safe synthetic browser-page.js search workflow | PASS | 1.0 s | see details below |
| quest: browser preview launcher and 3D scene open (headless Chromium, NOT headset) | PASS | 4.1 s | see details below |
| quest: repo store record and Meta submission status (docs only, no dashboard access) | PASS | 0.0 s | see details below |
| web live: izukinova.ai page, mobile layout, demo labels, download URLs and release assets | PASS | 6.1 s | see details below |

## izukinova.ai (web surface)

- Mobile layout: no horizontal overflow at 320x720 (scrollWidth 320px), 360x740 (scrollWidth 360px), 390x844 (scrollWidth 390px), 768x1024 (scrollWidth 768px), 1024x768 (scrollWidth 1024px); hero CTA stays in viewport; mobile menu opens (14 links), fits and closes.
- Demo labels: `#try` = Interactive preview / Voice preview / Canned answers. Nothing is sent.; `#demo` accessible label = "An animated example: Izuki opens YouTube, plays a song and skips the ad" with visible heading "See it work" and "Not a chat window" copy; `#wake-demo` group = "Phone wake preview", note = "A preview only…"; zero iframes embedded in previews.
- Download links: Windows `Izuki-Setup.exe` (every `a.dl`), Android preview APK, iPhone test IPA and latest release page all present with visible labels; local `app/` resolves 200; help page links installer + release page.
- Offline local mode: the homepage's own read-only GitHub release metadata fetch (https://api.github.com/repos/nova-izuki/izuki/releases/latest, https://api.github.com/repos/nova-izuki/izuki/releases?per_page=6) was blocked; the page still rendered with its fallback labels. Live mode allows this request.
- Live site: HTTP 200 (374118 bytes); live Chromium at 390×844 has no horizontal overflow, hero CTA fits, mobile menu button visible; labels and all three download links still present. Live /vr/ HTTP 200 (points at ../app/?vr); /app/ HTTP 200.
- Latest GitHub release: `v1.0.246` (2026-12-14T10:54:36Z), 9 assets. Referenced downloads checked with a 1 KiB range request: Izuki-Setup.exe → HTTP 206 (206 range), 76682710 bytes in release; Izuki-Companion-Android-preview.apk → HTTP 206 (206 range), 46815481 bytes in release; Izuki-Companion-iPhone-sideload.ipa → HTTP 206 (206 range), 43264319 bytes in release.
- Read-only CI metadata: latest `quest.yml` run on `main` at 2026-11-23T01:54:33Z = completed/success.
- Read-only CI metadata: latest `mobile.yml` run on `v1.0.246` at 2026-12-14T10:36:16Z = completed/success.

## Android (web layer in mobile Chromium — NOT emulator / NOT physical device)

- Onboarding: "What should we do?" heading; free-key link "Get my free key Free · about a minute · then paste it below ↗" → `https://aistudio.google.com/apikey`; key field is a password field (password); alternative free AI option present; no horizontal overflow at 390/360.
- Screen-reading consent: "Allow Izuki to read this phone's screen" — starts off (screen reading and screen pictures); copy: Off until you turn it on, and off again the moment you turn it back. / Off by default. / never looks on its own, and it asks before the first look. Toggle stores `izuki.screenOk=true` on opt-in and `false` on opt-out. Policy links: Privacy→../privacy/, Terms→../terms/, Security→../security/, Help→../help/ (local pages 200).
- Pairing link UI: invalid link rejected with "Paste the complete Call Izuki or phone-app pairing link, including its private code." and not stored; synthetic PC health check returns "PC connected · synthetic-pc · checked just now" via one read-only GET to `health` (fetch stubbed; no real PC contacted); valid link stored locally.
- Pairing consent (`docs/app/remote.js` + local synthetic PC): opening remote does not pair; tapping Pair sends a 4-digit-comparable code (4-digit code sent for PC operator to compare; phone never stores a pass without approval). PC denial shows "No one pressed Yes on the PC." and leaves no pass stored. PC approval saves the pass, closes the pair panel and polls synthetic status.
- Disconnect recovery: with the synthetic PC offline, tapping left shows "Can't reach your PC — is Izuki open with the phone link on?" and keeps the pairing; reconnecting clears the note and delivers exactly one click operation.
- Revoked pairing recovery: 401 pair error shows "This phone isn't allowed on your PC yet (or it was removed there)."; pairing again asks the PC operator again and succeeds.
- **Not run:** native Android install, system permission dialogs, foreground service/notification, Accessibility/overlay/wake word, native WebView update/disconnect, Play/internal-track signing. No emulator or physical device is available here.

## Meta Quest (browser preview vs headset vs Meta submission)

- **Browser preview (verified here, headless Chromium):**
  - `/docs/vr/ -> ../app/?vr (local)` launcher shows "IZUKI NOVA A 3D preview of the room. The real thing is on a headset. Open the 3D preview In the room, say “Hey Nova” any time. Here in a flat window the headset can't listen for it. Chat here instead" with button "Open the 3D preview"; guide step: Open the 3D preview; 3D scene created (`window.IzukiVr.scene` present) on a 300×150 canvas. No page JS exceptions; all requests stayed local.
- **Real headset installation / controller / hand input (NOT verified here):** no Quest connected; no install, WebXR session, controller, hand tracking, mic or camera check on a real headset. Repo docs state no one has tried a build on a real Quest yet.
- **Meta submission status (repo record + read-only metadata, NOT live dashboard):**
  - Source: `docs/QUEST-STORE.md` recorded 2026-11-22; listing filled in and saved (repo record); first store build 1.0.13 (build 469013), private Alpha channel (repo record).
  - No review submission recorded in the repo; live Meta dashboard was not accessed by this check.
  - Owner steps remaining: confirm the build age group; add the Quest account email under Alpha → Users / accept the Meta invite; try the build on a real Quest headset; submit for store review.
  - GitHub Actions `quest.yml` latest main run: 2026-11-23T01:54:33Z, completed/success. This is workflow metadata, not store review status.
  - Latest public release is `v1.0.246` (2026-12-14T10:54:36Z); the Alpha store build noted in docs is 1.0.13 (469013) and is separate from the public release tag.
- VR work already in flight was not edited or duplicated: #353 (VR quiz) is merged; #352 (VR preview fixes) remains open/conflicting. This pass reuses `quest-check.cjs`, `vr.test.cjs` (in `test:phone`) and `quest-store-art.cjs` browser flags.

## In-app browser (safe workflow with synthetic data)

- Fixture: /__release/library.html (local only, synthetic book catalogue, fake password value).
- Snapshot: lists the search field; fake password value excluded (true); no toolbar injected (true).
- Workflow: typed "glass orchard" into the search field with submit=true → synthetic Search ran once (true), result "Found 1 synthetic book for "glass orchard": The Glass Orchard.", URL stayed local (true).
- Layer label: real src-tauri/src/browser-page.js in headless Chromium; NOT the packaged Tauri WebView2 window.
- Existing address-bar checks (`tools/browser-bar-check.mjs`, 15 cases) and existing `tools/browser-check.cjs` browser fixtures confirm address routing, private fields, stale targets, one submission and no toolbar in the page when `--full` is run.

## Notes and limits

- `--full` runs `npm run -s test:phone` and `node tools/browser-check.cjs`; build first with `npm run build` if `dist/` is absent (CI builds before these suites).
- No public deploy, store submission, merge, version bump, or device permission change was made.
- All synthetic PC tokens/passes and fixture names in this report are local test values; no real PC, account, API key, or device serial is included.

## Screenshots

- [site-mobile-hero-390x844.jpg](shots/site-mobile-hero-390x844.jpg)
- [site-demo-labels-390x844.jpg](shots/site-demo-labels-390x844.jpg)
- [site-wake-preview-390x844.jpg](shots/site-wake-preview-390x844.jpg)
- [android-onboarding-390x844.jpg](shots/android-onboarding-390x844.jpg)
- [android-remote-pairing-390x844.jpg](shots/android-remote-pairing-390x844.jpg)
- [android-remote-paired-390x844.jpg](shots/android-remote-paired-390x844.jpg)
- [in-app-browser-synthetic.jpg](shots/in-app-browser-synthetic.jpg)
- [quest-browser-preview-launcher.jpg](shots/quest-browser-preview-launcher.jpg)
- [quest-browser-preview-3d.jpg](shots/quest-browser-preview-3d.jpg)
- [site-live-mobile-390x844.jpg](shots/site-live-mobile-390x844.jpg)

_Result: all automated checks passed. Synthetic data only._
