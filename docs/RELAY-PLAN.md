# The phone link that never changes: relay plan

Status: planned (2026-12-23). Nothing is hosted yet. Owner step needed first: see "What the owner does".

## The problem

Today the PC makes a free Cloudflare quick tunnel (`call.rs`). It works, but:

- its address changes every time Izuki restarts, so the phone's saved link breaks and the new one has to be sent or pasted;
- some school and work Wi-Fi blocks `trycloudflare.com` addresses;
- the phone only gets an answer while it keeps waiting (fixed in part by the late-job notification, #456).

ChatGPT avoids all three: the PC dials out to a relay and stays connected, and the phone pairs once by QR code (see the research report on ChatGPT Dots and Sky).

## The free way: a Cloudflare Worker with Durable Objects (free plan)

- **Cost:** the Workers Free plan needs no card. When a free limit is hit, requests fail with an error until 00:00 UTC; nothing is ever billed. Limits (Cloudflare docs, 2026-12): 100,000 Worker requests a day, 10 ms CPU per request; Durable Objects on the Free plan (SQLite-backed, since 2025-04-07) 100,000 requests a day, 13,000 GB-s a day, 5 GB storage. WebSocket messages count as requests.
- **Why it fits:** one Durable Object per paired PC. The PC opens an outgoing WebSocket to it (like ChatGPT's PC), so it works behind any router, and the address (`<name>.workers.dev/pc/<pair-id>`) never changes. The WebSocket Hibernation API means an idle connection costs no duration, and pings are answered by the auto-response without waking it.
- **Privacy:** the relay only passes sealed boxes. At pairing, the QR code gives the phone a random pair ID and a secret key that never leaves the two devices; every message is encrypted with it (AES-GCM), so the relay can't read or forge anything. Pairing still needs the existing "allow this phone" yes on the PC.
- **What goes through it:** chat and jobs (`/talk`), approvals, mission status, notifications. The live screen stays on the direct tunnel: a video stream would use the daily allowance in minutes.
- **Fallback:** if the relay is down or the day's allowance is gone, the phone uses the tunnel link as today. Nothing that works now stops working.

### Rough budget

A phone job is about 4 to 6 messages. A busy user is around 200 to 500 a day, so the free allowance covers roughly 200 to 500 active users a day across everyone. Past that it needs the $5/month Workers Paid plan, or each user can deploy their own free copy (one command, their own account). That decision is the owner's, and only when it's needed.

## Build steps

1. **Stable address (small, first):** the PC posts its current tunnel link, encrypted with the pair key, to its Durable Object on every restart. When the phone's saved link fails, it looks the new one up. No more pasting. (1 write per restart.)
2. **QR pairing:** Settings → Phone shows one QR code (relay address + pair ID + key). Scanning it pairs the phone; the 4-digit "allow" box stays.
3. **Full relay:** the PC keeps one outgoing WebSocket; the phone sends `/talk`, approvals and status through it; answers come back on the same path, and late answers still go out as notifications.
4. **Tests:** the Worker runs locally under `wrangler dev` (no account needed) for the automatic tests; the PC and phone sides get tests for sealing, replay (each message carries a counter) and fallback.

## What the owner does (once)

1. Create a free Cloudflare account (no card): dash.cloudflare.com/sign-up.
2. On this PC, run `npx wrangler login` and sign in in the browser. Nobody pastes keys in chat.
3. Say "deploy the relay". Claude deploys it and checks it.

## Not chosen

- **Firebase / Supabase realtime:** free tiers cap simultaneous connections (about 100 / 200) and Supabase pauses idle projects.
- **Tailscale:** free and excellent, but needs an app and an account on every device: not "easy as ABC".
- **ntfy.sh as a link finder:** free and simple, but a public service whose messages expire after about 12 hours.
