/**
 * The conversation so far, and the fast lane for talking (src-tauri chat.rs).
 *
 * Plain conversation skips the screenshot, the screen scan and the
 * structured plan entirely: the reply streams in word by word and the voice
 * starts on the first finished sentence — the way ChatGPT's voice mode and
 * other quick voice assistants feel instant. Requests that need the screen
 * ("open…", "click…", "what's this?") go the full screen path instead; and
 * if the chat model realises it needs the screen after all, it says
 * `[SCREEN]` and the request is handed over.
 */
import { api, EV, emit, on } from "./ipc";

export interface Turn {
  role: "user" | "assistant";
  content: string;
  /** The saved chat it came from (Chat tab), so deleting that chat removes it. */
  chat?: string;
}

const history: Turn[] = [];
let lastAt = 0;
/** After this long without talking, a new conversation starts. */
const FRESH_AFTER_MS = 15 * 60_000;

/** Add a line to the conversation (both lanes do). */
/**
 * What the AI is shown of a reply. The open-apps list ("Open now (N):") is
 * window titles, which web pages control, and a Wi-Fi name is set by whoever
 * runs the network, so the AI gets placeholders (as the phone does,
 * companion.rs); the person still sees the real text. History keeps the real
 * text; this is applied only where turns leave for an AI.
 */
export function forAi(content: string): string {
  if (content.startsWith("Open now (")) return "(I listed the apps open on the PC.)";
  // Only the two shapes of Izuki's own network reply (instant.rs network_line),
  // never the person's words; greedy, so a quote inside the name can't end it early.
  return content
    .replace(/^(You're online, on the Wi-Fi )"[^\n]*"(\.)(?=\n|$)/, "$1(its name)$2")
    .replace(/^(You're on the Wi-Fi )"[^\n]*"(, but it isn't reaching the internet)/, "$1(its name)$2");
}

export function remember(role: Turn["role"], content: string) {
  const t = content.trim();
  if (!t) return;
  if (Date.now() - lastAt > FRESH_AFTER_MS) history.length = 0;
  lastAt = Date.now();
  history.push({ role, content: t });
  if (history.length > 16) history.splice(0, history.length - 16);
  publish();
}

/**
 * Send the next-step chips to the windows that can't work them out for
 * themselves. The floating chat and the phone run in their own webviews and
 * keep no copy of this conversation, so it's told what to offer.
 */
function publish() {
  try {
    void emit(EV.suggestions, suggestions());
  } catch {
    // A window that isn't there yet isn't a reason to drop the turn.
  }
}

/** The conversation so far (oldest first), as an AI may see it. */
export function recentHistory(): Turn[] {
  return history.map((t) => ({ ...t, content: forAi(t.content) }));
}

/** The conversation so far as it was said, for showing it to the person. */
export function shownHistory(): Turn[] {
  return history.slice();
}

/** Keep only the tail, so a long transcript can't flood the window. */
const MAX_TURNS = 16;

/**
 * Another lane — the Chat tab — is holding the conversation. Take its recent
 * turns as ours, so a short reply typed at the orb ("continue", "yes, the
 * second one") carries on the same thread instead of opening a fresh one.
 *
 * Merged rather than replaced: the Chat tab renders one saved transcript while
 * the orb hears another, and a reply spoken at one of them must never drop what
 * the other just said. Duplicates are skipped, newest wins the order.
 */
export function shareHistory(turns: Turn[], chat?: string): void {
  const incoming = turns
    .slice(-MAX_TURNS)
    .map((t) => ({ role: t.role, content: (t.content ?? "").trim(), chat }))
    .filter((t) => t.content && (t.role === "user" || t.role === "assistant"));
  if (!incoming.length) return;
  // Per chat: the same line in two chats is two lines, so deleting one chat
  // never takes the other's. A line the orb heard that this chat now holds
  // (it opened on the shared thread) becomes this chat's, not a second copy.
  for (const t of incoming) {
    const same = history.filter((h) => h.role === t.role && h.content === t.content);
    if (same.some((h) => (h.chat ?? "") === (t.chat ?? ""))) continue;
    const untagged = t.chat ? same.find((h) => !h.chat) : undefined;
    if (untagged) untagged.chat = t.chat;
    else history.push(t);
  }
  // Shared, so it counts as just now — otherwise the 15-minute reset would wipe
  // a thread the user is still typing into.
  lastAt = Date.now();
  if (history.length > MAX_TURNS) history.splice(0, history.length - MAX_TURNS);
  publish();
}

/**
 * A chat was deleted: every line it shared leaves the shared conversation too
 * (the partial ones shared while a reply streamed included), so it can't come
 * back as context for the next request (voice, typed or the phone). `null`:
 * every line — Clear all.
 */
export function forgetHistory(chat: string | null): void {
  if (chat === null) {
    history.length = 0;
  } else {
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].chat === chat) history.splice(i, 1);
    }
  }
  publish();
}

