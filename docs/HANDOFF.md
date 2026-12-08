# Hand-off: where Izuki's work stands

> **2026-12-07 (Claude): release 1.0.234 (PR #274).** 1.0.233 is published (#273). 1.0.234 combines #272 and Freebuff's Quick Touch (#269), plus fixes for all 68 CodeRabbit comments on 4fa65c52 (commit afe1be70; summary on #274). Highlights: account deletion is always asked; uploads and held clicks are rechecked right before they happen; a Send's yes fails on an unreadable frame; the step ledger keeps an unreadable file as `.bad`; a mission gives the screen back when the person returns; completed-step records never count as the person asking. **Still open:** Quick Touch physical acceptance needs a person at the machine (`docs/QUICK-TOUCH-ACCEPTANCE.md`). Freebuff's 37-point release check needs re-running for 1.0.233 and 1.0.234 (its `verify-release.mjs` wasn't found on this PC). Eye mouse stays unreleased (`EYE_MOUSE_RELEASED=false`). Explained-not-changed findings (on their threads): the ledger save result, download attribution, same-named controls' ledger key, and the eye-pick fan on extreme aspect ratios. The Quick Touch hold-timer race and the typed-request selection were fixed in 028ecfed.

> **2026-11-30 (Claude): release 1.0.229.** #214 (phone Settings at a glance: icons, live status, four groups; PC one search box; What's New closes on Esc) and #216 (phone voice, measured on the owner's A15: the turn ear was open 2 s, deaf 2.2 s, open 2 s, so `VoiceText.listenAgain` now allows 3 quiet retries 250 ms apart; with voice match on, this phone refuses Izuki's audio so the wake phrase is never kept, and the refusal says so via `wakeStatus.audioShared`; MY_PACKAGE_REPLACED shows the reopen notice; morning brief `wantsBrief`/`briefText` with brief.test.cjs; five app colours `IzukiAccent`). **Freebuff: #216 edits IzukiVoice, VoiceText, IzukiWakeService and IzukiWakeBootReceiver in your wake lane (you had no commits for 2 days); merge `origin/main` before continuing.** Still open: voice match after "Hey Nova" cannot work on a phone that refuses injected audio. It needs the wake phrase recorded another way (your WakeWord engine could keep it). Owner still has to say "Hey Nova" for real to confirm the new ear.

> **2026-11-29 (Claude): release 1.0.228 merges `milestone-196` into main.** Freebuff's 48 commits (Android wake, mic chiming, control-off after an update, the one-command bump) are in main via PR #213, with #211 (lean skill) and #212 (File Organizer, Think with my PC, mixed-clip join, remote and VR fixes). Conflicts kept main's newer rules: updaters are never closed (#208), no "Always allow" button (#209). **Freebuff: merge `origin/main` into `milestone-196` before your next commit** (or start a fresh branch from main); the unwired `WakeWord` engine is still yours. Phone cache is `izuki-phone-v142`.

> **Newest first:** [HANDOFF-2026-11-25-claude-next.md](HANDOFF-2026-11-25-claude-next.md), including Codex's continuation updates: Graphify setup completed, [simple new-PC steps](PC-MOVE-GUIDE.md), **1.0.225 released and verified**, Think with my PC next, and Move to my new PC optional. Update this handoff after each change or discussion (owner, 2026-11-25). Before that: [HANDOFF-2026-11-23-claude-vr.md](HANDOFF-2026-11-23-claude-vr.md) covers Izuki VR, the Meta store submission and release 1.0.222.

Written for the next Claude Code session (e.g. in VS Code on the owner's
Windows PC) so it can carry on without losing track. Read this whole file,
then `docs/HOW-IZUKI-WORKS.md`, before changing anything.

## The owner and the goal

Current work: see [WORKLIST.md](WORKLIST.md) for the complete request and pending checks, and [RELEASE-1.0.14.md](RELEASE-1.0.14.md) for the new behavior. These supersede old notes below about cached app answers, direct Composio CORS, and automatic update installation. App-wide snapshots are not used for answering new questions. Phone Composio uses its own account identity. Updates now notify and offer a download. Do not claim native Android APKs, incoming calls, live OAuth checks, or flawless screen control are finished.

- Owner: Solomon (GitHub `nova-izuki`), building Izuki as a company. Not a
  developer by trade — explain things plainly and keep going without asking
  for permission on small things; ask only for real decisions.
- Goal: the best free AI companion — a natural voice conversation that's
  smarter than the usual assistants, able to do things on the PC, in the user's
  apps, and from the phone. **Everything must stay free for users**: Izuki
  runs on each user's PC with *their own* free keys (Gemini, Groq, Composio,
  a Telegram bot). Never add anything that needs a paid service or a server
  the owner pays for. (Owner said: "if it's paid then no need".)
- Style the owner wants: fast, light on AI calls, smooth, no bugs, no lag,
  asks when unsure (with real choices), never stalls halfway, interruptible.

## What's done (branch `claude/amazing-thompson-t3n7oh`, PR #1 → `main`)

1. **Stopping** — stop pressed while the model thinks is no longer wiped
   (`brain.rs`: only tasks clear the abort flag, once, at start); Esc works
   for drawings/replays/typed tasks (`hotkey.rs` `working()` guard) and
   ignores Izuki's own injected Esc; watchers ignore stale stops.
2. **Hearing** — `duck.rs` lowers other apps' volume while listening (safe
   restore); `stt.rs` "sharper hearing" races Groq Whisper / Gemini against
   the on-device model (`src/lib/speechInput.ts`), at most 0.7 s extra.
