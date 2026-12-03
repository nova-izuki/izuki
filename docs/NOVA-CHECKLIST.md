# Nova checklist: everything the owner asked for, and where it stands

Kept by Claude. One line per requirement. Status is **Done** (with the
evidence), **Working**, **Next**, **Freebuff** (proposed for Freebuff) or
**Deferred** (with the reason). Nothing leaves this list without one of those.

## Release 1.0.232 (issue #221)

- [x] Freebuff's explicit PASS on #221: five defects and three residuals (2026-12-03 15:34 UTC). **Done.**
- [x] #230 (shared approval-test lock) merged after all checks passed. **Done** (c1151e1f).
- [x] #226 merged into `claude/approval-engine` after every check passed, iPhone included. **Done** (c74d2fd0).
- [x] Version bump 1.0.232, release note, What's New. **Done** (4a765795).
- [ ] #222 merged into `main` once every check and CodeRabbit pass; pipeline publishes. **Working.**
- [ ] Check the published installer, `latest.json` updater, extension zip (1.6.6), website and release assets. **Next.**
- [x] PR #231 and the Nova work kept out of this release. **Done.**

## Bugs the owner reported on 2026-12-03

- [x] The task card keeps showing Pause/Resume after a task is finished. **Done** on `claude/voice-close-fixes` (94821208): every task now ends with a "Done." / "Stopped." / "Ended: …" line and the card closes. Not yet checked in the live app.
- [x] "Hey Nova" stays listening after it answers. **Done** (94821208): new switch "Keep listening after Izuki answers", off by default; off = it closes after answering unless Izuki asked a question. Not yet checked in the live app.
- [x] The character's ✕ doesn't close it. **Done** (94821208): a resize corner sat on top of the ✕, and clicks were blocked while a task ran. Not yet checked in the live app.
- [x] Chat answered "what are Meta, Claude Code and ChatGPT doing?" with small talk after two searches. **Done** (30256353): after a search it must answer with what the results say, and misheard names ("cloud code", "chgbt") are searched as Claude Code and ChatGPT. Not yet checked with a live AI.

## Meta Quest store review

- [x] Read the review in the owner's signed-in dashboard. Failed: **VRC.Quest.Functional.3**, "Users become stuck unable to interact with the AI companion using the provided key". **Done.**
- [x] A key that stops working no longer leaves anyone stuck: when no AI with a key answers, the free built-in AI answers (web, phone, Quest). Live check: a rejected Gemini key, the answer still came. **Done** (PR #231, a3cc32b4).
- [x] Hearing with no key or a dead key on the Quest: speech is turned into words on the headset itself (Moonshine in the browser). **Done** (PR #231, ec9107a8); checked in Chromium, not yet on a real headset.
- [ ] The reviewer notes should say no key is needed, and the Gemini key given to Meta should be replaced (it was shared outside). **Waiting on the owner.**
- [ ] Read the Submission tab's test notes (which key the reviewer got) and any other failed check. **Waiting on the owner** to open that tab.
- [ ] Ship the fix to the live site (the Quest app loads it), prepare evidence, then ask the owner before resubmitting. **Next** (never resubmit without approval).

## Nova (issue #229, PR #231)

- [x] Identity: Izuki is created by Solomon Nwachukwu; the model maker doesn't own it; PC, phone and web say the same. **Done**, Freebuff PASS live.
- [x] Provider failure recovery: busy/failed AI hands over to the person's other AIs, plain words instead of raw errors. **Done** (web + PC).
- [x] Meta's closed Llama API flagged and switched off without losing the key. **Done**, Freebuff PASS.
- [x] Smart Connect: paste a key or a whole setup (cURL, Python, .env, JSON, YAML); 22 shared cases on Rust and JS. **Done**, Freebuff PASS.
- [x] Four AI choices on the PC: Automatic, Free Only, Local Only, Custom. Free Only never uses a paid or unknown online AI. **Done** (c6b651e8; 113 Rust tests).
- [ ] Same four choices on the phone and web app (Free Only and Custom; Local Only has no on-device model on the web). **Next.**
- [ ] Edit, delete, test, replace and reconnect each AI in one place. **Next.**
- [ ] Shorter identity text (fewer tokens, same facts) in both copies. **Next.**
- [ ] Free AI without keys that lasts: compare free tiers and local options (no paid services without the owner's OK). **Next.**
- [ ] Chat history: searchable, renamable, deletable, pinned, grouped. **Freebuff** (proposed).
- [ ] Original IZUKI icons, expressions, animations, one visual identity, compact mobile layout. **Next** (after #228's first release).
- [ ] Shared capability registry (one list of what Izuki can do, used by PC, phone and web). **Next.**
- [ ] Fewer unnecessary refusals. **Next.**
- [ ] Terminal and multi-agent coding. **Deferred** until #228's interaction layer lands (same building blocks).

## Universal computer interaction (issue #228, first priority after 1.0.232)

- [ ] Capability matrix with evidence: fully working / partial / unreliable / missing / unverified. **Next.**
- [ ] Frame-aware page reading, uploads, clipboard formats, custom dropdowns, tabs (Freebuff's audit order). **Next.**
- [ ] Missing actions: drag and hold, hover, text selection, sliders, nested scrolling. **Next.**
- [ ] UNDERSTAND → PLAN → OBSERVE → ACT → VERIFY → RECOVER loop, no "done" without proof. **Next.**
- [ ] Learned workflows the person can see, edit, turn off and delete. **Next.**
- [ ] Never fight the person's mouse; Stop always wins; approval card for anything that matters. **Partly done** (approval engine ships in 1.0.232).

## Other open items

- [ ] PR #224: ask CodeRabbit again, merge after CI. **Next.**
- [ ] Follow-ups in #227. **Next.**
