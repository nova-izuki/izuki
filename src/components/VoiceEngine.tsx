import { useEffect, useRef, useState } from "react";
import { researchAsk } from "./ResearchPanel";
import { useWakeEngine, WAKE_THRESHOLD } from "../hooks/useWakeEngine";
import { expandShortWords } from "../lib/shortWords";
import { useDictation } from "../hooks/useDictation";
import { isNoteStudyPrompt } from "../lib/notes";
import { AIR_SLOTS, actionLabel, airBindings, parseAirVoice, slotLabel } from "../lib/airActions";
import { autoFacts, matchLocalCommand, type LocalCommand } from "../lib/voiceCommands";
import { observedBlock, withObservedContext, type ObservedContext } from "../lib/observedContext";
import { answerOnScreenPrompt, answersInBackground, cancelChat, chatLane, directionsTask, forcedDoIt, looksLikeDirections, MISSION_ADD, needsApps, needsScreen, recentHistory, remember, TUTOR_START, wantsBackground, wantsDirectAnswer, wantsToWatch, type LaneResult } from "../lib/conversation";
import { speakable } from "../lib/speakable";
import { parseInstant, type Instant } from "../lib/instant";
import { isEcho, noteSaid, noteStillSaying } from "../lib/echo";
import { onSystemSpeaking, speak, stopSpeaking, systemIsSpeaking, systemVoiceLevel } from "../lib/speak";
import {
  lastCloudError,
  naturalOutputLevel,
  naturalSpeaking,
  onNaturalSpeaking,
  lineReady,
  naturalVoiceSpeed,
  describePace,
  naturalVoiceTooSlow,
  preloadNaturalVoice,
  prepareLines,
  probeVoiceSpeed,
  speakCloud,
  cloudPieces,
  speakNatural,
  stopNatural,
  prefetchCloud,
} from "../lib/naturalVoice";
import { voiceFor } from "../lib/personas";
import { holdMicForVoice, micIsHeadset, onMicAdvice, pickMicAhead, preloadSpeechInput, releaseMicForVoice, setKeepMicWhileTalking } from "../lib/speechInput";
import { api, EV, emit, IS_TAURI, on, type ResearchSource, type ResearchUpdate } from "../lib/ipc";
import { useIzuki } from "../lib/store";
import { addSaid, draftAnswer } from "../lib/draftAnswer";
import { dropWakeWord, liveWords } from "../lib/liveWords";
import type { CaptionPayload, DrawSession, OrbState, SayPayload, Settings, TranscriptPayload } from "../lib/types";

// A visible thinking state is enough. Speaking a stock acknowledgement while
// the answer is still arriving made Izuki sound repetitive and could overlap
// the useful answer on a slower request.
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

async function hideConfigWindow() {
  if (!IS_TAURI) return;
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  await getCurrentWindow().hide();
}

/**
 * The one door every spoken/captioned line from Izuki goes through, so the
 * two settings — speak it, caption it — can never drift out of sync. The
 * caption renders in the overlay window (a different webview), so it's a
 * cross-window emit — after making sure the overlay is actually up to show
 * it, since with follow mode off nothing else may have it open. The caption
 * box paces its words to the voice when the voice is on, and manages its
 * own lifetime from there.
 */
async function respond(text: string, mood?: string | null, reply = false, quick = false, stale?: () => boolean, aside = false) {
  const state = useIzuki.getState();
  // An aside (a notification, a progress line, a greeting) is never taken as a request's answer.
  if (text.trim() && !stale?.() && !aside) useIzuki.setState({ lastSaid: addSaid(state.lastSaid, text, Date.now(), requestSeq) });
  // What Izuki says shows on the Izuki TV channel too (if it's open there) —
  // and when the TV says it out loud, this PC only shows the words.
  if (state.settingsLoaded && text.trim() && (state.settings.tv_host || state.settings.lan_link)) {
    const onTv = await api.tvShow("talk", text).catch(() => false);
    if (onTv) {
      await say(text, { ...state.settings, speak_responses: false }, mood, reply, quick, stale);
      return;
    }
  }
  // The floating chat runs in the overlay window, whose store never loads
  // real settings — and speech must come from one place, or two voices talk
  // over each other. Hand the line to the config panel's engine.
  if (!state.settingsLoaded) {
    const payload: SayPayload = { text, mood, reply, quick };
    void emit(EV.say, payload);
    return;
  }
  await say(text, state.settings, mood, reply, quick, stale);
}

/** The last answer was a deep research (so "dig deeper" carries it on). */
let lastWasResearch = false;

/** A research answer's gist, to say out loud (the whole one is shown). */
function gistOf(text: string): string {
  const plain = text.replace(/\[\d+\]/g, "").replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim();
  const sentences = plain.match(/[^.!?]+[.!?]+/g) ?? [plain];
  let out = "";
  for (const s of sentences) {
    if (out && (out + s).split(/\s+/).length > 55) break;
    out += s;
  }
  return `${out.trim()} The full answer, with its sources, is on screen.`;
}

/**
 * What to say for a plan's summary. The backend already rescues cut-off
 * replies; this is the last guard so raw JSON is never read aloud.
 */