3. **Acting** — hover-only controls listed and hovered first (`uia.rs`,
   `automation.rs`); field values + focus given to the model; prompt reads
   garbled speech for intent; asks with real choices; asks instead of
   quitting when stuck; drawings use the look→act→check loop (`submit_task`).
   Ctrl+D ask box has one-tap actions (`QuickAsk.tsx`).
4. **Panel** — layout fixes (wrapping rows, icons, select text, 5-tab bar).
5. **Chat tab** (`ChatTab.tsx`) — written companion chat; `[SCREEN]` offers
   "Do it on my PC"; `[APPS]` goes to the apps lane.
6. **Reminders** (`reminders.rs`) — `[REMIND YYYY-MM-DD HH:MM | text]` tags
   from any lane; spoken + texted when due.
7. **Phone via Telegram** (`telegram.rs`) — long polling from the PC, pairing
   code, voice notes, `/screen` `/stop` `/reminders` `/call`.
8. **Apps via Composio** (`composio.rs`) — user's own free key; Tool Router
   search/run/connect/reply JSON loop; never sends/posts/deletes without yes.
9. **Shared companion** (`companion.rs`) — one conversation for Telegram and
   calls; handles `[SCREEN]`, `[APPS]`, reminders.
10. **Call Izuki** (`call.rs` + `call.html`) — local page server
    (`tiny_http`) + free Cloudflare quick tunnel (`cloudflared.exe`
    downloaded once to `%APPDATA%\Izuki\bin`); the phone's own speech
    recognition and voice; link has a secret token; link texted to the
    paired phone. Toggle in Settings → Izuki on your phone.
    Settings also shows a **QR code** for the link (`QrCode.tsx`, drawn
    locally with the bundled `qrcode-generator` — no online service), so the
    phone can just scan it. Useful when Telegram isn't available (the
    owner's Telegram account is currently spam-limited).

11. **Discord** (`discord.rs`, `DiscordCard.tsx`) — same as Telegram for
    people Telegram doesn't work for (the owner's Telegram account is
    spam-limited and can't even use @BotFather). A websocket to Discord's
    gateway from the PC (`tokio-tungstenite`), DMs only, the same pairing
    code, voice messages, `/screen` `/stop` `/call` `/reminders`. Quick
    commands, screenshots and "message my phone" are shared in
    `companion.rs` (`quick`, `screenshot`, `notify_everywhere`).

12. **Izuki for phones** (`docs/app/`) — a free home-screen web app (no app
    store, no PC needed): each user pastes their own free Gemini key (kept on
    the phone), chats or talks hands-free (Safari/Chrome speech recognition,
    or a recording Gemini hears), memory, reminders added to the phone's own
    calendar (.ics with an alert), "Hey Siri, Izuki" via a 2-step Shortcut
    that opens `?q=…`, and an optional link to the PC's Call Izuki address
    (`call.rs` now answers CORS) for PC tasks and apps. Published by
    with the website: GitHub Pages serves `docs/` from `main`, so it lives at
    https://nova-izuki.github.io/izuki/app/ once merged (the website stays at
    the root). No separate workflow.
    iMessage is not possible for free without a Mac (Apple only allows it
    through a Mac or paid providers).

