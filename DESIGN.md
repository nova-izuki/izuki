---
name: Izuki phone app
description: The phone app's look. A pocket recorder, not a glowing orb.
colors:
  ground: "#131210"
  body: "#1b1a17"
  press: "#252320"
  line: "rgba(236, 232, 224, 0.1)"
  line-strong: "rgba(236, 232, 224, 0.2)"
  ink: "#ece8e0"
  muted: "#a39e94"
  key: "#ece8e0"
  on-key: "#151412"
  signal: "#ff6b2c"
  lamp: "#6cc98f"
  stop: "#e5484d"
typography:
  title:
    fontFamily: "Segoe UI Variable Text, system-ui, -apple-system, SF Pro Text, Roboto, sans-serif"
    fontSize: "30px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.022em"
  body:
    fontFamily: "Segoe UI Variable Text, system-ui, -apple-system, SF Pro Text, Roboto, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
rounded:
  key: "14px"
  round: "50%"
spacing:
  tile-gap: "8px"
  tile-pad: "12px"
components:
  key-primary:
    backgroundColor: "{colors.key}"
    textColor: "{colors.on-key}"
    rounded: "{rounded.round}"
    size: "44px"
  key-quiet:
    backgroundColor: "{colors.body}"
    textColor: "{colors.ink}"
    rounded: "{rounded.round}"
    size: "44px"
  key-quiet-active:
    backgroundColor: "{colors.press}"
  tile:
    backgroundColor: "{colors.body}"
    textColor: "{colors.ink}"
    rounded: "{rounded.key}"
    padding: "12px"
  command:
    backgroundColor: "{colors.body}"
    textColor: "{colors.ink}"
    rounded: "{rounded.key}"
    height: "58px"
  bubble-mine:
    backgroundColor: "{colors.key}"
    textColor: "{colors.on-key}"
  bubble-izuki:
    backgroundColor: "{colors.body}"
    textColor: "{colors.ink}"
  mic-live:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.on-key}"
    rounded: "{rounded.round}"
    size: "44px"
---

# Design System: Izuki phone app

Scope: the phone app in `docs/app/`. The source is the "Recorder" section at the end of `docs/app/izuki-os.css`. It loads last and wins over the older layers above it. The PC app and the website don't follow this file yet.

## Overview

**Creative North Star: "The pocket recorder"**

Izuki on the phone should feel like a well-made field recorder: a warm graphite body, keys one step lighter with a one-pixel edge, off-white labels, and one orange light that comes on only when something is really happening. The owner asked for "premium and classy" and "never AI-made" (AGENTS.md, Look and feel, 2026-12-22). So there's no aurora, no frosted glass, no glow and no gloss.

The app is a tool you use many times a day. Calm and readable beat showy. The brand shows in small exact things: the hairline edges, the single signal colour, the green lamp that says your PC is linked.

**Key Characteristics:**
- Warm graphite ground, flat keys, one-pixel lines.
- Off-white ink. Off-white is also the colour of the main key on each screen.
- Orange appears only for live states: listening, speaking, working.
- Green appears only as the small "PC linked" lamp.
- System sans throughout. Weight and size carry the hierarchy.

## Colors

### Primary
- **Key** (`#ece8e0`): the one main action on a screen: send, call, the mic at rest, your own chat bubbles. Its label is **On-key** (`#151412`).

### Secondary
- **Signal** (`#ff6b2c`): live states only. The mic while listening or speaking, the ring while thinking, text selection, the caret.
- **Lamp** (`#6cc98f`): a 6px dot on the "Use my PC" tile, shown only when a PC is linked.
- **Stop** (`#e5484d`): the hang-up key on a call and "Stop Izuki" on the remote. Nothing else.

### Neutral
- **Ground** (`#131210`): the page.
- **Body** (`#1b1a17`): keys, tiles, Izuki's bubbles, settings sections.
- **Press** (`#252320`): a key while it's held.
- **Line** (ink at 10%) and **Line strong** (ink at 20%): every edge. The strong line marks focus inside the typing box.
- **Ink** (`#ece8e0`) and **Muted** (`#a39e94`): text, and the greeting line, hints and placeholders.