function sayable(summary: string, fallback: string): string {
  const t = summary.trim();
  if (!t) return fallback;
  if (/^[\[{]/.test(t) || /"(action|steps|summary)"\s*:/.test(t)) {
    return "Sorry — the answer came back garbled. Try again, or pick a different model.";
  }
  return t;
}

/** Your words, live, for the overlay's transcript bar (if it's on). */
const words = liveWords((text, final) => {
  if (!useIzuki.getState().settings.show_transcript) return;
  const p: TranscriptPayload = { text, final };
  void emit(EV.transcript, p);
});

/** Pick up lasting facts said in passing ("my name is…", "I love…"). */
function rememberInPassing(text: string) {
  const facts = autoFacts(text);
  if (!facts.length) return;
  void Promise.all(facts.map((f) => api.addMemory(f).catch(() => null))).then((saved) => {
    if (saved.some(Boolean)) void emit(EV.memoryChanged);
  });
}

/**
 * Save settings from either window. The overlay's store only holds
 * placeholder settings — saving from there would overwrite the real ones —
 * so from the overlay this asks the config panel to do it.
 */
function patchFromAnywhere(patch: Partial<Settings>) {
  const state = useIzuki.getState();
  if (state.settingsLoaded) state.patchSettings(patch);
  else void emit(EV.patchSettings, patch);
}

/** "Remember that…" / "forget…" — handled on the spot, no model needed. */
async function handleMemoryCommand(cmd: LocalCommand): Promise<boolean> {
  switch (cmd.kind) {
    case "remember": {
      const saved = await api.addMemory(cmd.text).catch(() => null);
      void emit(EV.memoryChanged);
      respond(saved ? pick(["Got it, I'll remember that.", "Noted!", "Okay — I'll keep that in mind."]) : "I already know that one.", "cheerful");
      return true;
    }
    case "forget": {
      const n = await api.forgetMemories(cmd.about).catch(() => 0);
      void emit(EV.memoryChanged);
      respond(n ? "Done — it's forgotten." : "I don't think I had anything about that.", "calm");
      return true;
    }
    case "forgetAll":
      await api.clearMemories().catch(() => undefined);
      void emit(EV.memoryChanged);
      respond("Okay. Clean slate — I've forgotten everything about you.", "calm");
      return true;
    case "sphere":
      patchFromAnywhere({ sphere_on_replies: cmd.on });
      if (!cmd.on) void emit(EV.orb, "hidden" satisfies OrbState);
      respond(
        cmd.on
          ? "Sphere's back — it'll show while I answer."
          : "Okay, no more sphere while I answer. Say \"show the sphere\" to bring it back.",
        "cheerful"
      );
      return true;
    default:
      return false;
  }
}

function showCaption(text: string, paced: boolean, msPerWord?: number) {
  const payload: CaptionPayload = { text, paced, msPerWord };
  void api
    .showCaptionOverlay()
    .catch(() => undefined)
    .then(() => emit(EV.caption, payload));
}

/**
 * Speak a line in the chosen voice and caption it. With the natural voice
 * the caption waits for the audio to actually start, so the words on screen
 * keep pace with the voice rather than racing ahead of it. Until the
 * natural model has downloaded (first run), the Windows voice stands in.
 */
/** Cloud voice problems already shown, so each is captioned only once. */
const cloudProblemsShown = new Set<string>();

/**
 * Lines take turns. Each new line used to stop the one being said at once,
 * so a task's "Option A's locked in, let's hit Next" was cut off by its next
 * step and long answers lost their ends ("it keeps breaking"). Now a line
 * waits for the one before it to finish; only a real interruption — a new
 * request, Esc, talking over Izuki — cuts in, and lines still waiting then
 * are dropped (the user has moved on). `stale`: checked when its turn comes
 * (a newer progress line made this one old news).
 */
let lineChain: Promise<unknown> = Promise.resolve();
function takeTurn(run: () => Promise<void>, stale?: () => boolean): Promise<void> {
  const at = interruptions;
  const turn = lineChain.then(async () => {
    if (isSpeaking() && !(await untilQuiet())) return; // cut off meanwhile
    if (interruptions !== at || stale?.()) return;
    await run();
  });
  lineChain = turn.catch(() => undefined);
  return turn;
}

async function say(text: string, settings: Settings, mood?: string | null, _reply = false, quick = false, stale?: () => boolean) {
  const caption = settings.show_captions;
  if (!settings.speak_responses) {
    if (caption && !stale?.()) showCaption(speakable(text), false);
    return;
  }
  await takeTurn(async () => {
    // Bluetooth headsets play everything in "phone call" quality while their
    // mic is open — let go of it so the voice sounds like a person, and take
    // it back once Izuki has finished (not merely started) talking. A quick
    // "Mhm?" keeps the mic: you're about to answer, and the switch would
    // cost a second.
    if (!quick) await holdMicForVoice();
    try {
      await speakLine(text, settings, mood);
    } finally {
      if (!quick) void untilQuiet().then(() => releaseMicForVoice());
    }
  }, stale);
}

async function speakLine(raw: string, settings: Settings, mood: string | null | undefined) {
  const caption = settings.show_captions;
  // Said the way a person would say it (no markdown, links, "e.g."…); the
  // Orpheus voice keeps its <laugh>/<sigh> cues, captions never show them.
  const text = speakable(raw, settings.voice_engine === "orpheus");
  const shownText = speakable(raw, false);
  noteSaid(shownText);
  let shown = false;
  // Shown the moment the voice starts — never before it (HeyClicky keeps its
  // spinner until the audio plays) — and typed at the voice's real pace.
  const captionOnce = (msPerWord?: number) => {
    if (shown || !caption) return;
    shown = true;
    showCaption(shownText, true, msPerWord);
  };
  stopSpeaking();
  const engine = settings.voice_engine;
  const who = voiceFor(settings);

  // The most human voices first; each falls back to the next if it can't
  // speak right now (no key, out of credits, offline).
  if (["edge", "orpheus", "openai", "gemini", "azure", "elevenlabs"].includes(engine)) {
    const spoke = await speakCloud(engine, text, mood, captionOnce).catch(() => false);
    if (spoke) {
      captionOnce();
      return;
    }
    const why = lastCloudError ?? "it didn't answer";
    // Ask every other voice service at once (same gender); the first to
    // answer speaks — its first line is already made, so it starts at once.
    if (engine !== "edge") {
      const first = cloudPieces("orpheus", text)[0] ?? text;
      const other = await api.voiceRace(first, mood).catch(() => null);
      if (other && (await speakCloud(other, text, mood, captionOnce).catch(() => false))) {
        captionOnce();
        return;
      }
    }
    // None could: the free natural voice is next best.
    const natural = engine !== "edge" && (await speakCloud("edge", speakable(raw, false), mood, captionOnce).catch(() => false));
    if (!cloudProblemsShown.has(why)) {
      cloudProblemsShown.add(why);
      const label =
        engine === "edge" ? "natural"
        : engine === "orpheus" ? "Human (Groq)"
        : engine === "gemini" ? "Gemini"
        : engine === "azure" ? "Azure"
        : engine === "elevenlabs" ? "ElevenLabs"
        : "ChatGPT";
      showCaption(`Couldn't use the ${label} voice — ${why}. Using the ${natural ? "natural" : "on-device"} voice for now.`, false);
    }
    if (natural) {
      captionOnce();
      return;
    }
  }
  // The natural voice — unless this PC can't make it fast enough right
  // now (a laptop on battery managed one sentence per 20 s): then the
  // instant Windows voice beats a reply that trickles out over a minute.
  // Pre-rendered lines ("Mhm?", "Okay!") are instant either way.
  const tooSlow = naturalVoiceTooSlow() && !lineReady(settings.voice_name, shownText);
  // The on-device voice only speaks English — a Spanish or Pidgin line goes
  // to Windows' voice for that language instead.
  if (engine !== "system" && !tooSlow && who.english) {
    // (Only the Orpheus voice performs <laugh> and friends.)
    const began = Date.now();
    // Standing in for a cloud voice that couldn't speak: the same gender as it.
    const stand = ["orpheus", "openai", "gemini", "azure", "elevenlabs"].includes(engine) ? await api.voiceFallback().catch(() => settings.voice_name) : settings.voice_name;
    const spoke = await speakNatural(shownText, stand, captionOnce, mood, who.speed).catch((e) => {
      void api.log(`voice: natural voice failed — ${e}`).catch(() => undefined);
      return false;
    });
    void api.log(`voice: natural "${shownText.slice(0, 40)}" ${spoke ? "spoke" : "didn't speak"} in ${Date.now() - began}ms`).catch(() => undefined);
    if (spoke) {
      captionOnce();
      return;
    }
  } else {
    stopNatural();
    if (tooSlow) {
      probeVoiceSpeed(settings.voice_name); // plugged back in? find out
      if (!slowTipShown) {
        slowTipShown = true;
        void api.log(`voice: natural voice too slow on this PC right now (${describePace(naturalVoiceSpeed() ?? 0)}) — quick voice`);
        showCaption(
          "This PC is running slowly right now (on battery?), so I'm using the quick voice. Plug in the charger — or add a free Groq key under Voice → Human — for the natural voice with no wait.",
          false
        );
      }
    }
  }
  // Windows' voice: ~370 ms a word at normal speed, faster or slower with the
  // character's pace — shown when it actually starts talking, not before.
  speak(shownText, {
    lang: who.lang,
    rate: who.speed !== 1 ? who.speed : undefined,
    onStart: () => {
      if (caption) showCaption(shownText, true, 370 / (who.speed || 1));
    },
  });
}

/**
 * How long a conversation waits for you to say something before it closes
 * — your choice in settings (5 s … 30 min); "that's all" closes it at once.
 */
function followUpMs() {
  const secs = useIzuki.getState().settings.follow_up_secs || 1800;
  return Math.min(1800, Math.max(5, secs)) * 1000;
}

/**
 * Bumped by every new request, so an answer that arrives after you've moved
 * on to something else isn't read out over you. (Cutting Izuki off alone
 * doesn't count: you might be answering its question.)
 */
let requestSeq = 0;

/**
 * Never stuck on "Thinking…": anything that shows work is happening (a
 * status line, words arriving, Izuki speaking) counts as progress. Slow but
 * moving gets a short "still on it"; nothing at all for a minute is stopped
 * and said plainly — the old way was a forever-spinning orb.
 */
let lastProgressAt = 0;
const SAY_STILL_AFTER_MS = 12_000;
const GIVE_UP_AFTER_MS = 60_000;
function watchThinking(at: number, isOurs: () => boolean, waitingOnYou: () => boolean, stop: () => void) {
  const began = Date.now();
  lastProgressAt = began;
  let saidStill = false;
  const t = setInterval(() => {
    if (requestSeq !== at || !isOurs()) return clearInterval(t);
    if (waitingOnYou() || isSpeaking()) {
      lastProgressAt = Date.now();
      return;
    }
    const now = Date.now();
    if (!saidStill && now - began > SAY_STILL_AFTER_MS && now - lastProgressAt > 4000) {
      saidStill = true;
      // Progress belongs on screen; a canned spoken line can queue ahead
      // of the answer or interrupt a reply that has just started.
      void emit(EV.status, { kind: "working", message: "Still working..." });
    }
    if (now - lastProgressAt > GIVE_UP_AFTER_MS) {
      clearInterval(t);
      void api.log(`[bug] request stalled: no progress for ${Math.round((now - lastProgressAt) / 1000)} s — stopped it`).catch(() => undefined);
      stop();
    }
  }, 1000);
}
/** Izuki asked "which one? circle it" and is waiting (see brain::ask_user). */
let helpPending = false;
/** A linked TV/phone heard the wake word: this PC doesn't answer it too. */
let wakeHeardElsewhereUntil = 0;

// ---- talk to type -------------------------------------------------------------
// "Hey Nova, type what I say": until "stop typing", what you say is typed
// where your cursor is, in whatever app is in front — Word, WhatsApp, Docs.
let dictating = false;
let dictatedEnd = "";
/** Air control: you pointed at a box and it was clicked — what you say next goes in it. */
let airFieldAt = 0;
/** Said into a pointed-at box: an ask to write something, not words to type as they are. */
const AIR_ASK = /^(?:please\s+|can you\s+|could you\s+)?(?:reply|respond|answer|write|draft|compose|tell (?:them|him|her)|say (?:that|something)|ask (?:them|him|her)|make (?:it|this)|fix|correct|translate|summari[sz]e|fill (?:it|this|that) in|put|search for|look up)\b/i;
const DICTATE_START = /^(?:please\s+)?(?:type what i say|start (?:dictation|dictating|typing for me)|dictate|dictation mode|take dictation|write what i say|type for me)\b/i;
const DICTATE_STOP = /^(?:stop|end|finish|done|cancel)(?:\s+(?:typing|dictation|dictating|writing))?\.?$|^(?:that's all|that is all|i'?m done)\.?$/i;

/** Spoken punctuation ("comma", "new line"), and tidy capitals and spacing. */
export function spokenToTyped(said: string, before: string): string {
  let t = " " + said.trim() + " ";
  // Marks first (each keeps the space after it), then the line breaks.
  const marks: Array<[RegExp, string]> = [
    [/\s+(?:full stop|period)(?=\s)/gi, "."],
    [/\s+comma(?=\s)/gi, ","],
    [/\s+question mark(?=\s)/gi, "?"],
    [/\s+exclamation (?:mark|point)(?=\s)/gi, "!"],
    [/\s+colon(?=\s)/gi, ":"],
    [/\s+semicolon(?=\s)/gi, ";"],
    [/\s+new paragraph\s+/gi, "\n\n"],
    [/\s+new line\s+/gi, "\n"],
  ];
  for (const [re, to] of marks) t = t.replace(re, to);
  t = t.replace(/ +\n/g, "\n").replace(/\n +/g, "\n").replace(/ {2,}/g, " ").trim();
  if (!t) return "";
  // A capital at the start of a sentence (after . ! ? or a new line, or at the very start).
  const startsSentence = !before || /[.!?]\s*$|\n\s*$/.test(before);
  if (startsSentence) t = t[0].toUpperCase() + t.slice(1);
  t = t.replace(/([.!?]\s+|\n)([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase());
  // A space between this bit and the last, unless one ended a line.
  if (before && !/\s$/.test(before) && !t.startsWith("\n")) t = " " + t;
  return t;
}

/** Quiz coach just started (coach.rs): the reply ends the session instead of listening. */
let coachStarted = false;
void on<boolean>("izuki://coach", (v) => {
  coachStarted = !!v;
});

/** Every time Izuki is cut off; lets a pending follow-up listen stand down. */
let interruptions = 0;
/** Lines handed in from outside (EV.say), newest last. */
let sayLines = 0;

/** Silence Izuki immediately, whichever voice is talking. */
/**
 * Silence Izuki immediately. `keepMic`: a new reply follows straight away
 * — don't hand a Bluetooth mic back just to take it again a moment later
 * (each switch loses a second of sound).
 */
function stopAllSpeech(why: string, keepMic = false) {
  interruptions++;
  cancelChat();
  stopNatural(why);
  stopSpeaking();
  if (!keepMic) releaseMicForVoice();
}

/**
 * Wait for the line just handed to the voice to be *said*: until speech
 * has started (or a few seconds pass) and then gone quiet. `false` if Izuki
 * was cut off meanwhile.
 */
function untilSpoken(): Promise<boolean> {
  const at = interruptions;
  const began = Date.now();
  return new Promise((resolve) => {
    const t = setInterval(() => {
      if (interruptions !== at) {
        clearInterval(t);
        resolve(false);
      } else if (isSpeaking()) {
        clearInterval(t);
        void untilQuiet().then(resolve);
      } else if (Date.now() - began > 6000) {
        clearInterval(t);
        resolve(true);
      }
    }, 80);
  });
}

/**
 * The fast lane: stream a conversational reply and say each sentence the
 * moment it's written (conversation.ts / chat.rs). A Bluetooth mic stays
 * let go for the whole reply — it comes in pieces, and handing the mic back
 * between sentences would flip the headset's sound each time.
 */
async function talkFast(text: string, answered?: () => void): Promise<LaneResult> {
  const at = interruptions;
  if (useIzuki.getState().settings.speak_responses) void holdMicForVoice();
  let queue = Promise.resolve();
  let spokeAny = false;
  const expressive = useIzuki.getState().settings.voice_engine === "orpheus";
  const result = await chatLane(
    text,
    (chunk, last, mood, filler) => {
      // Start making this sentence's audio now, while the one before is
      // still being said — no gap between them.
      const s = useIzuki.getState().settings;
      if (chunk && s.speak_responses && interruptions === at) prefetchCloud(s.voice_engine, speakable(chunk, s.voice_engine === "orpheus"), mood);
      queue = queue.then(async () => {
        if (interruptions !== at) return;
        if (chunk) {
          spokeAny = true;
          // The answer's first words are showing: the spinner can go, the voice carries on.
          if (!filler) answered?.();
          // `quick` keeps the mic held until the last piece. The "one sec" filler is said, not kept as the answer.
          await respond(chunk, mood, true, !last, undefined, filler);
          if (!last) await untilSpoken();
        } else if (last) {
          void untilQuiet().then(() => releaseMicForVoice());
        }
      });
    },
    expressive
  );
  await queue;
  if (result !== "done" && !spokeAny) releaseMicForVoice();
  return result;
}

/** When the apps lane last answered — a quick "yes, send it" goes back to it. */
let lastAppsAt = 0;
const APPS_FOLLOW_UP =
  /^\s*(yes|yeah|yep|yup|sure|ok(ay)?|go ahead|do it|please do|confirm|sounds good|perfect|send( it)?|no|nope|don'?t|cancel|wait|change|make it|add|remove|also|reply|and )\b/i;

/** The "this PC is too slow for the natural voice" tip, once per session. */
let slowTipShown = false;

/** What Izuki says when you just say its name — a quick "Mhm?". */
// (Never starting with "Hey…" — through speakers that could wake Izuki itself.)
const GREETINGS = ["Mhm?", "Yeah?", "I'm listening.", "How can I help?"];
/** And when you tell it you're done. */
const GOODBYES = ["Okay!", "Alright — I'm here if you need me.", "Got it. Talk soon!"];

function isSpeaking() {
  return naturalSpeaking() || systemIsSpeaking();
}

/**
 * Wait for Izuki to finish talking. Resolves `true` once it's been quiet for
 * a beat, `false` if it was cut off meanwhile (then the user is already
 * doing something else — don't start listening on top of it).
 */
function untilQuiet(): Promise<boolean> {
  const at = interruptions;
  const started = Date.now();
  return new Promise((resolve) => {
    let quietSince = 0;
    const t = setInterval(() => {
      if (interruptions !== at) {
        clearInterval(t);
        return resolve(false);
      }
      if (isSpeaking()) quietSince = 0;
      else if (!quietSince) quietSince = Date.now();
      if (quietSince && Date.now() - quietSince > 350) {
        clearInterval(t);
        resolve(true);
      } else if (Date.now() - started > 120_000) {
        clearInterval(t);
        resolve(false);
      }
    }, 100);
  });
}

/** A short, sayable version of whatever went wrong — not just "oops". */
function failure(e: unknown): string {
  const msg = String(e instanceof Error ? e.message : e).replace(/^Error:\s*/, "").trim();
  return msg ? `That didn't work — ${msg.slice(0, 220)}` : "Something went wrong.";
}

/**
 * A soft two-note chime — "I'm listening" — in place of a spoken cue. A
 * spoken "Listening." would land right in the mic that just opened; a short
 * chime is over before you start talking, and it's what people expect from
 * a voice assistant.
 */
let chimeCtx: AudioContext | null = null;
function chime(up = true) {
  try {
    chimeCtx ??= new AudioContext();
    const ctx = chimeCtx;
    void ctx.resume();
    const notes = up ? [660, 990] : [880, 587];
    notes.forEach((freq, i) => {
      const t = ctx.currentTime + i * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  } catch {
    /* no audio device — the voice ring still says it */
  }
}

/**
 * The one engine behind everything Izuki hears, says and does.
 *
 * Mounted exactly once, at the top of `GlassConfigPanel` (kept alive even
 * when the window is hidden to the tray). It owns the **session** — the time
 * the orb is on screen — and every way in goes through it: the wake word,
 * the talk hotkey, the typed chat and Ctrl+D. The rules it follows are
 * written down in docs/HOW-IZUKI-WORKS.md; change that first.
 */

/** "ans", "answer?", "what's the answer", "answer pls" — on its own, that's
 * the question on the screen. */
function answerOnScreen(t: string): string {
  // Bare "answer" and the many ways people point at the question in front of
  // them ("answer this", "what's the answer to number 3", "give ans").
  return wantsDirectAnswer(t) ? answerOnScreenPrompt(t) : t;
}

// ---- teacher mode -----------------------------------------------------------
// A lesson, not an answer key: Izuki explains each question with the pen,
// lets the student answer, says whether they're right and why, and moves on
// when they're ready. It never picks answers by itself.
/** Asked for it to be kept: "…and save it to my notes", "put it in my notes", "take notes". */
const SAVE_TO_NOTES = /\b(?:save|put|keep|add|store|write)\b.*\b(?:my|izuki|the|study)\s+notes?\b|\btake\s+(?:some\s+)?notes\b/i;
/** "Don't save it to my notes", "no notes": the opposite (as notes.rs reads it). */
const NO_SAVE = /\b(?:don['’]?t|do\s+not|never|not)\s+(?:save|put|keep|add|store|write|take|make|record|copy|jot)\b|\bno\s+notes\b/i;
const asksToSave = (t: string) => SAVE_TO_NOTES.test(t) && !NO_SAVE.test(t);
const TUTOR_STOP = /^(?:please )?(?:stop|end|exit|quit|turn off|leave|close) (?:the )?(?:teacher|tutor|teaching) mode\b|^stop (?:teaching|tutoring)( me)?\b|^(?:that's|thats) enough (?:teaching|for today)\b/i;
const TUTOR_FOR_MS = 20 * 60_000;

/** Practical mode (practical.rs): the words that move a step between hands. */
const PRACTICAL_TURN =
  /^(?:ok(?:ay)?[,\s]+)?(?:i\s+did\s+it|i(?:'ve|\s+have)\s+done\s+it|did\s+it|done|finished|i\s+finished|you\s+do\s+(?:it|this\s+one|that\s+one|the\s+rest)|do\s+(?:it|this\s+one)\s+for\s+me|can\s+you\s+do\s+it|your\s+turn|let\s+me\s+(?:do\s+(?:it|this\s+one|the\s+rest)|try)|i'?ll\s+do\s+(?:it|this\s+one|the\s+rest)|my\s+turn|(?:just\s+)?do\s+the\s+rest|you\s+finish\s+it|finish\s+it\s+for\s+me|teach\s+me\s+instead|i\s+want\s+to\s+do\s+it\s+myself|(?:let'?s\s+)?take\s+turns|do\s+it\s+with\s+me)[.!]*$/i;

function tutorPrompt(said: string, first: boolean): string {
  if (first) {
    return (
      "TEACHER MODE — a quiz or worksheet is on the screen and you are the student's patient teacher. " +
      "Look at the current question. Explain it step by step like a great teacher: what it's really asking, the key idea " +
      "behind it, and how to think about each option — marking the important words on the screen with the pen as you go. " +
      "Do NOT say, hint which option fits, pick or click the right answer yet — explain each option on its own and let them connect it. Finish by asking which answer they think is right. " +
      `(They said: "${said}")`
    );
  }
  return (
    "TEACHER MODE — you are the student's patient teacher for the quiz on the screen. " +
    `The student just said: "${said}". ` +
    "If that's their answer to the current question: tell them warmly whether it's right and explain why; if it's wrong, " +
    "show them the right answer and the reasoning, kindly, with the pen. Select an answer on the page only if they ask you " +
    "to choose theirs. If they say next / ready / continue / move on: click the quiz's Next (or Continue) button, then " +
    "explain the new question the same way — pen on the key words, no answer given — and ask what they think. " +
    "If they ask anything else, answer it as their teacher."
  );
}

export function VoiceEngine() {
  // A microphone Windows has muted or turned right down: said once, with the fix.
  useEffect(() => onMicAdvice((advice) => void say(advice, useIzuki.getState().settings, "calm")), []);
  useEffect(() => {
    try {
      if (localStorage.getItem("izuki.island-chat-detached.v1") === "1") void api.showCaptionOverlay().catch(() => undefined);
    } catch { /* optional floating-chat preference */ }
  }, []);
  const enabled = useIzuki((s) => s.settings.voice_wake_enabled);
  const setVoice = useIzuki((s) => s.setVoice);

  // ---- the session ------------------------------------------------------
  /**
   * `on`: the orb is up. `voice`: it started by voice (wake word / talk key),
   * so after each answer Izuki listens for the next thing; a typed or drawn
   * request instead closes a few seconds after its answer. `orb`: whether
   * this session shows the orb at all (typed ones only if "show the orb for
   * typed replies" is on).
   */
  const session = useRef({ on: false, voice: false, orb: false });
  const [sessionOn, setSessionOn] = useState(false);
  /** The wake word rests a moment after a session, so it can't re-trigger on the goodbye. */
  const [wakeNap, setWakeNap] = useState(false);
  /** The Quick Touch capsule is open: it owns the microphone, so the wake
   *  detector must not open a second one behind it. */
  const [quickTouchActive, setQuickTouchActive] = useState(false);
  /** The Quick Touch capsule is open (it owns the microphone); read inside callbacks. */
  const quickTouchOn = useRef(false);
  // A live capsule renews its claim once a minute. Counting those renewals
  // restarts the recovery timer below, so the pause lasts as long as the
  // capsule is really open and still allows a crashed one to be cleared.
  const [quickTouchBeat, setQuickTouchBeat] = useState(0);
  /** Words caught with the wake word while you were still talking. */
  const pendingPrefix = useRef("");
  /** Working on a request (thinking, looking, clicking) — the orb says "Thinking…". */
  const thinkingNow = useRef(false);
  /** Mic or speech-model failures in a row — a few, and the session stops trying. */
  const listenErrors = useRef(0);
  /** A typed session closing a few seconds after its answer. */
  const lingerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastBusy = useRef(false);

  /**
   * Esc stops Izuki for as long as a session is on — listening, thinking or
   * talking, like the orb's ✕ — and is left alone otherwise. (It's never
   * taken from your app either way; Izuki only notices it.)
   */
  const setBusy = (busy: boolean) => {
    if (busy === lastBusy.current) return;
    lastBusy.current = busy;
    void api.setBusy(busy).catch(() => undefined);
  };

  /** This turn began by holding the talk key: no orb until the answer starts. */
  const holdTalk = useRef(false);
  /** Holding the dictate key: the words get typed where you are, not asked.
   *  (Separate from `dictating`, the spoken "type what I say" mode.) */
  const holdDictate = useRef(false);
  /** "Hold a key" mode (hands-free off): the mic is open only while the key
   *  is — no follow-up listening after the answer, no talking over it. */
  const keyOnly = useRef(false);
  const orb = (state: OrbState) => {
    // Hold-to-talk: let go and it "loads" right under the mouse; the orb (or
    // character) only comes up once Izuki starts answering.
    if (holdTalk.current && (state === "listening" || state === "thinking")) {
      if (state === "thinking") void emit(EV.talkWave, "loading");
      return;
    }
    holdTalk.current = false;
    // Talking or done: hold-to-talk's waveform under the mouse goes.
    if (state !== "listening") void emit(EV.talkWave, "off");
    if (!session.current.on || !session.current.orb) return;
    // The orb's window may have been put away by something else (a task
    // finishing, the draw layer closing) — bring it back first.
    void api.showCaptionOverlay().catch(() => undefined);
    void emit(EV.orb, state);
    // The Izuki channel on the TV follows along (only if it's open there).
    if (useIzuki.getState().settings.tv_host || useIzuki.getState().settings.lan_link) {
      void api.tvShow(state === "listening" ? "listen" : state === "thinking" ? "think" : state === "speaking" ? "talk" : "idle").catch(() => undefined);
    }
  };

  /**
   * A deep research by voice: Izuki says it's on it, the steps show under the
   * orb and in the Island ("Searching…", "Reading…"), then the gist is said
   * and the whole answer — with its sources — stays in the answer bubble to
   * scroll through. Something new said (or Esc) stops it.
   */
  const voiceResearch = async (question: string, said: string, at: number, from: "voice" | "typed", page = "") => {
    startSession(from === "voice", "thinking");
    think(true);
    void emit(EV.trace, `Researching: ${question}`.slice(0, 90));
    void respond(pick(["On it — researching that now. I'll read a few sources.", "Researching — I'll read a few pages and tell you what I find."]), "calm", false, true);
    const id = Date.now();
    let text = "";
    let sources: ResearchSource[] = [];
    let failed = "";
    await new Promise<void>((resolve) => {
      let quiet = 0;
      let ended = false;
      let stop: () => void = () => {};
      const done = () => {
        if (ended) return;
        ended = true;
        window.clearTimeout(quiet);
        stop();
        resolve();
      };
      const wait = () => {
        window.clearTimeout(quiet);
        quiet = window.setTimeout(() => {
          void api.chatCancel(id);
          failed = "The research stopped answering — check your internet and try again.";
          done();
        }, 120_000);
      };
      const off = on<ResearchUpdate>(EV.research, (u) => {
        if (u.id !== id || ended) return;
        // Something newer was asked (or Esc): stop the research.
        if (requestSeq !== at) {
          void api.chatCancel(id);
          done();
          return;
        }
        wait();
        if (u.kind === "text") text += u.text;
        else if (u.kind === "done") {
          sources = u.sources ?? sources;
          done();
        } else if (u.kind === "error") {
          failed = u.text;
          done();
        } else {
          if (u.sources) sources = u.sources;
          const line = u.kind === "search" ? `Searching: ${u.text}` : u.kind === "read" ? `Reading ${u.site || u.text}` : u.text;
          if (line) void emit(EV.trace, line.slice(0, 90));
        }
      });
      stop = () => void off.then((f) => f());
      wait();
      // Listening first, so the first steps aren't missed.
      void off
        .then(() => api.researchStart(id, question, recentHistory(), page))
        .catch((e) => {
          failed = String(e);
          done();
        });
    });
    if (requestSeq !== at) return;
    think(false);
    remember("user", said);
    if (!text.trim()) {
      await respond(failed || "I couldn't find enough to answer that — try asking it a different way.", "calm");
      void afterReply(at, false);
      return;
    }
    remember("assistant", text);
    lastWasResearch = true;
    await respond(gistOf(text), "calm", true);
    if (requestSeq !== at) return;
    const list = sources
      .slice(0, 8)
      .map((s) => `[${s.n}] ${s.title} — ${s.site}`)
      .join("\n");
    showCaption(list ? `${text.trim()}\n\nSources:\n${list}` : text.trim(), false);
    void afterReply(at, false);
  };

  const startSession = (voice: boolean, state: OrbState, orbNow = true) => {
    if (lingerTimer.current) {
      clearTimeout(lingerTimer.current);
      lingerTimer.current = null;
    }
    const was = session.current;
    const showOrb = !orbNow || holdTalk.current
      ? useIzuki.getState().settings.sphere_on_replies
      : voice || was.orb || useIzuki.getState().settings.sphere_on_replies;
    session.current = { on: true, voice: was.voice || voice, orb: showOrb };
    if (!was.on) {
      setSessionOn(true);
      listenErrors.current = 0;
      void api.log(`session: start (${voice ? "voice" : "typed"})`);
    }
    setBusy(true);
    // (Later calls in the same turn keep it: only the answer brings the orb.)
    if (!orbNow) holdTalk.current = true;
    if (orbNow) orb(state);
    else {
      // Hold-to-talk: the orb (or character) stays away while you talk — a
      // tiny waveform rides under your mouse instead (HeyClicky's way); it
      // comes up once you let go and Izuki thinks and answers.
      void api.showCaptionOverlay().catch(() => undefined);
      void emit(EV.orb, "hidden" satisfies OrbState);
      void emit(EV.talkWave, "listening");
    }
  };

  // `cancelListen` is set once the dictation hook exists (it's declared below).
  const cancelListen = useRef<() => void>(() => {});

  const endSession = (why: string) => {
    if (lingerTimer.current) {
      clearTimeout(lingerTimer.current);
      lingerTimer.current = null;
    }
    if (!session.current.on) return;
    void api.log(`session: end (${why})`);
    session.current = { on: false, voice: false, orb: false };
    setSessionOn(false);
    holdTalk.current = false;
    keyOnly.current = false;
    void emit(EV.talkWave, "off");
    pendingPrefix.current = "";
    think(false);
    cancelListen.current();
    void emit(EV.orb, "hidden" satisfies OrbState);
    setBusy(false);
    words.clear();
    // Let the goodbye (and the end of your sentence) pass before the wake
    // word listens again.
    setWakeNap(true);
    setTimeout(() => setWakeNap(false), 2000);
  };

  /** Close the session once Izuki has finished its last line — unless something new started meanwhile. */
  const endAfterSpeaking = (why: string) => {
    const at = requestSeq;
    void untilQuiet().then(() => {
      if (requestSeq === at) endSession(why);
    });
  };

  /**
   * Stop everything, now: the voice, the task in progress (it stops before
   * its next click and its answer is thrown away), the listening, and any
   * question Izuki was waiting on. Then the orb goes.
   */
  const stopEverything = (why: string) => {
    requestSeq++;
    helpPending = false;
    stopAllSpeech(why);
    void api.cancelTask().catch(() => undefined);
    endSession(why);
    // The orb is also shown for one-off screen tasks with no voice session on.
    // endSession() bails early then (session isn't "on"), so the ✕ would cancel
    // the task but leave the orb up — and the meter loop, seeing thinkingNow
    // still true, would re-show it. Force everything down here, always, so the
    // ✕ (and Esc, and "stop") always closes the orb no matter what state it's in.
    think(false);
    listeningNow.current = false;
    cancelListen.current();
    void emit(EV.orb, "hidden" satisfies OrbState);
    setBusy(false);
    words.clear();
  };

  // `listenAgain` / `listenThrough` need the dictation hook, declared below.
  const listenAgain = useRef<() => void>(() => {});
  const listenThrough = useRef<() => boolean>(() => false);
  const listeningNow = useRef(false);
  const transcribingNow = useRef(false);
  /** Which request the thinking flag belongs to. */
  const thinkingFor = useRef(0);
  /** The one "working out an answer" flag. The orb, the Island, the floating chat and the ask bar all follow EV.thinking, so it goes off the moment the answer is in, not after it's been spoken. */
  const think = (on: boolean, at = requestSeq) => {
    // A new request taking over a spinner that's already on says "on" again, so its listeners see on→off.
    const handover = on && thinkingFor.current !== at;
    thinkingFor.current = at;
    if (thinkingNow.current === on && !handover) return;
    thinkingNow.current = on;
    void emit(EV.thinking, on || transcribingNow.current);
  };
  // Quick Touch closed (or its claim expired after a crash): a hands-free
  // conversation listens again, since nothing else restarts a listener the
  // capsule stopped. Stop ends the session first, so this never reopens the
  // mic after Stop. Checked when it fires: a talk-key recording made in the
  // meantime must not be replaced by this one. A reminder speaking or a held
  // dictation restarts no listener when it ends, so those are waited out
  // (up to 2 minutes); a conversation turn resumes listening by itself.
  const resumeTimer = useRef(0);
  const resumeAfterQuickTouch = useRef(() => {
    const tick = (left: number) => {
      if (!session.current.on || !session.current.voice || quickTouchOn.current) return;
      if ((isSpeaking() || holdDictate.current) && left > 0) {
        resumeTimer.current = window.setTimeout(() => tick(left - 1), 500);
        return;
      }
      const idle = !listeningNow.current && !transcribingNow.current && !thinkingNow.current && !isSpeaking();
      if (idle) listenAgain.current();
    };
    window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => tick(240), 300);
  });

  /**
   * What happens after Izuki has answered. Voice sessions listen for your
   * next thing (the silence timer only starts now); typed ones close a few
   * seconds later, unless a voice session is running.
   */
  const afterReply = async (at: number, listeningThrough: boolean) => {
    if (requestSeq !== at || !session.current.on) return;
    if (holdTalk.current) {
      holdTalk.current = false;
      void emit(EV.talkWave, "off");
    }
    // "Hold a key": answered, done — hold it again for the next thing.
    if (keyOnly.current) {
      if (!(await untilQuiet())) return;
      if (requestSeq !== at || !session.current.on || !keyOnly.current) return;
      lingerTimer.current = setTimeout(() => {
        if (requestSeq === at && keyOnly.current) endSession("answered (hold the key to talk again)");
      }, 1500);
      return;
    }
    if (session.current.voice) {
      // Already listening since the request went off — that listen carries on.
      if (listeningThrough && listeningNow.current) return;
      if (!(await untilQuiet())) return;
      if (requestSeq !== at || !session.current.on) return;
      orb("listening");
      listenAgain.current();
      return;
    }
    await untilQuiet();
    if (requestSeq !== at || !session.current.on || session.current.voice) return;
    orb("listening");
    lingerTimer.current = setTimeout(() => {
      if (requestSeq === at && !session.current.voice) endSession("typed request answered");
    }, 4000);
  };

  /**
   * One request — spoken or typed — through the one pipeline. Instant
   * commands first ("bye", "stop", "quit Izuki", "remember…"), then the
   * fast chat lane for plain talk, or the screen agent for anything to see
   * or do.
   */
  /** Teacher mode: on while set; `first` until the first question is explained. */
  const tutor = useRef<{ first: boolean; at: number; save: boolean } | null>(null);
  const handleRequest = async (text: string, from: "voice" | "typed", quickTouchContext?: ObservedContext) => {
    // Teacher mode lapses after a long break, like a lesson ending.
    if (tutor.current && Date.now() - tutor.current.at > TUTOR_FOR_MS) tutor.current = null;
    // Chat shorthand ("wats the ans", "pls open yt") read as plain words —
    // and a bare "answer" / "what's the answer" means the question on screen,
    // not "answer what?".
    // `own`: the person's own words — the only thing local commands ever see.
    // `t`: what the AI is asked, which may be a longer instruction built from
    // them. Matching commands against `t` once turned the Study log off when
    // someone asked "what's the answer" (the built instruction says "Notes").
    const own = expandShortWords(text.trim());
    // "Do it for me" / "Do it on my PC" is one job for the screen agent.
    // The steps inside it can mention a TV or a phone; those words must not
    // hand the job to that device (forcedDoIt in conversation.ts).
    const forced = forcedDoIt(text);
    // While dictating, every word is content for the focused box — never a
    // request to look at the screen. Expanding "answer question 5" here would
    // type the whole instruction into their document.
    const t = dictating || isNoteStudyPrompt(own) || MISSION_ADD.test(own) ? own : answerOnScreen(own);
    if (!t) return;
    // Captured screen data travels through the shared observed-context
    // envelope: it is never concatenated into the person's words, and an
    // ordinary request without it is passed through untouched.
    const screenPrompt = withObservedContext(t, quickTouchContext);
    // "What are you doing?" — the real answer, from the task actually
    // running (never made up). Asked mid-task, it doesn't stop the task.
    if (/^(?:hey\s+(?:nova|izuki)[,\s]*)?(?:what\s+are\s+you\s+(?:doing|up\s+to|working\s+on)|what(?:'s|\s+is)\s+going\s+on|what\s+you\s+doing|status\s+update)[?.!]*$/i.test(t)) {
      // (No new request number: a task already running keeps going.)
      const at = requestSeq;
      const now = await api.doingNow().catch(() => "I'm not sure right now.");
      if (requestSeq !== at) return;
      const idle = now.startsWith("Nothing right now");
      if (!session.current.on) startSession(from === "voice", "speaking");
      // An aside: it has no request number of its own, so it must never be taken as a draft's answer.
      await respond(now, "calm", true, true, undefined, true);
      // Nothing running: the usual end of a reply. A running task still owns
      // the conversation and finishes it itself.
      if (idle) void afterReply(at, false);
      return;
    }
    // Practical mode's turns, said mid-task ("I did it", "do it for me", "let
    // me do this one"): handed to the task, which keeps going. Nothing
    // running: they go on as a normal request.
    if (PRACTICAL_TURN.test(own.trim())) {
      const asked = requestSeq;
      const reply = await api.practicalSay(own).catch(() => null);
      // Stopped, or something newer came in while it answered: say nothing,
      // and never treat the words as a new request either.
      if (requestSeq !== asked) return;
      if (reply) {
        if (!session.current.on) startSession(from === "voice", "speaking");
        await respond(reply, "calm", true, true, undefined, true); // an aside, as above
        return;
      }
    }
    // Classroom requests deliberately keep the pen overlay open until the
    // spoken explanation has finished. That also makes the caller wait, so
    // TeachingCard cannot resume a paused video halfway through a lesson.
    // The instruction now travels inside the observed-context envelope, so it
    // is no longer at the very start of the string.
    const teaching = t.includes("Explain this video frame on my screen.");
    // Anything new cuts Izuki off — like talking over someone.
    stopAllSpeech("a new request", useIzuki.getState().settings.speak_responses);
    const at = ++requestSeq;
    listenErrors.current = 0;

    if (isNoteStudyPrompt(t)) {
      startSession(from === "voice", "thinking");
      think(true);
      remember("user", t);
      try {
        const answer = await api.notesAnswer(t);
        if (requestSeq !== at) return;
        think(false);
        remember("assistant", answer);
        await respond(answer, null, true);
      } catch (e) {
        if (requestSeq !== at) return;
        think(false);
        await respond(failure(e), "sympathetic");
      }
      if (requestSeq === at) void afterReply(at, false);
      return;
    }

    // Talk to type: "type what I say" … "stop typing".
    if (!dictating && DICTATE_START.test(t.trim())) {
      dictating = true;
      dictatedEnd = "";
      startSession(from === "voice", "speaking");
      await respond("Okay — click where you want the words, then talk. I'll type what you say. Say “stop typing” when you're done.", "cheerful");
      void afterReply(at, false);
      return;
    }
    if (dictating) {
      if (DICTATE_STOP.test(t.trim())) {
        dictating = false;
        startSession(from === "voice", "speaking");
        await respond("Done typing.", "cheerful");
        void afterReply(at, false);
        return;
      }
      const words = spokenToTyped(t, dictatedEnd);
      if (words) {
        orb("thinking");
        const ok = await api.typeHere(words).catch(() => false);
        if (ok) dictatedEnd = words;
        else await respond("I couldn't type there — click into a text box and say it again.", "calm");
      }
      orb("listening");
      void afterReply(at, false);
      return;
    }

    // A moving character: "walk to my Chrome" / "go over to Spotify" — it
    // walks there and points (no AI needed).
    const walkTo = t.match(/^(?:hey\s+\w+,?\s+)?(?:can you\s+|please\s+)?(?:walk|go|run|move|head)\s+(?:over\s+)?to\s+(?:my\s+|the\s+)?(.{2,40}?)(?:\s+window|\s+app)?[.!?]?$/i);
    if (walkTo && useIzuki.getState().settings.orb_style.startsWith("buddy:")) {
      const spot = await api.windowSpot(walkTo[1]).catch(() => null);
      if (requestSeq !== at) return; // stopped, or something newer came in
      // "Walk to …" is always for the character; "go to YouTube" is only
      // when that window is open — otherwise it's a normal request (open it).
      const walking = /^(?:hey\s+\w+,?\s+)?(?:can you\s+|please\s+)?(?:walk|run)\b/i.test(t);
      if (spot || walking) {
        startSession(from === "voice", "speaking");
        if (spot) {
          void emit(EV.buddyGoto, { nx: spot[0], ny: spot[1] });
          await respond(`On my way to ${walkTo[1]}!`, "cheerful");
        } else {
          await respond(`I can't see ${walkTo[1]} open right now — want me to open it?`, "calm");
        }
        void afterReply(at, false);
        return;
      }
    }

    // "Turn on air control" / "stop hand control": straight to the setting.
    const airSwitch = t.match(/^(?:please\s+)?(?:(turn|switch|start|stop)\s+(on|off)?\s*(?:the\s+)?(?:air|hand|gesture)\s+controls?(?:\s+(on|off))?|(?:air|hand|gesture)\s+controls?\s+(on|off))[.!]?$/i);
    if (airSwitch) {
      const word = (airSwitch[2] || airSwitch[3] || airSwitch[4] || airSwitch[1] || "").toLowerCase();
      const onNow = word !== "off" && word !== "stop";
      // Asking for it is the explicit re-arm after an emergency stop.
      if (onNow) await api.airArm().catch(() => undefined);
      useIzuki.getState().patchSettings({ air_enabled: onNow });
      startSession(from === "voice", "speaking");
      await respond(onNow ? "Air control's on — wave your hand at the camera." : "Air control's off.", "cheerful");
      void afterReply(at, false);
      return;
    }

    // "Nova, wave" / "dance" / "cheer" / "give me a thumbs up": the character
    // does it (a short spoken line too, so it shows up to do it).
    const move = t.match(/^(?:hey\s+(?:nova|izuki)[,\s]*)?(?:can\s+you\s+|please\s+)?(wave|say\s+hi|say\s+bye|cheer|celebrate|clap|dance|nod|shrug|laugh|facepalm|(?:give\s+me\s+a\s+)?thumbs?\s+up)(?:\s+(?:for\s+me|at\s+me|please))?[.!?]*$/i);
    if (move) {
      const w = move[1].toLowerCase();
      const name = /thumb/.test(w) ? "thumbs" : w === "say hi" ? "wave" : w === "say bye" ? "bye" : w === "celebrate" ? "tada" : w;
      const LINES: Record<string, string> = { wave: "Hey! 👋", bye: "Bye for now! 👋", cheer: "Woo! 🎉", tada: "Ta-da! 🎉", clap: "Yay, well done! 👏", dance: "Let's go! 💃", nod: "Mm-hm.", shrug: "Who knows!", laugh: "Ha! 😄", facepalm: "Oh no… 🤦", thumbs: "👍 You got it!" };
      startSession(from === "voice", "speaking");
      void emit(EV.buddyReact, name);
      await respond(LINES[name] ?? "👍", "cheerful");
      void afterReply(at, false);
      return;
    }

    // Missions (Rest mode): "add to my missions: check my assignments",
    // "start my missions" / "rest mode", "what's on my missions".
    const missionAdd = t.match(MISSION_ADD);
    // Only a clear "start my missions" / "start rest mode" — never a passing "do the mission".
    const missionGo = /^(?:please\s+)?(?:start|run|begin|do)\s+(?:my\s+missions?|the\s+missions|missions)\b|^(?:please\s+)?(?:start|turn\s+on|go\s+into|switch\s+to)\s+rest\s+mode\b/i.test(t);
    if (missionAdd || missionGo) {
      startSession(from === "voice", "speaking");
      let line: string;
      if (missionAdd) {
        const all = await api.missionAdd(missionAdd[1]).catch(() => null);
        const waiting = all ? all.filter((m) => m.state === "waiting").length : 0;
        line = all
          ? `Added. ${waiting} mission${waiting === 1 ? "" : "s"} waiting — say “start my missions” when you head off.`
          : "I couldn't add that one — try again in a moment.";
      } else {
        const started = await api.missionsRun().catch(() => false);
        line = started ? "On it — I'll work through your missions and tell you (and your phone) when they're done. Anything that needs your yes waits for you." : "They're already running.";
      }
      if (requestSeq !== at) return;
      await respond(line, "cheerful");
      void afterReply(at, false);
      return;
    }

    // "Make my pinky pinch take a screenshot", "set air control to precision",
    // "reset my air gestures", "what do my air gestures do": straight to the setting.
    const airVoice = parseAirVoice(t);
    if (airVoice) {
      const st = useIzuki.getState();
      const binds = airBindings(st.settings.air_bindings);
      let line: string;
      if (airVoice.kind === "bind") {
        st.patchSettings({ air_bindings: { ...(st.settings.air_bindings ?? {}), [airVoice.slot]: airVoice.action } });
        line = airVoice.action === "none" ? `Done — ${slotLabel(airVoice.slot).toLowerCase()} does nothing now.` : `Done — ${slotLabel(airVoice.slot).toLowerCase()} now does ${actionLabel(airVoice.action).toLowerCase()}.`;
      } else if (airVoice.kind === "mode") {
        st.patchSettings({ air_mode: airVoice.mode });
        line = `Air control's on ${airVoice.mode} now.`;
      } else if (airVoice.kind === "game") {
        if (airVoice.on) await api.airArm().catch(() => undefined);
        st.patchSettings({ air_game: airVoice.on, ...(airVoice.on ? { air_enabled: true } : {}) });
        line = airVoice.on ? "Game controls on — lean your hand to move, pinch to jump. Make a fist to pause." : "Game controls off — your hand moves the pointer again.";
      } else if (airVoice.kind === "reset") {
        st.patchSettings({ air_bindings: {} });
        line = "Your air gestures are back to normal.";
      } else {
        line = AIR_SLOTS.map((s) => `${s.label}: ${actionLabel(binds[s.id]).toLowerCase()}`).join(". ") + ".";
      }
      startSession(from === "voice", "speaking");
      remember("user", t);
      remember("assistant", line);
      await respond(line, "cheerful");
      void afterReply(at, false);
      return;
    }

    // Air control: you pointed at a box (it's clicked and focused). Plain
    // words go in as said; an ask ("reply that I'm running late") is written
    // for you, straight into the box — never sent.
    if (from === "voice" && airFieldAt && Date.now() - airFieldAt < 20_000) {
      airFieldAt = 0;
      if (AIR_ASK.test(t)) {
        return handleRequest(`${t}\n[The text box under my pointer is already clicked and focused. Write what I asked straight into it — type it only; don't send, submit or press Enter.]`, from);
      }
      startSession(from === "voice", "thinking");
      // Typed as you'd write it: grammar, spelling and punctuation fixed —
      // except short bits, addresses, emails and code, which go in as said.
      // If no brain answers in 4 s, your words go in as heard.
      let typed = spokenToTyped(t, "");
      if (typed.split(/\s+/).length >= 3 && !/[@/\\{}<>]|\.(com|org|net|edu|io)\b|https?:/i.test(typed)) {
        typed = await Promise.race([
          api.polishText(typed).catch(() => typed),
          new Promise<string>((ok) => setTimeout(() => ok(typed), 4000)),
        ]);
        if (requestSeq !== at) return;
      }
      const ok = await api.typeHere(typed).catch(() => false);
      if (requestSeq !== at) return;
      if (!ok) await respond("I couldn't type there — point at the text box again and say it.", "calm");
      else endAfterSpeaking("typed into the pointed-at box");
      return;
    }

    // The TV: "open Netflix on the TV", "turn the TV up" — straight to it,
    // no AI. (Questions about TV — "what's on TV tonight" — go on as usual.)
    // Any request that mentions the TV is for the TV — never the PC. The
    // exception is the explicit Do it button: its steps often mention the TV.
    if (!forced && /\b(?:tv|television|roku)\b/i.test(t) && !/^(?:what|what's|whats|who|when|why|how|is|are|do|does|which|can you see)\b/i.test(t)) {
      startSession(from === "voice", "thinking");
      const said = await api.tvDo(t).catch(failure);
      if (requestSeq !== at) return;
      remember("user", t);
      remember("assistant", said);
      await respond(said, "cheerful");
      void afterReply(at, false);
      return;
    }

    // Choose the device BEFORE any Windows shortcuts or local app commands.
    if (!forced && /\b(?:my|the|this|on|open) (?:phone|iphone|android|mobile)\b/i.test(t)) {
      startSession(from === "voice", "thinking");
      const paired = useIzuki.getState().settings.android_enabled;
      const explicitAndroid = /\bon (?:my|the) android\b/i.test(t) && !/\biphone\b/i.test(t);
      const said = paired && explicitAndroid
        ? await api.androidDo(t).catch(failure)
        : /\biphone\b/i.test(t)
          ? "That's for your iPhone, not this PC. Use a supported Siri Shortcut on your iPhone; I can't unlock it or control every iPhone app."
          : paired
            ? "Do you mean your paired Android phone? Tell me the action, for example ‘open Chrome on my Android’. I haven't changed your PC."
            : "Which phone action do you want? Connect Android in Settings → Phone, or use a supported Siri Shortcut on iPhone. I haven't changed your PC.";
      if (requestSeq !== at) return;
      await respond(said);
      void afterReply(at, false);
      return;
    }

    const local = matchLocalCommand(own);
    if (local) {
      switch (local.kind) {
        case "stop":
          stopEverything("you said stop");
          return;
        case "endConversation":
          startSession(from === "voice", "speaking");
          respond(pick(GOODBYES), "cheerful");
          endAfterSpeaking("you said goodbye");
          return;
        case "quit": {
          stopAllSpeech("quitting");
          void api.cancelTask().catch(() => undefined);
          startSession(from === "voice", "speaking");
          respond("Closing Izuki. Bye!", "cheerful");
          // Let the goodbye be heard (but never wait long), then close for real.
          await Promise.race([untilQuiet(), new Promise((r) => setTimeout(r, 3500))]);
          void api.quitApp();
          return;
        }
        case "mute":
          patchFromAnywhere({ voice_wake_enabled: false });
          startSession(from === "voice", "speaking");
          respond("Okay — I'll stop listening for my name. Turn hands-free back on any time.");
          endAfterSpeaking("muted");
          return;
        default: {
          startSession(from === "voice", "speaking");
          await handleInstant(local);
          void afterReply(at, false);
          return;
        }
      }
    }

    // Everyday commands — "scroll down", "louder", "pause", "next song", "go
    // back", "new tab", "set the volume to 30", "snap left", "lock my pc",
    // "what time is it" — done at once, no AI to wait for or get wrong.
    // Only a coach start from THIS request counts (coach.rs's event).
    coachStarted = false;
    const quick = await api.instantCommand(own).catch(() => null);
    if (requestSeq !== at) return;
    if (quick) {
      // Part of the conversation too, so "and again" / "now the next one" follows on.
      remember("user", t);
      remember("assistant", quick);
      startSession(from === "voice", "speaking");
      await respond(quick, "cheerful");
      // Quiz coach waits for your click, not your voice: no listening after this.
      // (The event and the reply can arrive in either order: the reply's own words count too.)
      if (coachStarted || quick.startsWith("Quiz coach on")) {
        coachStarted = false;
        endAfterSpeaking("quiz coach is waiting for your pick");
        return;
      }
      void afterReply(at, false);
      return;
    }

    // "Research …", "deep search …", "deep dive into …": the real research
    // (many searches, many pages) — by voice and from the orb or character
    // too, not only in the Chat tab.
    const researchQ = researchAsk(t, lastWasResearch);
    if (researchQ) {
      // What Quick Touch captured (the highlighted paragraph) goes as reference
      // data beside the question, not pasted into it. The planner reads it to
      // pick short searches (up to 10 words), like a page shared from the
      // browser panel: "research this" can't be searched without it. Only the
      // selection, and only a real one: the app and window title would replace
      // the paragraph a "continue" should keep, and a figure in the title must
      // not count as evidence.
      const picked = quickTouchContext?.selection?.trim() ? observedBlock({ selection: quickTouchContext.selection }) : "";
      await voiceResearch(researchQ, t, at, from, picked);
      return;
    }
    lastWasResearch = false;

    // Instant skills: "open Notepad", "open YouTube" — through Windows,
    // well under a second, no AI.
    const instant = parseInstant(t);
    if (instant) {
      const said = await runInstant(instant);
      if (requestSeq !== at) return;
      if (said) {
        remember("user", t);
        remember("assistant", said);
        startSession(from === "voice", "speaking");
        await respond(said, "cheerful");
        void afterReply(at, false);
        return;
      }
      // Nothing installed by that name and not a known site: the agent finds it.
    }

    // "Allow" / "no" for a command Izuki just asked about out loud (voice or
    // the orb's chat bar, where there's no Allow button).
    {
      const bare = t.trim().replace(/[.!]+$/, "").toLowerCase();
      const yes = /^(?:allow|allow it|yes,? (?:allow|run|do) it|go ahead|run it|do it|okay,? (?:run|do) it)$/.test(bare);
      const no = /^(?:no|nope|don'?t|do not|cancel|no,? don'?t)(?: (?:it|that|run it|do it))?$/.test(bare);
      if (yes || no) {
        const result = await api.chatAllowLast(yes).catch(() => null);
        // Something newer came in while the command ran: its result isn't said over the new request.
        if (requestSeq !== at) return;
        if (result !== null) {
          remember("user", t);
          startSession(from === "voice", yes ? "thinking" : "speaking");
          if (!yes) {
            remember("assistant", "Okay — I won't.");
            await respond("Okay — I won't.", "calm");
            void afterReply(at, false);
            return;
          }
          // It ran: let Izuki say how it went, in its own words.
          const lane = await talkFast(`[I allowed it. Result:]
${result}`);
          if (requestSeq !== at) return;
          if (lane !== "done") await respond(result.length > 240 ? "Done — that ran." : `Done. ${result}`, "cheerful");
          void afterReply(at, false);
          return;
        }
      }
    }

    // Izuki Notes: "take notes on this", "save this to my notes", "jot this down".
    if (/^(?:please\s+)?(?:take|make|write)\s+(?:some\s+|study\s+)?notes?(?:\s+(?:on|about|from|of)\s+(?:this|that|it|the page|the screen|my screen))?$|^(?:save|add|put)\s+(?:this|that|it)\s+(?:to|in|into)\s+(?:my\s+)?notes$|^jot\s+(?:this|that|it)\s+down$|^note\s+(?:this|that)(?:\s+down)?$/i.test(t.trim().replace(/[.!]+$/, ""))) {
      startSession(from === "voice", "thinking");
      remember("user", t);
      try {
        const note = await api.notesCapture();
        if (requestSeq !== at) return;
        const said = `Saved to your notes: “${note.title}”. Open the Notes tab for flashcards or a quiz.`;
        remember("assistant", said);
        await respond(said, "cheerful");
      } catch (e) {
        if (requestSeq !== at) return;
        await respond(failure(e), "sympathetic");
      }
      void afterReply(at, false);
      return;
    }

    // Teacher mode: on, off, or a turn of the lesson.
    if (TUTOR_STOP.test(t) && tutor.current) {
      tutor.current = null;
      startSession(from === "voice", "speaking");
      remember("user", t);
      remember("assistant", "Teacher mode off.");
      await respond("Okay — teacher mode's off. Nice work today.", "cheerful");
      void afterReply(at, false);
      return;
    }
    // Lessons go to Notes only when asked for ("…and save it to my notes") or
    // with the Study log on — never on Izuki's own say-so.
    if (/^Answer the question on my screen directly\./i.test(t)) tutor.current = null;
    if (TUTOR_START.test(t)) tutor.current = { first: true, at: Date.now(), save: asksToSave(t) || !!useIzuki.getState().settings.study_log };
    const tutoring = tutor.current;
    if (tutoring) tutoring.at = Date.now();

    rememberInPassing(t);
    startSession(from === "voice", "thinking");
    think(true);
    orb("thinking");
    watchThinking(
      at,
      () => thinkingNow.current,
      () => helpPending,
      () => {
        requestSeq++;
        void api.cancelTask().catch(() => undefined);
        cancelChat();
        think(false);
        setVoice({ busy: false });
        const now = requestSeq;
        void respond("Sorry — that got stuck, so I stopped it. Try again, or say it a different way.", "sympathetic", true).then(
          () => void afterReply(now, false)
        );
      }
    );
    setVoice({ lastHeard: t, busy: true });
    // In a voice conversation, keep listening while Izuki thinks and
    // answers — start talking and it stops to hear you.
    const listeningThrough = from === "voice" && listenThrough.current();

    // Their apps (email, calendar, Drive, Slack…): done inside the apps
    // themselves, no screen — read, draft, and send only on a yes.
    const runApps = async (alreadyRemembered: boolean) => {
      if (!alreadyRemembered) remember("user", t);
      try {
        await useIzuki.getState().flushSettings();
        // What Quick Touch captured (the selected email) goes with this one
        // request, still marked as screen data; the kept history holds only
        // the person's own words. Sending still waits for its yes card.
        const history = recentHistory();
        const last = history[history.length - 1];
        if (screenPrompt !== t && last?.role === "user") history[history.length - 1] = { ...last, content: screenPrompt };
        const answer = await api.appsAsk(history);
        if (requestSeq !== at) return;
        think(false);
        // Not linked yet: open the sign-in page right away.
        for (const [, url] of answer.links) void api.openUrl(url).catch(() => undefined);
        const said = sayable(answer.text, "Done.");
        lastAppsAt = Date.now();
        remember("assistant", said);
        await respond(said, null, true);
        void afterReply(at, listeningThrough);
      } catch (e) {
        if (requestSeq !== at) return;
        think(false);
        await respond(failure(e), "sympathetic");
        void afterReply(at, listeningThrough);
      }
    };

    try {
      const appsOn = !!useIzuki.getState().settings.composio_api_key.trim();
      // "Yes, send it" / "change the time to 4" right after an apps answer
      // is about that draft — not a screen task.
      const followUp = Date.now() - lastAppsAt < 3 * 60_000 && t.split(/\s+/).length <= 14 && APPS_FOLLOW_UP.test(t);
      if (!tutoring && appsOn && (needsApps(t) || followUp) && !wantsToWatch(t)) {
        await runApps(false);
        return;
      }
      // Just talking? The fast lane — no screenshot, the voice starts on the
      // first sentence. It hands over if it needs the screen after all.
      if (!tutoring && !needsScreen(t)) {
        // Asked to keep it in the background: say so to the AI, so it checks
        // with its quiet tools instead of handing the job to the screen.
        const quietly = wantsBackground(t) || answersInBackground(t);
        const answered = () => { if (requestSeq === at) think(false, at); };
        let lane = await talkFast(screenPrompt, answered);
        if (lane === "screen" && quietly && requestSeq === at) {
          lane = await talkFast(
            withObservedContext(
              `${t}\n[Do this yourself in the background with [RUN:] / [FIND:] checks and tell me the answer — do NOT hand it to the screen.]`,
              quickTouchContext
            ),
            answered
          );
        }
        if (requestSeq !== at) return;
        if (lane === "end") {
          think(false);
          endAfterSpeaking("goodbye (the AI heard it)");
          return;
        }
        if (lane === "done") {
          think(false);
          return void afterReply(at, listeningThrough);
        }
        if (lane === "cancelled") return;
        if (lane === "apps") {
          await runApps(true);
          return;
        }
        // "screen" / "failed": the full screen path below, working again.
        think(true);
      }

      // The composed request (observed block, then the person's words) goes
      // into history, so a follow-up like "the one before" can still refer to
      // it. Ordinary requests are stored exactly as before.
      remember("user", screenPrompt);
      // The orb already shows that work is under way. Keep the voice free for
      // the actual answer instead of adding a canned interruption.
      try {
        // Flush a just-edited setting (a freshly pasted key) before relying on it.
        await useIzuki.getState().flushSettings();
        if (useIzuki.getState().settings.speak_responses) void holdMicForVoice();
        // Pasted directions ("1. Open Settings 2. Click…"): follow them on screen.
        // With the conversation so far: "find that one" means the one just talked about.
        const task = tutoring ? tutorPrompt(t, tutoring.first) : looksLikeDirections(t) ? directionsTask(t) : t;
        const plan = await api.submitVoiceCommand(withObservedContext(task, quickTouchContext), recentHistory());
        if (tutoring) {
          tutoring.first = false;
          // Kept in today's lesson notes only when asked (or the Study log is on).
          if (tutoring.save && plan.summary?.trim()) void api.notesLesson(plan.summary).catch(() => undefined);
        }
        if (requestSeq !== at) return; // stopped, or you've moved on — don't answer over you
        think(false);
        if (plan.remember?.length) void emit(EV.memoryChanged);
        const said = sayable(plan.summary, plan.steps.length ? "Done." : "I couldn't find anything to do for that.");
        remember("assistant", said);
        await respond(said, plan.mood, true);
        if (teaching) {
          // respond awaits cloud/local playback; Windows marks its queued
          // utterance as speaking synchronously. Don't wait six extra seconds
          // for an already-finished voice to start again before resuming video.
          if (useIzuki.getState().settings.speak_responses) await untilQuiet();
          if (requestSeq === at) {
            void emit(EV.penClear);
            await api.closeOverlay().catch(() => undefined);
          }
        } else {
          clearInkLater(at, plan);
        }
        void afterReply(at, listeningThrough);
      } catch (e) {
        console.error(e);
        if (requestSeq !== at) return;
        think(false);
        // A failure is said, and the conversation goes on — it doesn't end it.
        await respond(failure(e), "sympathetic");
        void afterReply(at, listeningThrough);
      }
    } finally {
      // A newer request owns the flag now: clearing it here hid its spinner.
      if (thinkingFor.current === at) think(false, at);
      setVoice({ busy: false });
    }
  };

  /** A Ctrl+D / draw-overlay request — the same session, the same orb. */
  /** The ink belongs to the answer: it goes a little after the answer's been
   *  said, instead of staying on the screen until the next task. */
  const clearInkLater = (at: number, plan: { steps: { action: string }[] }) => {
    if (!plan.steps.some((s) => s.action === "draw")) return;
    void (async () => {
      if (useIzuki.getState().settings.speak_responses) await untilQuiet();
      await new Promise((r) => setTimeout(r, 8000));
      if (requestSeq === at) void emit(EV.penClear);
    })();
  };

  const handleDraw = async (payload: DrawSession) => {
    stopAllSpeech("a new request", useIzuki.getState().settings.speak_responses);
    const at = ++requestSeq;
    startSession(false, "thinking");
    think(true);
    orb("thinking");
    try {
      const plan = await api.submitDraw(payload);
      if (requestSeq !== at) return;
      think(false);
      if (plan.remember?.length) void emit(EV.memoryChanged);
      // A plan read straight off the marks by geometry has nothing to say.
      if (plan.summary && plan.provider !== "local") await respond(sayable(plan.summary, "Done."), plan.mood, true);
      clearInkLater(at, plan);
      void afterReply(at, false);
    } catch (e) {
      if (requestSeq !== at) return;
      think(false);
      await respond(failure(e), "sympathetic");
      void afterReply(at, false);
    } finally {
      if (thinkingFor.current === at) think(false, at);
    }
  };

  // The module-level door (typed chat from anywhere) uses this.
  runRequest = handleRequest;

  // Work showing up (a status line, words streaming in) is progress — the
  // thinking watchdog only steps in when nothing at all is happening.
  useEffect(() => {
    const bump = () => {
      lastProgressAt = Date.now();
    };
    const offs = [on(EV.status, bump), on(EV.chatDelta, bump), on(EV.say, bump)];
    return () => offs.forEach((o) => void o.then((f) => f()));
  }, []);

  /**
   * Put dictated words into whatever box the user is in.
   *
   * Tidied first when the setting is on — except short fragments, addresses,
   * emails, paths and code, where "fixing" the words would wreck them. If no
   * brain answers within four seconds the words go in exactly as heard:
   * waiting longer for better punctuation is worse than typing it now.
   */
  const typeDictated = async (heard: string) => {
    const said = heard.trim();
    if (!said) return;
    let text = spokenToTyped(said, "");
    const delicate = /[@/\\{}<>]|\.(com|org|net|edu|io)\b|https?:/i.test(text);
    if (useIzuki.getState().settings.dictate_tidy !== false && text.split(/\s+/).length >= 3 && !delicate) {
      text = await Promise.race([
        api.polishText(text).catch(() => text),
        new Promise<string>((ok) => setTimeout(() => ok(text), 4000)),
      ]);
    }
    const ok = await api.typeHere(text).catch(() => false);
    if (!ok) showCaption("I couldn't type there — click into the box and hold the key again.", false);
  };

  // ---- listening ----------------------------------------------------------
  const {
    start: startPushToTalk,
    stop: finishPushToTalk,
    cancel: cancelDictation,
    listening: ptTListening,
    transcribing,
    error: pttError,
  } = useDictation(
    (heard) => {
      listenErrors.current = 0;
      // Dictation: type it where they already are. Never a question, never
      // sent, and never through handleRequest.
      if (holdDictate.current) {
        holdDictate.current = false;
        void emit(EV.talkWave, "off");
        words.final(heard);
        void typeDictated(heard);
        return;
      }
      // Answering Izuki's own question ("which account?") out loud — it goes
      // to the task that's waiting, not in as a new request.
      if (helpPending && !isEcho(heard)) {
        helpPending = false;
        words.final(heard);
        void api.answerHelp({ marks: [], prompt: heard, desktop: { x: 0, y: 0, w: 0, h: 0 }, createdAt: Date.now() });
        orb("thinking");
        return;
      }
      // Izuki's own voice coming back through the mic: not you. Keep listening.
      if (isEcho(heard)) {
        void api.log(`speech: ignored my own voice: "${heard.slice(0, 60)}"`);
        words.clear();
        if (session.current.on && session.current.voice) listenAgain.current();
        return;
      }
      // "Hey Nova, what's the time?" said while it's already listening: the
      // wake word isn't part of the question.
      const text = dropWakeWord(heard);
      const prefix = pendingPrefix.current;
      pendingPrefix.current = "";
      const full = prefix ? `${prefix} ${text}` : text;
      words.final(full);
      void handleRequest(full, "voice");
    },
    {
      // Your voice moves the orb — Izuki's own voice does while it talks.
      onLevel: (level) => {
        if (!isSpeaking()) void emit(EV.voiceLevel, level);
      },
      // Start reading the screen the moment you start talking.
      onSpeech: () => {
        void api.prefetchScreen();
        words.partial(pendingPrefix.current || "…");
      },
      onPartialText: (text) => {
        if (isEcho(text)) return;
        const prefix = pendingPrefix.current;
        const said = dropWakeWord(text);
        words.partial(prefix ? `${prefix} ${said}` : said);
      },
      // Only real silence on your turn ends a conversation. A cough, noise,
      // or words that couldn't be made out just mean "keep listening".
      onNothing: (why) => {
        // Nothing to act on: its half-heard words must not stay up as if heard.
        words.drop();
        if (holdTalk.current) {
          physicalTalk.current = false;
          endSession(why === "error" ? "hold-to-talk failed" : "nothing spoken while the key was held");
          return;
        }
        if (!session.current.on || !session.current.voice) return;
        // "Hold a key": nothing heard while you held it — that's the turn.
        if (keyOnly.current && !pendingPrefix.current) {
          if (!thinkingNow.current && !isSpeaking()) endSession("nothing heard while the key was held");
          return;
        }
        const prefix = pendingPrefix.current;
        if (prefix) {
          pendingPrefix.current = "";
          words.final(prefix);
          void handleRequest(prefix, "voice");
          return;
        }
        if (why === "silence") {
          if (helpPending || thinkingNow.current || isSpeaking()) return void listenAgain.current();
          chime(false);
          endSession("quiet for the whole follow-up time");
          return;
        }
        if (why === "error" && ++listenErrors.current >= 3) {
          showCaption("I can't hear you right now — check the microphone in Talk to Izuki.", false);
          endSession("the microphone keeps failing");
          return;
        }
        // Unclear, cancelled (mic switched) or a one-off error: listen again,
        // unless something else already is.
        setTimeout(() => {
          if (session.current.on && session.current.voice && !listeningNow.current) {
            if (!thinkingNow.current && !isSpeaking()) orb("listening");
            listenAgain.current();
          }
        }, 250);
      },
    }
  );
  listeningNow.current = ptTListening;
  transcribingNow.current = transcribing;
  cancelListen.current = cancelDictation;

  listenAgain.current = () => {
    // The Quick Touch capsule has the microphone: one listener at a time.
    if (!session.current.on || !session.current.voice || keyOnly.current || quickTouchOn.current) return;
    startPushToTalk({ noSpeechMs: followUpMs() });
  };
  listenThrough.current = () => {
    const s = useIzuki.getState().settings;
    if (!s.barge_in || !session.current.on || !session.current.voice || keyOnly.current || quickTouchOn.current) return false;
    startPushToTalk({
      noSpeechMs: followUpMs(),
      cutIn: {
        busy: () => thinkingNow.current || isSpeaking(),
        // The Windows voice through speakers leaks into a desk/laptop mic and
        // the echo canceller can't remove it — only a headset can cut in then.
        allowed: () => micIsHeadset() || !systemIsSpeaking(),
        onCutIn: () => {
          void api.log("speech: you cut in — Izuki stops and listens");
          stopAllSpeech("you cut in", true);
          orb("listening");
        },
      },
    });
    return true;
  };
  // Keep the mic open while Izuki talks only when talking over it is on.
  const bargeIn = useIzuki((s) => s.settings.barge_in);
  useEffect(() => {
    setKeepMicWhileTalking(bargeIn);
  }, [bargeIn]);

  // Your turn: the orb says so (a listen that runs through Izuki's answer
  // leaves it on "Thinking…"/speaking until then).
  useEffect(() => {
    if (ptTListening && session.current.on && !thinkingNow.current && !isSpeaking()) orb("listening");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ptTListening]);

  // Between "you stopped talking" and "the model has it".
  useEffect(() => {
    if (transcribing) orb("thinking");
    // Transcribing finished with no request (background sound, a TV, a
    // cough): back to listening. The orb used to stay on "thinking" forever
    // here in hands-free mode — "it keeps loading for no reason".
    else if (!thinkingNow.current && session.current.on && !isSpeaking() && ptTListening) orb("listening");
    void emit(EV.thinking, transcribing || thinkingNow.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcribing]);

  // ---- the wake word ---------------------------------------------------------
  // "Hey Nova": the orb comes up, Izuki says "Mhm?" and listens. One
  // detection, one session — it only listens when no session is on (during
  // one you just talk), and rests for a moment after one ends.
  const onWake = () => {
    if (session.current.on) return;
    // A linked TV or phone heard "Hey Nova" first — it answers, not this PC.
    if (Date.now() < wakeHeardElsewhereUntil) {
      void api.log("wake: heard here too, but a linked device already answered");
      return;
    }
    stopAllSpeech("you said the wake word");
    // Both modes that include Hey Nova open the compact capsule: one phrase,
    // one microphone, and no second full-orb session behind it.
    const activation = useIzuki.getState().settings.quick_touch_activation;
    if (activation === "hey" || activation === "manual_hey") {
      void api.quickTouchWake().catch(() => undefined);
      return;
    }
    void api.prefetchScreen();
    startSession(true, "listening");
    const at = interruptions;
    const said = respond(pick(GREETINGS), "cheerful", false, true, undefined, true).then(() => untilQuiet());
    // Listen right after "Mhm?" — but never wait on it: if the voice is slow,
    // listening starts anyway.
    void Promise.race([said, new Promise<boolean>((r) => setTimeout(() => r(true), 2500))]).then((ok) => {
      if (ok && interruptions === at && session.current.on) {
        orb("listening");
        listenAgain.current();
      }
    });
  };

  // The core lets go of Esc after 3 minutes with no word from here (a
  // forgotten "done"); a long task or conversation says "still going" once a
  // minute so Esc keeps working the whole time the orb is up.
  useEffect(() => {
    if (!sessionOn) return;
    const t = setInterval(() => void api.setBusy(true).catch(() => undefined), 60_000);
    return () => clearInterval(t);
  }, [sessionOn]);

  const wakeActive = enabled && !sessionOn && !wakeNap && !ptTListening && !transcribing && !quickTouchActive;
  const [customWake, setCustomWake] = useState<string[]>([]);
  useEffect(() => {
    const off = on<boolean>(EV.quickTouchActive, (active) => {
      const was = quickTouchOn.current;
      quickTouchOn.current = !!active;
      // The capsule takes the microphone, as the talk key and the wake word
      // do: Izuki stops talking (the capsule must never record its voice) and
      // a follow-up listen or its pending transcription here stops (one
      // utterance is never sent by both). Only on opening: the open capsule
      // repeats "active" every minute, and that must not cut its own answer.
      // A held dictation stops too (the dictate key is ignored while the
      // capsule is open): one listener, whichever started first.
      if (active && !was) {
        stopAllSpeech("Quick Touch took the microphone");
        if (holdDictate.current) {
          holdDictate.current = false;
          void emit(EV.talkWave, "off");
        }
        cancelListen.current?.();
      }
      if (!active) resumeAfterQuickTouch.current();
      setQuickTouchActive(!!active);
      if (active) setQuickTouchBeat((n) => n + 1);
    });
    return () => {
      window.clearTimeout(resumeTimer.current);
      void off.then((stop) => stop());
    };
  }, []);

  // A capsule that was hidden by Stop, a reload or a crash must not wedge the
  // wake detector off forever.
  useEffect(() => {
    if (!quickTouchActive) return;
    const timer = window.setTimeout(() => {
      quickTouchOn.current = false;
      setQuickTouchActive(false);
      resumeAfterQuickTouch.current();
    }, 180_000);
    return () => window.clearTimeout(timer);
  }, [quickTouchActive, quickTouchBeat]);

  useEffect(() => {
    const load = () => void api.listWakewords().then(setCustomWake).catch(() => undefined);
    load();
    const off = on<void>(EV.wakewordsChanged, load);
    return () => void off.then((f) => f());
  }, []);
  const wakeSensitivity = useIzuki((st) => st.settings.wake_sensitivity) ?? "normal";
  // Loaded while hands-free is on; only *listening* while no session is on.
  const wakeWords = useWakeEngine(
    wakeActive,
    customWake,
    () => onWake(),
    enabled,
    WAKE_THRESHOLD[wakeSensitivity] ?? WAKE_THRESHOLD.normal
  );

  // For the "Talk to Izuki" status line: listening for the wake word, in a
  // conversation, or missing a wake word altogether.
  useEffect(() => {
    setVoice({
      active: wakeWords.length > 0 || sessionOn,
      heard: false,
      error: enabled && customWake.length === 0 ? "no-wake-word" : null,
    });
  }, [wakeWords.length, sessionOn, enabled, customWake.length, setVoice]);

  // Say why nothing happened — caption only, no voice over your next try.
  useEffect(() => {
    if (pttError) showCaption(pttError, false);
  }, [pttError]);

  // ---- hold to dictate ------------------------------------------------------
  //
  // Hold the dictate key anywhere and talk: what you say is typed into
  // whatever box you were already in — an email, a chat, a comment — tidied
  // on the way (fillers and false starts out, punctuation in). Nothing is
  // sent and nothing is submitted; it only types.
  //
  // It shares the one microphone with everything else (two open mics flip a
  // Bluetooth headset into call quality), and `dictating` tells the shared
  // callback to type the words instead of asking Izuki about them.
  useEffect(() => {
    const offStart = on<void>(EV.dictate, () => {
      // The Quick Touch capsule has the microphone: one listener at a time,
      // or one utterance is both typed here and sent from the capsule.
      if (holdDictate.current || listeningNow.current || quickTouchOn.current) return;
      holdDictate.current = true;
      // The same little waveform the talk key shows, under the mouse — and
      // no orb, because this isn't a conversation.
      void emit(EV.talkWave, "listening");
      startPushToTalk({ noSpeechMs: 8000 });
    });
    const offEnd = on<void>(EV.dictateRelease, () => {
      if (!holdDictate.current) return;
      void emit(EV.talkWave, "loading");
      finishPushToTalk();
    });
    return () => {
      void offStart.then((f) => f());
      void offEnd.then((f) => f());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startPushToTalk, finishPushToTalk]);

  // ---- the talk hotkey -----------------------------------------------------
  const physicalTalk = useRef(false);
  useEffect(() => {
    // Release can arrive before React has rendered the listening state.
    const off = on<void>(EV.pushToTalkRelease, () => {
      if (physicalTalk.current) {
        physicalTalk.current = false;
        if (!session.current.on || !holdTalk.current) return;
        // Let go: the waveform turns into "thinking" dots until the answer.
        void emit(EV.talkWave, "loading");
        finishPushToTalk();
      }
    });
    return () => void off.then((f) => f());
  }, [finishPushToTalk]);

  // Air control: you pointed at a box and held still — it's clicked; now
  // listen, and what you say goes in it (handleRequest).
  useEffect(() => {
    const off = on<void>(EV.airSay, () => {
      const at = (airFieldAt = Date.now());
      if (!listeningNow.current) void emit(EV.pushToTalk);
      // Nothing said (the listen gave up): later requests aren't for the box.
      setTimeout(() => {
        if (airFieldAt === at && !listeningNow.current) airFieldAt = 0;
      }, 9500);
    });
    return () => void off.then((f) => f());
  }, []);

  useEffect(() => {
    // 🤙 in the air: start listening (if not already) — say it straight away.
    const offCall = on<void>(EV.airCall, () => {
      if (listeningNow.current) return;
      void api.log("air call: listening").catch(() => undefined);
      void emit(EV.pushToTalk);
    });
    const off = on<{ mode?: string } | null>(EV.pushToTalk, (payload) => {
      const held = payload?.mode === "hold";
      // The talk key takes over from an open Quick Touch capsule: it closes
      // without sending what it heard, so one utterance is sent once.
      if (quickTouchOn.current) {
        quickTouchOn.current = false;
        void emit(EV.quickTouch, { phase: "cancel", source: "talk_key", x: 0, y: 0 });
      }
      // A press while listening in a conversation means "I'm done". But a
      // listen left running with no conversation open (stuck) used to turn
      // every press into "done" — nothing happened, no orb, no waveform.
      if (!held && listeningNow.current && session.current.on) {
        void api.log("talk key: finishing the listen").catch(() => undefined);
        finishPushToTalk();
        return;
      }
      if (listeningNow.current) {
        void api.log("talk key: a listen was left running — starting fresh").catch(() => undefined);
        cancelListen.current?.();
      } else void api.log("talk key: listening").catch(() => undefined);
      // The key means "my turn": it cuts Izuki off.
      const wasTalking = isSpeaking();
      stopAllSpeech("you pressed the talk key");
      // Cancel pending transcription too: an older recording cannot answer
      // over a newly held key. Air/click actions retain pause-to-send.
      cancelDictation();
      physicalTalk.current = held;
      if (!wasTalking) chime();
      startSession(true, "listening", false);
      // (After startSession: a new session starts with it cleared.)
      keyOnly.current = !useIzuki.getState().settings.voice_wake_enabled;
      // The first listen gives up after a few seconds of nothing (you pressed
      // it by accident); follow-ups wait as long as the setting says.
      startPushToTalk({ noSpeechMs: held ? 60_000 : 8000, hold: held });
    });
    return () => {
      void off.then((f) => f());
      void offCall.then((f) => f());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startPushToTalk, finishPushToTalk]);

  // ---- everything else that talks to the engine ------------------------------
  useEffect(() => {
    const offs = [
      // Lines to say: the overlay's, and "what I'm doing" while a task runs.
      // A "doing this…" line still waiting when a newer one arrives is old
      // news: only the newest is said (never cutting the one being said).
      on<SayPayload | string>(EV.say, (p) => {
        const line = typeof p === "string" ? { text: p } : p;
        const mine = ++sayLines;
        const stale = line.quick ? () => mine !== sayLines : undefined;
        void respond(line.text, line.mood, line.reply, line.quick, stale, true);
      }),
      on<Partial<Settings>>(EV.patchSettings, (patch) => useIzuki.getState().patchSettings(patch)),
      on<string>("izuki://wake-elsewhere", () => {
        wakeHeardElsewhereUntil = Date.now() + 8000;
      }),
      // Buddy mode: something worth saying, unasked — the orb comes up, says
      // it, and listens for a reply ("read it to me", "close it"). Never over
      // the user mid-conversation: it waits for a quiet moment.
      on<{ text: string; urgent: boolean }>(EV.buddy, (b) => {
        const began = Date.now();
        const tryNow = () => {
          const busyNow = thinkingNow.current || isSpeaking() || listeningNow.current;
          if (busyNow && !b.urgent) {
            if (Date.now() - began < 120_000) setTimeout(tryNow, 4000);
            return;
          }
          const at = ++requestSeq;
          chime();
          startSession(true, "speaking");
          remember("assistant", b.text);
          void respond(b.text, b.urgent ? "serious" : "calm", true, false, undefined, true).then(() => afterReply(at, false));
        };
        tryNow();
      }),
      // Typed in the overlay's chat.
      on<{ id: number; text: string; context?: ObservedContext }>(EV.runChat, (m) => {
        const from = Date.now();
        const before = requestSeq;
        void handleRequest(m.text, "typed", m.context).finally(() => {
          // Only the Stage's draft keeps its answer, until Done.
          if (useIzuki.getState().draftAsk?.id === m.id)
            useIzuki.setState({ chatAnswer: { id: m.id, text: draftAnswer(useIzuki.getState().lastSaid, from, before, requestSeq) } });
          void emit(EV.chatDone, { id: m.id });
        });
      }),
      // Ctrl+D / the draw overlay.
      on<DrawSession>(EV.runDraw, (payload) => void handleDraw(payload)),
      on<void>(EV.prepareVoice, () => {
        if (useIzuki.getState().settings.speak_responses) void holdMicForVoice();
      }),
      on<string>(EV.helpAsk, (question) => {
        helpPending = true;
        if (!session.current.on) startSession(false, "speaking");
        respond(question, "curious", true, true, undefined, true);
      }),
      on<void>(EV.helpDone, () => {
        helpPending = false;
      }),
      // The stop hotkey, Esc, the tray's Stop, the orb's ✕.
      on<void>(EV.stopSpeaking, () => stopEverything("stop was pressed")),
    ];
    return () => offs.forEach((o) => void o.then((f) => f()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- the orb follows Izuki's voice --------------------------------------------
  useEffect(() => {
    let meter: ReturnType<typeof setInterval> | null = null;
    let duckHeartbeat: ReturnType<typeof setInterval> | null = null;
    let restoreMedia: ReturnType<typeof setTimeout> | null = null;
    const update = () => {
      const talking = naturalSpeaking() || systemIsSpeaking();
      if (restoreMedia) clearTimeout(restoreMedia);
      if (duckHeartbeat) clearInterval(duckHeartbeat);
      restoreMedia = null; duckHeartbeat = null;
      if (talking) {
        void api.duckAudio(true, "speaking").catch(() => undefined);
        duckHeartbeat = setInterval(() => void api.duckAudio(true, "speaking").catch(() => undefined), 10_000);
      } else {
        // Bridge short gaps between streamed sentences without volume pumping.
        restoreMedia = setTimeout(() => void api.duckAudio(false, "speaking").catch(() => undefined), 650);
      }
      void emit(EV.speaking, talking);
      if (talking) orb("speaking");
      else if (thinkingNow.current) orb("thinking");
      else if (listeningNow.current) orb("listening");
      if (meter) clearInterval(meter);
      meter = null;
      if (talking) {
        // The natural voice is measured; the Windows voice plays outside the
        // page, so it gets a stand-in that pulses with each word.
        meter = setInterval(() => {
          noteStillSaying();
          void emit(EV.voiceLevel, naturalSpeaking() ? naturalOutputLevel() : systemVoiceLevel());
        }, 60);
      }
    };
    const offs = [onNaturalSpeaking(update), onSystemSpeaking(update)];
    return () => {
      offs.forEach((o) => o());
      if (meter) clearInterval(meter);
      if (duckHeartbeat) clearInterval(duckHeartbeat);
      if (restoreMedia) clearTimeout(restoreMedia);
      void api.duckAudio(false, "speaking").catch(() => undefined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Developer self-test (IZUKI_SELFTEST=1): real requests through the real
  // session, logging what happened, so behaviour can be checked end to end
  // without anyone talking to it. Never on for users.
  const selftestReady = useIzuki((st) => st.settingsLoaded);
  useEffect(() => {
    if (!selftestReady) return;
    void api.selftestEnabled().then(async (mode) => {
      if (!mode) return;
      const log = (m: string) => void api.log(`selftest: ${m}`);
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
      const s = () => (session.current.on ? (session.current.voice ? "on(voice)" : "on(typed)") : "off");
      await wait(9000);
      if (mode === "esc") {
        // The orb listening (no AI involved): Esc from outside closes it.
        startSession(true, "listening");
        listenAgain.current();
        await wait(1500);
        log("waiting for Esc");
        const at = Date.now();
        while (session.current.on && Date.now() - at < 30000) await wait(50);
        log(`listening orb Esc -> session ${s()} (want off) after ${Date.now() - at} ms, listening ${listeningNow.current} (want false)`);
        log("done");
        return;
      }
      if (mode === "draw") {
        // A drawing with words runs the full task loop; a real Esc pressed
        // from outside mid-task must end it with no more hand moves and no
        // late answer.
        let handMoves = 0;
        const offHand = on(EV.hand, () => void handMoves++);
        const box = { x: 40, y: 40, w: 900, h: 600 };
        const t0 = Date.now();
        const task = handleDraw({
          marks: [{ id: "st1", kind: "box", rect: box, points: [], intent: "auto", order: 1 }],
          prompt: "point at each thing inside this box one by one, and say what each one is",
          desktop: { x: 0, y: 0, w: window.screen.width, h: window.screen.height },
          createdAt: Date.now(),
        });
        await wait(2500);
        log("waiting for Esc");
        const escAt = Date.now();
        while (session.current.on && Date.now() - escAt < 30000) await wait(100);
        const stoppedIn = Date.now() - escAt;
        const movesAtStop = handMoves;
        await task;
        await wait(15000);
        log(
          `draw task Esc -> session ${s()} (want off) after ${stoppedIn} ms, hand moves after stop ${handMoves - movesAtStop} (want 0), speaking ${isSpeaking()} (want false), task took ${Date.now() - t0} ms`
        );
        void offHand.then((f) => f());
        log("done");
        return;
      }
      if (mode === "agent") {
        // The instant path (no AI), then a real multi-step task using the skills.
        let t0 = Date.now();
        await handleRequest("open Notepad", "typed");
        log(`instant "open Notepad" -> ${Date.now() - t0} ms`);
        await wait(3000);
        log("closing notepad");
        await wait(4000);
        t0 = Date.now();
        await handleRequest("open Notepad and type: hello from Izuki", "typed");
        log(`agent "open Notepad and type…" -> ${Date.now() - t0} ms`);
        await wait(6000);
        log("closing notepad");
        await wait(4000);
        log("done");
        return;
      }
      log("start");
      let t = Date.now();
      await handleRequest("hi", "typed");
      log(`typed hi -> answered in ${Date.now() - t} ms, session ${s()} (want on)`);
      await wait(9000);
      log(`typed session after its answer + linger: ${s()} (want off)`);
      t = Date.now();
      await handleRequest("what is two plus two? answer in five words", "typed");
      log(`typed question -> answered in ${Date.now() - t} ms, session ${s()}`);
      await handleRequest("okay, bye Nova.", "typed");
      await wait(4000);
      log(`typed "okay, bye Nova." -> session ${s()} (want off)`);
      startSession(true, "listening");
      t = Date.now();
      await handleRequest("tell me a fun fact about the moon in one sentence", "voice");
      await wait(1500);
      log(`voice question -> ${Date.now() - t} ms, session ${s()} (want on(voice)), listening ${listeningNow.current} (want true)`);
      await handleRequest("that's all, thanks", "voice");
      await wait(4000);
      log(`voice "that's all, thanks" -> session ${s()} (want off), listening ${listeningNow.current} (want false)`);
      t = Date.now();
      await handleRequest("what app is in front on my screen? answer in one short sentence, don't click anything", "typed");
      log(`screen question -> answered in ${Date.now() - t} ms`);
      await wait(16000);
      log(`after screen answer + linger: ${s()} (want off)`);
      const before = requestSeq;
      const task = handleRequest("what's on my screen right now? describe it briefly", "typed");
      await wait(1500);
      stopEverything("selftest stop");
      await task;
      await wait(3000);
      log(`stop mid-task -> session ${s()} (want off), answer dropped ${requestSeq > before + 1} (want true), speaking ${isSpeaking()} (want false)`);
      await wait(3000);
      // Esc while busy: the tester presses Esc from outside once it sees this line.
      const escTask = handleRequest("describe everything on my screen in detail, don't click anything", "typed");
      await wait(800);
      log("waiting for Esc");
      const escAt = Date.now();
      while (session.current.on && Date.now() - escAt < 25000) await wait(200);
      await escTask;
      log(`Esc -> session ${s()} (want off) after ${Date.now() - escAt} ms, speaking ${isSpeaking()} (want false)`);
      await wait(3000);
      // The stop hotkey (Ctrl+Shift+Q) while busy, pressed from outside the same way.
      const qTask = handleRequest("describe everything on my screen in detail again, don't click anything", "typed");
      await wait(800);
      log("waiting for the stop key");
      const qAt = Date.now();
      while (session.current.on && Date.now() - qAt < 25000) await wait(200);
      await qTask;
      log(`stop key -> session ${s()} (want off) after ${Date.now() - qAt} ms, speaking ${isSpeaking()} (want false)`);
      await wait(3000);
      log("quitting now (want the app to close)");
      await handleRequest("quit Izuki", "typed");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selftestReady]);

  // Fetch the voice and the ears in the background as soon as possible, so
  // the first request doesn't wait on a one-time download.
  const voiceEngine = useIzuki((s) => s.settings.voice_engine);
  const persona = useIzuki((s) => `${s.settings.persona}|${s.settings.persona_voice}|${s.settings.voice_rate}|${s.settings.voice_pitch}`);
  const settingsLoaded = useIzuki((s) => s.settingsLoaded);
  useEffect(() => {
    if (!settingsLoaded || voiceEngine !== "edge") return;
    // The natural voice needs no model on this PC — just have the short
    // lines ("Mhm?", "On it.") made once, so they play the instant they're
    // needed (the backend keeps them).
    let cancelled = false;
    void (async () => {
      await new Promise((r) => setTimeout(r, 1500));
      for (const line of GREETINGS) {
        if (cancelled) return;
        await api.speakCloud("edge", line, null).catch(() => undefined);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [settingsLoaded, voiceEngine, persona]);
  useEffect(() => {
    if (!settingsLoaded) return;
    if (voiceEngine === "edge") {
      // The offline voice only matters as a fallback here; loading its model
      // at start cost seconds of CPU on slower laptops. It loads on demand.
      void preloadSpeechInput().catch(() => undefined);
      pickMicAhead();
      return;
    }
    // The saved short lines ("Mhm?", "Okay!") first — they're tiny, need no
    // model, and make the very first wake-word answer instant.
    if (voiceEngine !== "system") {
      void prepareLines([...GREETINGS, ...GOODBYES], useIzuki.getState().settings.voice_name);
    }
    // On a PC known to be too slow for the natural voice (remembered from
    // last time), skip loading its model — it only slowed the start down.
    const voice =
      voiceEngine !== "system" && !naturalVoiceTooSlow()
        ? preloadNaturalVoice(useIzuki.getState().settings.voice_name)
            .then(() => undefined)
            .catch((e) => console.warn("natural voice unavailable:", e))
        : Promise.resolve();
    void voice.finally(() => {
      void preloadSpeechInput()
        .catch(() => undefined)
        .finally(() => {
          pickMicAhead();
          if (voiceEngine !== "system") {
            void prepareLines([...GREETINGS, ...GOODBYES], useIzuki.getState().settings.voice_name);
          }
        });
    });
  }, [settingsLoaded, voiceEngine]);

  return null;
}

/** Do an instant skill; the line to say, or null if it couldn't (the agent takes over). */
async function runInstant(i: Instant): Promise<string | null> {
  const name = i.name.charAt(0).toUpperCase() + i.name.slice(1);
  if (i.kind === "play") {
    try {
      const title = await api.playYoutube(i.name);
      void api.log(`instant: youtube "${i.name}" -> ${title ?? "results only"}`);
      return title ? `Playing ${title}.` : `Here's ${i.name} on YouTube — pick the one you want.`;
    } catch {
      return null; // the agent tries it the long way
    }
  }
  if (i.kind === "app") {
    try {
      await api.openApp(i.name);
      void api.log(`instant: opened app "${i.name}"`);
      return `Opening ${name}.`;
    } catch {
      /* not installed — maybe it's a website */
    }
  }
  if (i.url) {
    try {
      await api.openUrl(i.url);
      void api.log(`instant: opened ${i.url}`);
      return `Opening ${name}.`;
    } catch {
      return null;
    }
  }
  return null;
}

/** Instant commands that answer in one line and change a setting or window. */
async function handleInstant(local: LocalCommand) {
  if (await handleMemoryCommand(local)) return;
  switch (local.kind) {
    case "greeting":
      await respond(pick(GREETINGS), "cheerful", false, true);
      return;
    case "hide":
      await respond("Hiding.");
      void hideConfigWindow();
      return;
    case "show":
      await respond("I'm here.");
      void api.showConfig();
      return;
    case "chat":
      await respond("Go ahead, type it.");
      patchFromAnywhere({ chat_mode: true });
      void emit(EV.openFloatingChat);
      return;
    case "resetChat":
      await respond("Chat's back in the corner.");
      void emit(EV.resetFloating);
      return;
  }
}

/** Set by the mounted `VoiceEngine` — the one pipeline for every request. */
let runRequest: (text: string, from: "voice" | "typed", context?: ObservedContext) => Promise<void> = async () => {};

/**
 * Send a typed chat line through the exact same pipeline a spoken one uses.
 *
 * Resolves true once something has handled it. False means the overlay handed
 * the line to the config panel and nothing ever answered — the chat must show
 * that and let the message be sent again, rather than spin forever.
 */
export async function sendChatCommand(text: string, context?: ObservedContext): Promise<boolean> {
  const t = text.trim();
  if (!t) return false;
  // Typed in the overlay's floating chat: the voice, the mic and the real
  // settings all live in the config panel — hand the message over and wait
  // for it to be handled, so there's exactly one place this logic runs.
  if (!useIzuki.getState().settingsLoaded) {
    const id = Date.now() + Math.random();
    let handled = false;
    await new Promise<void>((resolve) => {
      const timer = setTimeout(done, 180_000);
      const off = on<{ id: number }>(EV.chatDone, (d) => {
        if (d.id !== id) return;
        handled = true;
        done();
      });
      function done() {
        clearTimeout(timer);
        void off.then((f) => f());
        resolve();
      }
      void off.then(() => emit(EV.runChat, { id, text: t, context }));
    });
    return handled;
  }
  await runRequest(t, "typed", context);
  return true;
}