13. **YouTube skill** (`youtube.rs`) — "play X on YouTube" (voice
    instant path in `instant.ts`, and a `play_youtube` action the agent can
    use) opens the search and clicks the best-matching result via UI
    Automation, no AI. An ad watcher presses YouTube's Skip button whenever
    it appears, for 4 minutes after anything is played/clicked on YouTube.
    Stale "waiting for it to load…" lines are no longer spoken.
14. **Call Izuki voice** — the PC now speaks each reply (`tts::speak_to_wav`:
    Orpheus/OpenAI if set, else Windows' own voice) and sends it as audio;
    the page plays it via `<audio>`, which the iPhone silent switch can't
    mute. Page redesigned with the PC's liquid orb; installable (icon +
    manifest). The phone app uses Gemini's TTS voice the same way, falling
    back to the phone's own voice.

15. **Teaching pen** (`PenLayer.tsx`, `draw` action) — while explaining,
    the model can draw circles, boxes, underlines, arrows and short notes
    on screen (hand-drawn, drawn on in order, kept until the talk moves on;
    cleared on a new task, a stop, or when the orb closes). "Where's the…"
    can circle/arrow it too. It pauses videos before explaining.
16. **Scroll straight to it** — the controls list now includes links and
    buttons further down the page (`below`); targeting one has the app
    scroll it into view (UIA ScrollItemPattern, or focus) before clicking.

17. **Voices & characters** (`voices.rs`, `VoicePicker.tsx`, `personas.ts`)
    — new default voice engine `"edge"`: Microsoft's free neural voices
    (the Edge Read Aloud service over a websocket, no key; `Sec-MS-GEC`
    token, retries once on a clock-skew 403). ~33 characters, each a voice
    + accent + pace + personality that goes into every prompt
    (`voices::prompt_block` in chat.rs / composio.rs / brain.rs). "Make it
    yours": name, any voice, speed, pitch, own personality text. Fallbacks:
    natural → Kokoro (English only) → Windows voice in the character's
    language. Kokoro now pauses after sentences (`ttsWorker.ts pauseAfter`);
    the fast lane prefetches the next sentence's audio (`prefetchCloud`).
    Human/ChatGPT follow the character's voice; errors are explained (Groq's
    Orpheus terms error → a link to accept them). "Test voice" button.
    Existing users are moved to `"edge"` once (`voices_v2`).
18. **Grok (xAI)** is a brain (`ProviderId::Xai`, api.x.ai/v1). Test
    connection now checks the model exists and lists the ones that do.
    Each brain has a clear "Use this brain" button.
19. **Website Download** goes straight to the installer (GitHub API → the
    newest `*_x64-setup.exe`), with a "what next" popup. Releases now also
    attach `Izuki-Setup.exe` (fixed name).

20. **v1.0.2 polish** — @izukiapp socials in the app (Settings → Follow
    Izuki), website footer + structured data, README; a link-in-bio page
    (docs/links/); the ad film on the website (docs/media/izuki-ad.mp4) and a
    "hear the voices" section (docs/media/voices/); the setup guide opens by
    itself when there's no brain; ChatGPT voice speaks each character's
    accent strongly (Nigerian, Pidgin…); unfiltered characters switch on
    without a popup; competitor names removed from comments and notes.

## What has NOT been verified (do this first on Windows)

The cloud session could only type-check (`cargo check --target
x86_64-pc-windows-gnu --tests`), run `tsc`, `vite build`, and screenshot the
panel in a browser. Nothing has been run on Windows. Test, in order:

1. `npm install` then `npm run app:dev` — app starts, no console errors.
2. `cargo test` in `src-tauri` (Windows only — Linux can't build the crate).
3. Music playing while you talk: music dips, comes back after.
4. Esc in the middle of a drawing task stops it.
5. "Close this tab" by voice in Chrome (hover-only ✕).
6. Chat tab: a normal chat; "remind me in 2 minutes to stretch" → fires.
7. Telegram: make a bot, pair with the code, text it, send a voice note,
   `/screen`, "open Notepad on my PC".
8. Composio: paste a key, Test, "what's in my inbox?" → sign-in link opens.
9. Call Izuki: toggle on, wait for the link, scan the QR, talk.
10. Discord: make a bot, paste the token, add it to a server, DM it the
    code, text it, send a voice message, `/screen`.
11. Phone app: open https://nova-izuki.github.io/izuki/app/ in Safari, add a
    Gemini key, chat, talk (voice plays with silent mode on?), set a
    reminder → "Add to calendar", link the PC.
12. "Play Bundle by Bundle by Burna Boy on YouTube" by voice: the video
    starts within a few seconds, and ads get skipped when Skip shows.
13. Call Izuki from the iPhone with the silent switch ON: the reply is heard.
14. On a page with a maths problem: "explain this to me" → it draws and
    explains step by step. "Where's the settings button?" → circles it.
15. On a long page: "open the Blackboard link" when it's far down → it
    scrolls straight there and clicks.
16. Start a watcher and a task, press Ctrl+Shift+Q (also with Task Manager
    focused): everything stops and the watcher shows as off.
17. Leave the panel open through a sleep/lock; it should still show
    everything (or come back the moment you move the mouse over it).

18. With only Ollama set up (e.g. `ollama pull llama3.2` and
    `ollama pull moondream`): Settings → Test, chat in the Chat tab, and a
    screen task — all three answer. Then the same with Gemini, OpenRouter
    and NVIDIA keys.
19. Chat tab → "Help me plan my week" answers (with and without a Composio key).
20. Leave the panel open for an hour (and through a lock/sleep): it never
    shows only the frosted glass.
21. Apps tab: paste a Composio key, connect Gmail + Calendar (ticks show),
    "Send a test" → a Windows notification and a phone message. Get an
    email → a heads-up within ~3 min. A calendar event 10 min out → heads-up.
22. Paste a Blackboard/Canvas calendar link → the log shows no feed error;
    something due tomorrow → a school reminder.
23. Call Izuki on, POST `{"text":"hi from n8n"}` to the notify address →
    heads-up arrives.

24. Chat tab: "what's the latest Burna Boy news?" (searches), "summarise
    https://…" (reads), sign in to Blackboard in the Izuki browser then
    "what's due on Blackboard?" (browses, hidden). "Find my resume" (FIND),
    "save these notes to my Desktop" → Allow card → file saved.
25. Phone app: "what's the weather in Lagos today?" → a real, current answer.

26. Voice: `cargo test live_voice -- --ignored` (real natural-voice
    requests — the cloud sandbox can't reach the service). Then Talk →
    Voice → Natural → Test voice; tap ▶ on Ezinne, Chidi, Lucía, Rex; pick
    Rex and chat (it roasts and swears), pick Lucía and talk (answers in
    Spanish, in a Spanish voice). Unplug the internet → it falls back to the
    offline voice without a stall. A long answer flows with pauses at
    commas and full stops, no gaps between sentences.
27. Human (Groq key) and ChatGPT (OpenAI key) → Test voice plays, or says
    exactly why not (Orpheus terms → the link works).
28. Settings → Grok (xAI): paste a key, Test connection (model check), Use
    this brain, chat.
29. Website: Download on a Windows PC → the installer downloads at once,
    popup shows; on a phone → phone-app popup.

30. Call Izuki on an iPhone AND an Android phone: tap once, then talk,
    wait for the answer, talk again — at least 4 turns with no taps. (The
    page keeps the mic open from the first tap and sends each clip to the
    PC to transcribe — `GET caps`, `POST hear`. Without a Groq/Gemini key
    it uses the phone's recognizer, and on an iPhone asks for a tap on the
    orb each turn instead of showing a fake "Listening".) Tapping the orb
    while talking sends it at once; typing still works mid-call.

31. Smarter agent: "play some cool videos on YouTube" → it picks and plays
    one (no "which one?"); "find another one" → a different video, no
    endless scrolling. On slow internet, "open YouTube" → it says it's
    loading and waits (log: "[agent] … still loading/loaded"), never "can't
    find it". Click something that doesn't respond → it says "that didn't
    open", tries another way (log shows the retry). Chat: "recommend a film"
    → one pick with a reason.

32. Easy setup: with no brain key, the Chat tab shows "Give Izuki a brain
    first" → the guide → "Get my free brain" opens Google → copy the key →
    come back → it's filled in and tested by itself (KeyCatcher). Copy any
    other key (Groq, Composio, OpenRouter, xai-…) and switch to Izuki → it
    offers to use it. Apps tab: tap Gmail with no key → Composio opens →
    copy the key → come back → Gmail's sign-in opens by itself. n8n:
    address + API key → Import → workflows listed; "run my <workflow>"
    in chat runs it (no Composio needed). "What's the weather in Lagos?"
    → a real forecast. Switch tabs mid-reply → the reply is there when you
    come back. Phone app: "Paste my key" saves and tests; PC → Call Izuki
    → "Link the phone app" QR → the phone app opens already linked.

33. Sharper eyes: on a quiz/web form, "click the first option" → it clicks
    that exact option (log: "[brain] screen controls: N, page text: M
    chars"). The brain now sees yellow number tags on every control in its
    screenshot (tags.rs — never shown on the user's screen) and the page's
    own text. `IZK_SHOT=x.jpg IZK_OUT=y.png cargo test tags_look -- --ignored`
    renders the tags on a picture to eyeball them.
34. "Help me do this assignment and teach me as you go" on a quiz page →
    one question at a time: it explains out loud (and the explanation is
    heard before the click), circles the key part, answers, moves on, and
    asks before submitting.
35. Speed: with a YouTube video playing, a multi-step task no longer
    stalls ~6 s per step (log "[agent] screen still moving after ~2500 ms").
36. Call Izuki: tap the orb while it's thinking → "Okay — stopped" (the PC
    task stops too); hold the orb while it talks → it goes quiet and
    records until you let go; "Talk over Izuki: on" (quiet rooms) → just
    talking cuts it off, and your words are kept.
37. Labs and small print (uCertify, a quiz, a terminal): "do this lab step
    by step" → the log shows `zooming in on …` before it picks answers or
    reads command output; the status says "Taking a closer look…". It reads
    the instructions panel to the end first and types commands exactly.
38. Scroll areas: "scroll the side bar down" / "scroll that table right" →
    only that panel moves (sideways works too). Ask it to read something
    lower in a lab's instructions panel → it scrolls that panel, not the page.
39. Enter to confirm: paste a key and press Enter (Settings brain key, Apps
    Composio key, n8n key, voice Groq/OpenAI key) → it's tested at once and
    says it works (a brain key becomes the active brain if none was set).
40. Voice → Gemini: paste the Gemini key, Enter → it speaks and shows ✓.
    A Nigerian character sounds Nigerian. When the free daily allowance
    runs out, replies carry on in the Natural voice (a one-time caption).
41. Chat tab never gets stuck on "Something went wrong": a bad saved
    message is dropped; if the tab still crashes twice it starts a fresh
    chat by itself, and the card shows the error text (screenshot it).
42. Gemini for new users: a brand-new Gemini key → Settings → Test →
    "ok"; chat and a screen task answer (uses gemini-flash-latest — the
    old gemini-2.5-* names are moved over by settings heal). Verified on
    Windows with a real key: chat 4.1 s, screen 4.5 s.
43. New free brains: Settings → Groq (paste a gsk_ key — the same key
    fills the Human voice and sharper hearing) → Test → Use this brain →
    chat and a screen task. Verified with a real key: chat 0.6 s, screen
    1.9 s (qwen/qwen3.8-27b sees images). Mistral: paste a key from
    console.mistral.ai (free Experiment plan) → Test → chat.
    `cargo test live_brains -- --ignored` runs Gemini + Groq for real.
44. Phone app → Settings → "Other free brains": pick Groq / OpenRouter /
    Mistral, paste its key, Save and test → it answers. With no Gemini key
    and a Groq key, a voice note is heard by Groq's Whisper. Verified the
    exact requests from Node: Groq and OpenRouter (openrouter/free) answer
    in ~0.3 s; Groq Whisper heard the test clip.
45. Free voices: Talk → Voice → Azure: make a free Speech resource (F0) in
    the Azure portal, paste Key 1, pick its region, Save & test → the
    character's own Natural voice speaks (Ezinne sounds Nigerian). Voice →
    ElevenLabs: paste a free key, Save & test → Jessica (or Brian for male
    characters) speaks; "Which voice" lists 8 ready-made voices. Neither
    could be tried without keys — azure_ssml has a unit test.
46. Drawing for real: "draw a smiley in Paint" / "draw a house on the
    whiteboard" → the hand holds the button down and draws (new `stroke`
    action with a `path`). Verified: `IZK_OUT=x.jpg cargo test
    draws_in_paint -- --ignored` drew a clean smiley in Paint on Windows.
    "Highlight this paragraph and copy it into Word" → selects (double-click
    / drag / shift+click), ctrl+c, clicks in Word, ctrl+v.
48. Phone app v2 (docs/app): home has the liquid orb, a time-of-day
    greeting with the user's name, character chips and six action cards;
    the phone icon (or the orb / "Talk live") opens the full-screen live
    call — listening/thinking/speaking orb, your words and Izuki's live,
    tap the orb to interrupt, ✕ to end. The speaker icon reads chat replies
    aloud. Settings → "Who's your Izuki?" and "Install Izuki on this phone"
    (Android: the install prompt; iPhone: the steps). Checked in a headless
    browser at phone size; needs a real iPhone + Android test.
49. Phone app attachments: the paperclip adds photos, screenshots, PDFs,
    documents, voice and short videos (15 MB in all) — previews above the
    box, ✕ to remove, send with or without words. Gemini reads them all;
    Groq / OpenRouter / Mistral read pictures and text files, and anything
    else goes to Gemini if there's a key. Checked live: a picture read
    correctly by Gemini and by openrouter/free.
50. Discord/Telegram/calls do PC tasks: over Discord, "play some music"
    or "open chrome" now runs on the PC (needs_screen detects it — the free
    chat model wasn't emitting [SCREEN]). Unit-tested.
51. Call mute: the call page and the phone app's live call have a mute
    button — Izuki still hears you and replies in text, just no voice.
52. Android control (NEW, off by default, needs the owner's phone to test):
    Settings → Control my Android → turn on → on the phone enable Wireless
    debugging (Developer options) and enter its IP:port → Connect & test
    (downloads Google platform-tools ~15 MB, phone shows an Allow prompt).
    Then "open YouTube and play lofi on my phone" / "text mum on my phone"
    from chat, voice, Discord, Telegram or a call. Unit tests cover the
    element/bounds parsing and shell escaping; the live device path is
    UNVERIFIED (no phone/adb in the build sandbox). Next: a native Android
    app so no PC is needed (Composio can be called directly from a native
    app; browsers are CORS-blocked).
47. Gemini's newest speech model returns a finished WAV (older ones raw
    PCM): the Gemini voice on the PC and phone now plays it as-is — check it
    has no click at the start and isn't sped up.

Running the Rust tests from Linux: `cargo test --target x86_64-pc-windows-gnu
--lib --no-run`, copy `target/x86_64-pc-windows-gnu/debug/WebView2Loader.dll`
next to the test exe in `deps/`, and run it with `wine64` (75 pass).

Fix whatever breaks; keep each fix small.

## Ideas queued (only free ones)

- iMessage only via a user's own always-on Mac (BlueBubbles) — optional.
- WhatsApp: Meta charges per reply after 1,000 free/month per number from
  1 Oct 2026, and setup is heavy — skip unless the owner asks.
- Bank access: skip (Plaid etc. are paid).
- Nice next steps: a morning brief (calendar + email + weather + reminders)
  sent to Telegram; release v1.1.0 (bump
  `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, then
  push a `v1.1.0` tag — `.github/workflows/release.yml` builds the installer
  and existing installs auto-update). Only release after the checks above.

## House rules for this codebase

- Comments explain *why*, in plain words, matching the existing tone.
- Every AI call is precious: prefer local/instant paths, the fast chat lane,
  and tags (`[SCREEN]`, `[APPS]`, `[REMIND …]`) over extra model calls.
- User-facing text: short, warm, plain; errors say how to fix it.
- Never commit secrets. Settings live in `%APPDATA%\Izuki\settings.json`.
- **The phone app cannot call Composio directly.** `backend.composio.dev` sends
  no `Access-Control-Allow-Origin` (checked on both the request and the
  preflight), so a browser blocks it — and a bearer key in a public page would
  be unsafe anyway. Account/app requests from the phone are therefore handed to
  the linked PC, which already has the apps lane, and sign-in links come back as
  "Connect …" chips. Don't re-attempt a direct port without re-checking CORS.
- Don't gamble on a model emitting a tag: the PC already routes PC-jobs by
  keyword (`companion.rs` `needs_screen`), and the phone does the same for
  accounts (`wantsAccount` in `docs/app/index.html`). Add keywords rather than
  trusting the prompt. Keep "clear chat" on both — the phone must re-enter
  `if (talking) listen()` on any early return, or a call goes deaf.
- **Never state anything from the user's apps without a tool that really ran.**
  A model will invent an inbox and then insist it "checked it directly" — this
  happened for real. A `search` only finds *tools*; it does not open the app,
  so it must not license a claim. `composio.rs` sets `executed` only when a
  `run`/n8n really ran, sends a talk-back answer back up to twice, and on
  refusal returns an honest "I couldn't open it" plus a sign-in link.
- The apps snapshot answers a repeat read with **no AI call at all**, from the
  previous finished answer. Read-only questions only — see `is_read_question`,
  which must keep rejecting anything that sends, deletes, posts or changes
  ("delete the last email" is not a question). Keep the stored text as the
  natural answer, never raw tool JSON.
- **Route to the apps lane by keyword, not by the `[APPS]` tag.** The main chat
  waited for the model to emit `[APPS]`, so "which gmail are you connected to"
  was answered by the chat model, which invented an account and then insisted
  it had full access. `ChatTab.tsx` now has `wantsApps()` (with a `WRITE_ONLY`
  carve-out so "help me write an email" stays a chat job); the phone has the
  same rule in `docs/app/apps.js`. Add words there too when a new app appears.
- Composio **does** send `Access-Control-Allow-Origin` on authenticated calls
  (it omits it on the 401 path — do not conclude it is CORS-blocked from an
  unauthenticated test). That is why the phone can reach the user's apps
  directly, with the PC off, with no proxy.
- Composio keys start `ak_` and must stay out of error reports: they are in the
  scrub list in both `bugs.rs` and `docs/shared/bugs.js`.

## Two machines: working from either laptop

The owner has two Windows PCs and either one can be the machine that is on.
The repo is the handoff: what is pushed to `origin` is what the other laptop
can see, and nothing else transfers. A chat or a doc artifact lives in the
cloud; code does not.

**Where the work lives.** `origin` is `https://github.com/nova-izuki/izuki.git`.
The shared branch is `milestone-196`, not `main`. The Freebuff feature branches
`freebuff/watch-everywhere` (3545e92) and `freebuff/file-organizer` (0edad95)
are pushed and ready for review. On 2026-11-26 every local-only branch was
pushed (44 of them), so no branch now exists on one disk only.

**First run on a laptop that has not seen the repo:**

```bash
git clone https://github.com/nova-izuki/izuki.git
cd izuki
git fetch --all --prune
git switch milestone-196
git pull --ff-only
npm install            # only if node_modules is missing
```

If the folder is already there, skip the clone:
`git fetch --all --prune && git switch milestone-196 && git pull --ff-only`.

Then read `AGENTS.md`, `docs/COLLAB.md` (who holds what), this file and
`docs/NEXT-RELEASE.md` (what is waiting to ship). `docs/HOW-IZUKI-WORKS.md`
explains the code. To edit from a chat, open the repo folder itself in
Freebuff Desktop — not a copy of it — or file tools land somewhere that looks
like Izuki but is not the repo.

**Rules that stop the two machines fighting:**

- One machine owns a branch at a time. `git pull --ff-only` when you sit down,
  `git push` before you close the lid.
- Claim the work in `docs/COLLAB.md` first, and say which PC it is.
- Never force-push a shared branch. If push says "behind", pull `--ff-only`;
  if it says "diverged", stop and merge deliberately.
- An unpushed commit is one dead disk away from gone. Push before switching off.

**Do not sync the folder itself.** No OneDrive/Dropbox on the repo: 30+
worktrees, a live `.git` index and `node_modules` on a synced folder corrupts
the index and invents conflicts. Git is the sync.

**Checking state from either machine:**

```bash
git log --oneline -5 origin/milestone-196   # what the other laptop sees
git status -sb                              # what this one has not pushed
```

`[ahead N]` in `git status -sb` is work that exists on this disk only.

**Running the checks on the other machine** (same as here): `npx tsc --noEmit`,
`npm run build`, and in `src-tauri` `IZUKI_TEST_MANIFEST=1 cargo test --lib`
(the environment variable is required on Windows, or the test binary fails to
start with 0xc0000139).