### Named Rules
**The Real Signal Rule.** Orange means something is happening right now. Never use it for decoration, a brand accent or an idle state.

**The User's Orb Rule.** The colours picked in Settings → Your orb still colour the orb itself. This system doesn't override the user's choice.

## Typography

One family: the system sans (`Segoe UI Variable Text`, then the platform's own).

### Hierarchy
- **Title** (600, 30px, -0.022em): the home heading. The greeting is a muted first line inside the same heading ("Good morning." / "What should we do?").
- **Body** (400, 16px): chat, tile names, settings rows.
- **Small** (muted, 11.5px): tile hints, sub-lines.

### Named Rules
**The One Heading Rule.** No gradient word, no emoji in the greeting. One heading, two lines, ink and muted.

## Layout

Home is one column: heading, the "Just tell IZUKI" command bar, the key card, the tiles, then the chat. Tiles are compact rows: a 28px icon column spanning two lines, then the name over the hint, 12px padding, 8px gaps. The column is centred and capped on wide screens.

## Elevation & Depth

Flat. Nothing on the phone app casts a shadow, blurs what's behind it or glows. Depth comes from three steps of tone (ground, body, press) and the one-pixel line.

### Named Rules
**The Flat Body Rule.** `box-shadow`, `backdrop-filter: blur`, `text-shadow` and `drop-shadow` are all off. The one exception is the thin inset ring on the thinking mic, which is a line, not a shadow. A sheet is the ground colour with body-coloured sections, not frosted glass.

## Shapes

- Keys, tiles, the command bar and settings sections: 14px corners.
- Round keys (header buttons, the mic, the avatar): full circles, 44px.

## Components

### Buttons
- **Primary key:** off-white circle, dark icon (send, call, mic at rest).
- **Quiet key:** body colour with a hairline. It turns press colour while held.
- **Chips and reply tools:** transparent with a hairline. The selected one uses the body colour.

### Cards / Containers
- **Tile:** body colour, hairline, 14px corners, an icon with no fill, name and hint.
- **Settings section:** body colour, hairline, on the ground-coloured sheet.

### Inputs / Fields
- **Typing box:** flat body colour with a hairline. The line strengthens while you type. The caret is orange.

### Navigation
- **Top bar:** transparent, no capsule. Round quiet keys, with the call key as the off-white primary.

### Sheets (tools, chats, Settings)
- The ground colour with flat body-coloured rows and a plain dim behind; no navy, no blur.
- The heading stands alone: no small label above it.
- Every row icon is a drawn line icon in one stroke (1.8), inside a hairline square. No emoji stands in for an icon.

### The call screen
- The plain ground with your orb (its colours are yours). Round keys are body colour with a hairline; a pressed one turns off-white; hang-up is Stop red.

### The remote
- The same palette in literal values (`docs/app/remote.js` styles itself). The trackpad is a flat body-coloured pad; the chosen tab is off-white. Arrow and backspace keys keep their key legends.

### The mic
- At rest: a 44px off-white circle.
- Listening or speaking: orange.
- Thinking: body colour with a thin orange inner ring.
- While you speak, the voice bars from `drawVoice` in `docs/app/pillars.js` show. That's the only mic look (AGENTS.md).

## Do's and Don'ts

### Do:
- Do use one off-white key per screen for the main action.
- Do light orange only from a real state.
- Do keep every edge a one-pixel line in ink at 10% or 20%.
- Do show the green lamp only when a PC is really linked.

### Don't:
- Don't use neon cyan, violet or magenta gradients.
- Don't add glows, blooms, drop-shadow halos, frosted glass or glossy orbs.
- Don't use sparkle icons (✨) or "magic" wording.
- Don't animate anything without a real signal: no idle wiggle, no pretend audio.
- Don't add a second mic look.

Not canonized (defects the build still carries, not rules): the older side-tab border, the low-contrast placeholder and the undersized text the detector found in `index.html`'s inline styles, and the desktop header that wraps the buttons under the name (`platform.css:316-317`).