/**
 * What they might want to say next, as one-tap chips — so the reply that
 * carries on the conversation is a tap rather than something to type. This is
 * read off the thread itself rather than asked of the model on purpose: the
 * chips have to be there the instant the reply lands, on every lane (voice,
 * typed, the phone), without spending a token or risking a tag flashing up
 * halfway through an answer.
 *
 * At most four, in the order they'd most likely be wanted. "Keep going" and
 * "Start over" are never squeezed out by a contextual chip: carrying on is the
 * point, and being able to leave a thread that went the wrong way matters more
 * than any suggestion.
 */
export function suggestions(): string[] {
  const said = history[history.length - 1];
  if (!said || said.role !== "assistant") return [];
  const reply = said.content.trim();
  if (!reply) return [];
  const out: string[] = [];
  const add = (s: string) => {
    if (out.length < 4 && !out.includes(s)) out.push(s);
  };

  // "Want me to do it, do it with you, or teach you step by step?"
  // (practical.rs): the three answers, and the way out. Each carries on with
  // the job just asked about (the conversation goes with it).
  if (/do it with you, or teach you step by step\?$/i.test(reply)) {
    return ["Teach me", "Do it with me", "Just do it", "Start over"];
  }
  // It asked something, or offered to do something: yes is the obvious next word.
  if (/\?\s*$/.test(reply) || /\b(want me to|shall i|should i|would you like|do you want me to|ready to)\b/i.test(reply)) {
    add("Yes, do that");
  }
  // Something was done on their PC — checking it is what comes next.
  if (/\b(done|opened|closed|finished|saved|created|sent|typed|clicked|searched)\b/i.test(reply)) {
    add("Check that");
  }
  // A long one gets shortened instead of just continued.
  if (reply.length > 140) add("Say that shorter");
  // Whatever it just said, the commonest next word is asking for more of it.
  add("Tell me more");
  // Keep going is what the keep-going lane already understands; start over is
  // the way out of a thread that went the wrong way.
  add("Keep going");
  add("Start over");
  return out;
}

/**
 * Whether a request is about the user's accounts — email, calendar, cloud
 * files, chat apps, socials — which the apps lane (Composio) does directly,
 * with no screen at all. Only used when apps are linked.
 */
export function needsApps(text: string): boolean {
  return APPS.test(text) && !opensAnApp(text) && !/\b(help me (write|draft|compose)|remind me|set (a |an )?reminder)\b/i.test(text);
}

/**
 * "Open Outlook", "switch to Discord", "close Slack": the app itself on the
 * PC, not the linked account — "open Outlook" used to go to Composio. About
 * what's *in* it ("open my latest email") is still the account. Same rule as
 * companion.rs `opens_an_app`.
 */
export function opensAnApp(text: string): boolean {
  const words = text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const lead = new Set(["hey", "ok", "okay", "nova", "izuki", "please", "can", "could", "would", "you", "go", "ahead", "and"]);
  let i = 0;
  while (i < words.length && lead.has(words[i])) i++;
  const two = `${words[i] ?? ""} ${words[i + 1] ?? ""}`;
  let n = 0;
  if (["switch to", "bring up", "pull up", "go to", "show me"].includes(two)) n = 2;
  else if (/^(open|launch|start|run|close|quit|exit|minimi[sz]e|maximi[sz]e|focus)$/.test(words[i] ?? "")) n = 1;
  else return false;
  const filler = new Set(["the", "my", "app", "application", "program", "for", "me", "please", "now", "up", "desktop", "new", "classic"]);
  const data = /^(e?mails?|inbox|messages?|dms?|calendar|schedule|events?|meetings?|unread|notifications|latest|last|newest|recent|from|about|files?|docs?|repos?|posts?|channels?|tasks?|notes?|contacts?)$/;
  const named = words.slice(i + n).filter((w) => !filler.has(w));
  return named.length > 0 && named.length <= 3 && !named.some((w) => data.test(w));
}

const APPS = new RegExp(
  String.raw`\b(e-?mails?|inbox|gmail|outlook|mail from|unread|calendar|meetings?|events? (today|tomorrow|this week)|what'?s on my (day|schedule|agenda)|my schedule|agenda|google drive|my drive|dropbox|onedrive|google docs?|google sheets?|slack|discord|notion|trello|asana|todoist|github|linkedin|twitter|tweet|instagram|facebook|reddit|my dms?)\b`,
  "i"
);

/**
 * Whether a request needs the screen (look at it or do something on it) —
 * decided locally and instantly. When unsure it says no: the chat model
 * can still hand over with `[SCREEN]`.
 */
/** Practical mode (practical.rs): learning a job, or doing it together, happens on the screen. */
const PRACTICAL =
  /\b(teach me|walk me through|guide me|help me learn|show me how|do (it|this|that) with me|do it together|take turns|let me try|i'?ll do it myself)\b/i;

/**
 * "Answer this", "what's the answer to number 3", "give me the answer":
 * a question about the question on screen, not a request to explain the
 * Study log. These go to the screen agent so it can actually read the
 * choices; a plain factual question ("what is a firewall") stays in chat.
 */
const ON_SCREEN_ANSWER =
  /\b(?:answers?|ans|solve)\s+(?:(?:the|this|that|these|those)\s+)?(?:questions?|quiz|test|problem|one|number\s*\d+|q\s*\d+|#\s*\d+|options?|choices?|all(?:\s+of\s+them)?)\b|\b(?:what'?s|what\s+is|give\s+me|tell\s+me|show\s+me)\s+the\s+(?:correct\s+|right\s+)?(?:answer|option|one)\b|\b(?:can|could|would|will)\s+you\s+(?:answer|solve)\s+(?:it|this|that|these|those)\b/i;

/** "Don't answer it", "without giving the answer": respect the refusal. */
const DECLINES_DIRECT =
  /(?:^|[^a-z])(?:don['’]?t|do not|never|without)\s+(?:(?:(?:the|an?)\s+)?answers?|(?:giv(?:e|ing)|tell|say|show)(?:\s+me)?\s+(?:(?:the|an?)\s+)?(?:(?!(?:work|steps?|reasoning|explanation|how|why)\b)[a-z]+\s+){0,2}answers?)(?:[^a-z]|$)/i;

/** Shared with voice mode: preserve the command before answer conversion. */
export const TUTOR_START =
  /^(?:(?:hey |ok |okay )?(?:nova|izuki|atlas)[,. ]*)?(?:please )?(?:(?:start|turn on|use|go into|switch to) )?(?:teacher|tutor|teaching) mode\b|^(?:please )?teach me (?:this|the|my) (?:questions?|worksheet)\b|^(?:be|act as|act like) my (?:teacher|tutor)\b|^help me (?:through|with) (?:this|the|my) worksheet\b/i;

const COACHES_ANSWER = /\b(?:coach me|explain how to|help me understand how to|(?:just|only) explain)\b/i;

/** A direct answer is wanted, not a refusal or a "just explain it" request. */
export function wantsDirectAnswer(text: string): boolean {
  // Declining an explanation is still a request for the answer itself.
  const coaching = text.replace(/\b(?:don['’]?t|do not|never|without)\s+(?:explain how to|show me how|walk me through|guide me|coach me)\b/gi, "");
  return answersOnScreenQuestion(text) && !DECLINES_DIRECT.test(text) && !PRACTICAL.test(coaching) && !COACHES_ANSWER.test(coaching) && !TUTOR_START.test(text);
}

/** "add to my missions: answer question 5" must be saved, not read off-screen. */
export const MISSION_ADD =
  /^(?:please\s+)?(?:add|put)\s+(?:this\s+)?(?:to|on)\s+(?:my\s+)?(?:missions?|mission list|rest mode)[:,\s-]+(.{3,})$/i;

export function answersOnScreenQuestion(text: string): boolean {
  const t = text.trim();
  const bare = t.replace(/[?.!]+$/, "").trim().toLowerCase();
  if (/^(?:(?:the|what'?s the|whats the|give me the|tell me the|say the)\s+)?answers?(?:\s+(?:it|this|that|please|pls|now|quick|fast))?$/.test(bare)) {
    return true;
  }
  // "give ans", "tell me the ans" and "ans it" are the same request.
  if (/^(?:(?:can|could|would|will)\s+you\s+)?(?:(?:give|tell|say|show)\s+(?:me\s+)?(?:the\s+)?|(?:the\s+)?)(?:ans|answer)s?(?:\s+(?:it|this|that|please|pls|now|quick|fast))?$/.test(bare)) {
    return true;
  }
  return ON_SCREEN_ANSWER.test(t);
}

/** The instruction that makes the screen agent answer (and never submit). */
export function answerOnScreenPrompt(text: string): string {
  return (
    `Answer the question on my screen directly. They said: "${text.trim()}". ` +
    "Give the answer first (including the option letter and its text when clearly visible), then explain why in one or two sentences. " +
    "If the question or options are unreadable, say what you need to see. Do not start a walkthrough, offer Notes, or click or submit anything."
  );
}

export function needsScreen(text: string): boolean {
  // The user's explicit preference wins: "teach me in the background" is
  // still a background request, not permission to take over the screen.
  if (wantsBackground(text) || answersInBackground(text)) return false;
  if (PRACTICAL.test(text)) return true;
  // "Answer this" means the question in front of them, not one to guess at.
  if (answersOnScreenQuestion(text)) return true;
  // "While I watch" / "on my screen" means the screen.
  if (wantsToWatch(text)) return true;
  return (SCREEN.test(text) && !/\b(remind me|set (a |an )?reminder)\b/i.test(text)) || looksLikeDirections(text);
}

/**
 * A question about this PC that Izuki can work out behind the scenes and just
 * say — "how many GB is Zoom", "check for apps I don't use and tell me",
 * "how much space is left" — with no windows opened. Asking to SEE it ("show
 * me", "open it", "on my screen") still goes to the screen.
 */
/** "Check my files in the background", "quietly", "without opening anything". */
export function wantsBackground(text: string): boolean {
  return /\b(in the background|in (the )?backend|behind the scenes|without opening|don'?t open (it|anything|them)|no need to open|quietly|silently|off ?screen)\b/i.test(text);
}

/** "Do it on my screen", "while I watch", "show me as you do it". */
export function wantsToWatch(text: string): boolean {
  return /\b(while i watch|so i can (see|watch)|let me (see|watch)|on (my|the) screen|in front of me|show me (how|as|while)|in (the )?frontend|where i can see)\b/i.test(text);
}

/**
 * The Island chat's "Do it for me" and the chat's "Do it on my PC" put
 * [DO IT] first (IslandChat.tsx, ChatTab.tsx): the person pressed a button
 * that means "do these steps here, on this screen". A device word inside
 * the steps ("how do I watch Netflix on my TV?") must not send the whole
 * job to that device instead. Same rule as Rust's forced_do (commands.rs).
 */
export function forcedDoIt(text: string): boolean {
  return text.trimStart().startsWith("[DO IT]");
}

export function answersInBackground(text: string): boolean {
  const s = text.toLowerCase();
  if (/\b(show me|open (it|them|that|settings|the)|on (my|the) screen|so i can see|let me see|click)\b/.test(s)) return false;
  const pcFact =
    /\b(how (many|much) (gb|mb|tb|gigs?|space|storage|ram|memory)|how big|size of|(disk|storage|drive) space|space (left|free)|free space|unwanted|unused|don'?t use|bloat ?ware|junk|biggest (files?|apps?|folders?)|large files|installed apps|what apps|which apps|apps (do )?i have|what'?s (using|eating|slowing)|slowing (down )?my (pc|computer|laptop)|battery (health|life|level)|my ip|ip address|wifi (name|speed)|what'?s running|how long (has )?my pc|uptime|windows version|specs|cpu|graphics card|gpu)\b/;
  const tellOnly = /\b(tell me|let me know|how many|how much|what|which|is there|are there|do i have|check)\b/;
  return pcFact.test(s) && tellOnly.test(s);
}

/**
 * Steps pasted from somewhere else — another AI's answer, a tutorial, a
 * teacher's instructions: "1. Open Settings 2. Click Privacy…". Two or more
 * numbered or bulleted lines that tell someone to do things on a computer.
 */
export function looksLikeDirections(text: string): boolean {
  const lines = text
    .split(/\n|(?=\s\d+[.)]\s)/)
    .map((l) => l.trim())
    .filter(Boolean);
  const steps = lines.filter((l) => /^(\d+[.)]|step\s*\d+[:.)]?|[-•*]\s)/i.test(l));
  return steps.length >= 2 && steps.filter((l) => DOING.test(l)).length >= 2;
}

const DOING =
  /\b(click|open|go to|select|choose|type|press|tap|navigate|enter|enable|disable|toggle|scroll|find|search|right[- ]click|drag|copy|paste|install|download|upload|sign in|log in|settings|menu|tab|button|save|create|add|run|launch)\b/i;

/**
 * What the screen agent is asked for pasted directions: do them, in order,
 * on the real screen — adapting, not blindly.
 */
export function directionsTask(text: string): string {
  return (
    "Do these steps for me on my screen, in order, checking each one worked before the next. " +
    "Someone else wrote them (another AI or a guide), so they may not match my screen exactly: " +
    "adapt to what's really there (names and menus move between versions), skip any that are already done, " +
    "keep track of which step you're on in your notes, and tell me plainly if one can't be done. " +
    "Stop right before anything final (submit, pay, send, delete) and ask me.\n\n" +
    text.trim()
  );
}

const SCREEN = new RegExp(
  [
    // doing things
    String.raw`\b(open|close|click|double[- ]?click|right[- ]?click|tap|type|press|scroll|go to|navigate|search|google|look up|play|pause|resume|skip|next song|previous song|mute|unmute|volume|send|reply|delete|remove|move|drag|drop|select|highlight|copy|paste|cut|save|download|upload|install|uninstall|launch|start|run|switch to|minimi[sz]e|maximi[sz]e|screenshot|zoom|refresh|reload|log ?in|log ?out|sign ?in|sign ?out|fill|submit|turn (on|off)|enable|disable|bookmark|share|print|rename|create a|make a new|write (this|that|it|an? email|a message|a reply)|find (me|my|a|the)|check (my|the|if)|watch|listen to|put on|buy|order|book (a|me)|fill (in|out)|edit|draw|schedule|set up|sign up|skip the ad|do (it|this|that|my)|keep going|carry on|continue|do the rest|finish (it|the rest))\b`,
    // looking at things
    String.raw`\b(on (my|the) screen|my screen|this (page|window|tab|app|file|folder|email|message|button|picture|image|photo|video|document|site|website|link|error|code)|that (page|window|tab|app|file|email|message|button|error)|what('?s| is) (this|that|on|here)|read (this|that|it|me)|look at|show me|see (this|that|my)|in front of me|right here)\b`,
  ].join("|"),
  "i"
);

// ---------------------------------------------------------------- streaming

/** "end": the model recognised a goodbye ([END]) — close the session after saying it. */
export type LaneResult = "done" | "end" | "screen" | "apps" | "failed" | "cancelled";

/** The model's "this conversation is over" tag — never spoken. */
/** [END], and any [REMIND … | …] (the core sets the reminder; it's never read out). */
const END_TAG = /\s*\[\s*(?:END|REMIND[^\]]*|ALARM[^\]]*)\]\s*/gi;

let seq = Date.now();
let activeId: number | null = null;

/** Stop the reply being written (a new message, "stop"). */
export function cancelChat() {
  if (activeId !== null) void api.chatCancel(activeId);
  activeId = null;
}

const MOODS = /^\s*\[(cheerful|excited|calm|serious|sympathetic|playful|curious)\]\s*/i;

/**
 * Ask the fast lane. `onChunk` gets speech-ready pieces as soon as they
 * exist: the first sentence on its own (so the voice starts at once), then
 * one or two sentences at a time — whole thoughts get more natural
 * intonation than sentence-by-sentence. `mood` comes from the tag the model
 * opens with. `filler`: a "one sec" line while it looks something up, not part
 * of the answer. `expressive`: the voice can laugh/sigh (Orpheus).
 */
export function chatLane(
  text: string,
  onChunk: (chunk: string, last: boolean, mood: string | null, filler?: boolean) => void,
  expressive = false
): Promise<LaneResult> {
  cancelChat();
  const id = ++seq;
  activeId = id;
  remember("user", text);
  let raw = "";
  let body = ""; // the reply minus its mood tag
  let mood: string | null = null;
  let headerDone = false;
  let spokenUpTo = 0;
  let chunks = 0;

  return new Promise<LaneResult>((resolve) => {
    let finished = false;
    const finish = (r: LaneResult) => {
      if (finished) return;
      finished = true;
      void off.then((f) => f());
      if (activeId === id) activeId = null;
      resolve(r);
    };

    let filler = false;
    const off = on<{ id: number; text: string; done: boolean; error: string | null; status?: string }>(EV.chatDelta, (d) => {
      if (d.id !== id || finished) return;
      if (activeId !== id) return finish("cancelled");
      // It's looking something up (the web, the Izuki browser): say so once,
      // so the silence doesn't feel like it froze.
      if (d.status) {
        if (!filler && !raw) {
          filler = true;
          onChunk(d.status.includes("browser") ? "One sec, let me open that." : "One sec, let me check.", false, mood, true);
        }
        return;
      }
      raw += d.text;

      // The opening: an optional mood tag, then possibly [SCREEN] (the
      // model handing over). Hold back until it's clear which.
      if (!headerDone) {
        let rest = raw;
        const m = rest.match(MOODS);
        if (m) {
          mood = m[1].toLowerCase();
          rest = rest.slice(m[0].length);
        }
        const head = rest.trimStart();
        if (/^\[?SCREEN\]?/i.test(head)) {
          void api.chatCancel(id);
          history.pop(); // the screen path will record this turn itself
          return finish("screen");
        }
        // Their apps (email, calendar…): the user's turn stays in the
        // history — the apps lane reads it from there.
        if (/^\[APPS\]?/i.test(head)) {
          void api.chatCancel(id);
          return finish("apps");
        }
        const undecided =
          (!m && /^\s*\[?[a-z]*\]?$/i.test(raw) && raw.trim().length < 14) ||
          (head.length > 0 && head.length < 8 && ("[SCREEN]".startsWith(head.toUpperCase()) || "[APPS]".startsWith(head.toUpperCase())));
        if (undecided && !d.done) return;
        headerDone = true;
        body = rest;
      } else {
        body += d.text;
      }

      if (d.done) {
        if (d.error && !body.trim()) return finish("failed");
        const ending = /\[\s*END\s*\]/i.test(body);
        const rest = body.slice(spokenUpTo).replace(END_TAG, " ").trim();
        onChunk(rest, true, mood);
        remember("assistant", body.replace(END_TAG, " ").trim());
        return finish(!body.replace(END_TAG, "").trim() ? "failed" : ending ? "end" : "done");
      }

      // Speak complete sentences as soon as they're there (the [END] tag
      // is never read out).
      const pending = body.slice(spokenUpTo).replace(END_TAG, (m) => " ".repeat(m.length));
      const ends = [...pending.matchAll(/[.!?…](?=\s)/g)].map((x) => (x.index ?? 0) + 1);
      if (!ends.length) return;
      // First chunk: one sentence (speed). Later: two, or one long one.
      const cut = chunks === 0 ? ends[0] : ends.length >= 2 ? ends[1] : ends[0] >= 160 ? ends[0] : 0;
      if (cut && pending.slice(0, cut).trim().length > 1) {
        spokenUpTo += cut;
        chunks++;
        onChunk(pending.slice(0, cut).trim(), false, mood);
      }
    });

    void off.then(() => {
      if (finished) return;
      void api.chatStream(id, recentHistory(), expressive).catch(() => finish("failed"));
    });
  });
}
