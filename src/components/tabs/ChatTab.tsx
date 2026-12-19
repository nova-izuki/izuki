import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlarmClock, AlertCircle, AlertTriangle, Check, ChevronDown, ChevronRight, Code2, Copy, FolderOpen, History, Keyboard, Link2, Loader2, Maximize2, Mic, Minimize2, MonitorSmartphone, Paperclip, Pencil, Pin, RotateCcw, Send, ShieldCheck, Sparkles, Square, Telescope, Trash2, Volume2, X, Zap } from "lucide-react";
import { api, CAMERA_PICTURE_KEY, emit, EV, ISLAND_TO_CHAT_KEY, on, type CodingUpdate, type ResearchUpdate } from "../../lib/ipc";
import { ResearchPanel, researchAsk, type ResearchState } from "../ResearchPanel";
import { CodingPanel, type CodingState } from "../CodingPanel";
import { AssistantText } from "../StorageReport";
import { LaterCard } from "../LaterCard";
import { useDictation } from "../../hooks/useDictation";
import { useSmartIdeas } from "../../lib/smartIdeas";
import { sendChatCommand } from "../VoiceEngine";
import { VoiceOrb } from "../VoiceOrb";
import { CursorWave } from "../CursorWave";
import { NovaOrb } from "../NovaOrb";
import { cx } from "../ui";
import type { Reminder } from "../../lib/types";
import { useIzuki } from "../../lib/store";
import { AirToggle } from "../AirToggle";
import { brainReady } from "../../lib/setup";
import { attachmentContext, CHAT_FILE_TYPES, keepDocumentText, readChatFile, type ChatAttachment } from "../../lib/attachments";
import { rememberPrompt } from "../../lib/recentPrompts";
import { chatTitle, CUT_SHORT, doneRecord, orderSessions, pinSession, rememberSession, removeSession, renameSession, resumePrompt, searchSessions, startingMessages, timeAgo, type ChatSession, type LiveCopy } from "../../lib/chatHistory";
import { clarificationFor, continuesPrevious, friendlyProviderError, joinContinued, providerRefusal, PROVIDER_REFUSAL_NOTE } from "../../lib/chatIntent";
import { isNoteStudyPrompt } from "../../lib/notes";
import { answerOnScreenPrompt, answersOnScreenQuestion, forgetHistory, looksLikeDirections, MISSION_ADD, needsApps, opensAnApp, recentHistory, shareHistory, wantsDirectAnswer } from "../../lib/conversation";
import { parseInstant } from "../../lib/instant";
import { findScrollParent, followActionFor, isAtBottom } from "../../lib/scrollAnchor";

/**
 * Izuki as a plain chat companion — no screen, no mouse. Ask anything,
 * draft things, plan, set reminders ("remind me at 6 to call Mum"). When
 * something needs the PC, Izuki says so and one tap lets it do it.
 *
 * The conversation is kept on this PC (browser storage) so it's still here
 * next time; "New chat" clears it.
 */

interface Msg {
  role: "user" | "assistant";
  content: string;
  /** The reply was "that needs your screen": offer to do it. */
  screen?: boolean;
  /** The person pressed "Yes, do it on my PC": the offer is used up. */
  screenRan?: boolean;
  failed?: boolean;
  /** Sign-in links for apps that aren't linked yet. */
  links?: Array<[string, string]>;
  /** It never answered: offer to ask again. */
  retry?: boolean;
  /** What it's doing before the answer ("Searching the web…"). */
  status?: string;
  /** A change it wants to make (save a file, run a command) — Allow / No. */
  action?: { id: number; kind: "save" | "run"; title: string; detail: string; state?: "allowed" | "denied" | "working" };
  /** Your answer to such a card, told to Izuki (shown as a small note). */
  note?: boolean;
  /** It failed for want of a (working) brain: offer the setup guide. */
  setup?: boolean;
  /** What it did on the way ("▶ Ran: …", "🔎 Searched the web: …"). */
  steps?: string[];
  /** The tools it used, Claude Code style: tool, what for, IN and OUT. */
  calls?: ToolCall[];
  /** What an allowed command really answered (so later turns know it ran). */
  ran?: string;
  /** Pictures sent with it (data URLs) — shown, sent to the brain, not saved. */
  images?: string[];
  documents?: ChatAttachment[];
  /** A deep research: its searches, the pages read, and its sources. */
  research?: ResearchState;
  /** A coding task: its steps, plan and change (Apply / Discard / Undo). */
  coding?: CodingState;
}

type RecentChat = ChatSession<Msg>;

const RECENT_KEY = "izuki.chat.recent.v1";
const ACTIVE_KEY = "izuki.chat.active.v1";

function newChatId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `chat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }
}

function readActiveChatId(): string {
  try {
    const saved = localStorage.getItem(ACTIVE_KEY);
    if (saved) return saved;
  } catch {
    /* storage is optional */
  }
  const id = newChatId();
  try {
    localStorage.setItem(ACTIVE_KEY, id);
  } catch {
    /* storage is optional */
  }
  return id;
}

let chatSessionId = readActiveChatId();

function setChatSessionId(id: string) {
  chatSessionId = id;
  try {
    localStorage.setItem(ACTIVE_KEY, id);
  } catch {
    /* storage is optional */
  }
}


/** A failure that setting up a brain would fix. */
const NEEDS_BRAIN = /no chat-capable brain|add an api key|key was rejected|rejected the key|unauthori[sz]ed|\b401\b|invalid api key|api key not valid/i;

/**
 * How long to wait for the first words before saying something's wrong.
 * 45 s of a silent "Thinking…" read as frozen — and the screen agent spent
 * a second 45 s behind it. Twenty matches its budget (brain.rs
 * LOOK_BUDGET), so a dead brain is admitted once, not twice.
 */
const FIRST_WORDS_MS = 20_000;

const KEY = "izuki.chat.v1";
/** The last write number given to either copy of the open chat (LiveCopy). */
let lastRev = 0;
const nextRev = () => ++lastRev;
const KEEP = 60;
const SCREEN = /^\s*\[?SCREEN\]?\s*$/i;

// Anything about their own accounts or apps belongs to the apps lane. Do not
// wait for the model to remember [APPS]: a plain chat answer about someone's
// inbox is only a guess, and a model will invent one (and an account) rather
// than admit it has not looked.
const ACCOUNTS =
  /\b(inbox|gmail|outlook|e-?mails?|calendar|diary|my schedule|my drive|cloud files?|notion|my notes?|slack|whatsapp|my tasks?|to-?do|github|repos?|blackboard|canvas|classroom|notebooklm|my account|my profile|my bookmarks|my contacts|my subscriptions|my orders)\b/i;
// Asking for help writing something is the chat lane's own job, not an app.
const WRITE_ONLY =
  /\b(help me (write|draft|compose)|write (me )?(an? )?(e-?mail|message|note|reply)|draft (me )?(an? )?(e-?mail|message|note|reply))\b/i;
const wantsApps = (t: string) => (ACCOUNTS.test(t) || needsApps(t)) && !opensAnApp(t) && !WRITE_ONLY.test(t) && !/\b(remind me|set (a |an )?reminder)\b/i.test(t);
// Mail is answered by the inbox/search lane at once. "Any good message"
// must reach instant_command, where headsup.rs checks the inbox, rather
// than the model inventing a keyword search for "chrome good".
const MAIL_ASK = /\b(?:e-?mails?|gmail|inbox|mail)\b/i;
const APPS = /^\s*\[?APPS\]?\s*$/i;
const REMIND_TAG = /\s*\[(?:REMIND|ALARM)[^\]]*\]?\s*/gi;
// Focus mode and Recall are answered on the PC itself, at once.
const INSTANT_ASK = /\bcite (?:https?:\/\/|www\.|10\.)|\b(?:(?:izuki|nova)(?:'s)? (?:notes|settings|chat|style|apps)|my (?:study )?notes|take notes|make notes|save (?:this|it|the|my)\b[^.?!]{0,60}\bnotes|apa (?:reference|citation|format|style)|in apa|cite (?:this|the|my|isbn)|coach me|quiz coach|coach mode|stop coaching|(?:walk me|go|help me) through (?:this|the|my) (?:quiz|test|exam)|help me with (?:this|the|my) (?:quiz|test|exam)|do (?:this|the) (?:quiz|test) with me|how much did i (?:spend|make)|how much have i (?:spent|made)|(?:unusual|weird|suspicious) (?:spending|charges?)|double charge|subscriptions|monthly charges|watch ?list|my stocks|my portfolio|my sales|sales today|stripe (?:balance|payments|sales)|my stripe|shopify orders|new orders|any orders|low (?:on )?stock|out of stock|my revenue|keep getting wrong|i keep missing|what do i get wrong|my weak spots|what are my mistakes|(?:have|did) i stud(?:y|ied)|study (?:progress|stats)|quiz me on my mistakes|practi[cs]e my mistakes|my grades?\b|blackboard|course materials|syllabus|announcements? (?:in|for|on) my|(?:chapter|section|page|pages) \d|my (?:text)?book|study log|(?:save|keep|log|record|stop saving|don'?t save) (?:every|all|each|my)\b[^.?!]{0,30}\b(?:quest|questions?|answers?|q ?(?:and|&) ?a)|what needs my attention|business briefing|check my (?:website|site)|is my (?:website|site)|check (?:my )?(?:connected )?(?:accounts|apps|connections)|(?:which|what) (?:accounts|apps) are (?:connected|linked)|are my (?:apps|accounts) (?:connected|linked|working)|(?:connected|linked) accounts|account health)\b|^(?:hey nova,?\s*)?(?:focus\b|stop focus|end focus|pomodoro|help me focus|i need to focus)|\bwhat was (?:i doing|i looking at|i working on|i reading|i watching|that (?:site|page|website|video|document|file))|\bwhat did i have open|\bfind (?:the|that) (?:page|site) i/i;
/** A doing-verb aimed at school work: "do my quiz", "finish the assignment",
 *  "take the practice exam" — the same rule as `coach::verb_on` in the app.
 *  The verb, at most a few words like my/this/the/practice/chapter 3, then the
 *  quiz or assignment itself, and not a compound like "test drive". A verb
 *  anywhere and "test" anywhere sent "do a speed test" and "complete the test
 *  plan document" here, where they got a quiz reply instead of an answer.
 *  Lookarounds rather than word boundaries: the boundaries in the first
 *  version were saved as invisible backspace characters and never matched. */
const STUDY_ASK = /(?<![a-z])(?:do|take|finish|complete|start|answer|attempt)\s+(?:(?:my|this|the|a|an|our|that|these|those|next|practice|final|midterm|pop|online|graded|chapter|module|week|section|lesson|today'?s|\d+)\s+){0,3}(?:quiz(?:zes)?|tests?|exams?|assessments?|assignments?|homework|worksheets?|labs?|essays?|coursework)(?![a-z])(?!\s+(?:plans?|drive|runs?|cases?|room|show|match|suite|booking|series|kit|strip|tube|pilot|flight|server|data|file|environment|results)(?![a-z]))/i;
/** Anything about disk space — the core decides exactly, and answers with no AI. */
const STORAGE_ASK = /spac|storag|disk|hard drive|\bssd\b|\bgb\b|\btb\b/i;
/** A short yes ("yea bro", "bet, run it"): it may answer something Izuki
 *  offered (offers.rs), so Izuki's own commands hear it first. */
const YES_REPLY = /^\s*(?:y[aeu]+[ahps]*|yes+|yessir|ok(?:ay)?|k+|sure|bet|aight|ight|alright|please|pls|plz|do it|go ahead|go for it|for sure|fs|of course|ofc|absolutely|definitely|certainly|let'?s go+|run it|connect it|set it up|hook it up|why not|sounds good|cool|perfect|mhm)\b[^?]{0,40}$/i;
const LATER = /^(?:hey nova,?\s*)?(?:remind me later|remember for later|don'?t let me forget|add .+ to (?:my|the) (?:shopping |later )?list|what'?s on my (?:shopping |later )?list|what do i need to (?:buy|get)|i (?:got|bought) )/i;

/**
 * Only well-formed messages: a saved chat from an older version, or a reply
 * that arrived in an odd shape, must never be able to break the tab — the
 * conversation outlives the tab, so one bad message would break it every
 * time it opened.
 */
function clean(v: unknown): Msg[] {
  if (!Array.isArray(v)) return [];
  const text = (x: unknown) => (typeof x === "string" ? x : x == null ? "" : String(x));
  const out: Msg[] = [];
  for (const m of v as Array<Record<string, unknown>>) {
    if (!m || typeof m !== "object" || (m.role !== "user" && m.role !== "assistant")) continue;
    // Garbled (not text), or a question with nothing in it: leave it out.
    if (m.content != null && typeof m.content !== "string") continue;
    if (m.role === "user" && !text(m.content).trim()) continue;
    const links = Array.isArray(m.links)
      ? (m.links as unknown[]).filter(
          (l): l is [string, string] => Array.isArray(l) && typeof l[0] === "string" && typeof l[1] === "string"
        )
      : [];
    const a = m.action as Record<string, unknown> | undefined;
    out.push({
      ...(m as unknown as Msg),
      content: text(m.content),
      images: Array.isArray(m.images)
        ? (m.images as unknown[]).filter((u): u is string => typeof u === "string" && u.startsWith("data:image/")).slice(0, 4)
        : undefined,
      documents: Array.isArray(m.documents)
        ? m.documents.filter((f): f is ChatAttachment => !!f && typeof f === "object" && f.kind === "text" && typeof f.name === "string" && typeof f.data === "string" && f.data.length <= 65_536).slice(0, 4)
        : undefined,
      status: typeof m.status === "string" ? m.status : undefined,
      links: links.length ? links : undefined,
      ran: typeof m.ran === "string" ? m.ran : undefined,
      calls: Array.isArray(m.calls) ? (m.calls as ToolCall[]).filter((c) => c && typeof c.name === "string").slice(-12) : undefined,
      steps: Array.isArray(m.steps) ? (m.steps as unknown[]).filter((s): s is string => typeof s === "string").slice(-12) : undefined,
      action:
        a && typeof a === "object" && typeof a.id === "number"
          ? ({ ...a, title: text(a.title), detail: text(a.detail) } as Msg["action"])
          : undefined,
      research: storedResearch(m.research),
      coding: storedCoding(m.coding),
    });
  }
  return out;
}

const DEEP_KEY = "izk.chatDeep";
/** Coding mode on, and the project it works on (remembered on this PC). */
const CODE_KEY = "izk.chatCode";
const PROJECT_KEY = "izk.codeProject";

/** A saved coding task, tidied: the diff isn't kept (Apply works without it). */
function storedCoding(c: unknown): CodingState | undefined {
  if (!c || typeof c !== "object") return undefined;
  const o = c as Record<string, unknown>;
  if (typeof o.project !== "string") return undefined;
  const steps = Array.isArray(o.steps) ? (o.steps as CodingState["steps"]).filter((x) => x && typeof x.text === "string").slice(-60) : [];
  const todo = Array.isArray(o.todo) ? (o.todo as CodingState["todo"]).filter((x) => Array.isArray(x) && typeof x[0] === "string").slice(0, 20) : [];
  const files = Array.isArray(o.files) ? (o.files as CodingState["files"]).filter((f) => f && typeof f.path === "string").slice(0, 200) : [];
  const state = o.state === "applied" || o.state === "discarded" || o.state === "undone" ? o.state : undefined;
  return {
    project: o.project,
    phase: o.phase === "done" ? "done" : o.phase === "working" ? "working" : "error",
    steps,
    todo,
    files,
    diff: typeof o.diff === "string" ? o.diff : undefined,
    workspace: typeof o.workspace === "string" ? o.workspace : undefined,
    state,
    task: typeof o.task === "number" ? o.task : undefined,
  };
}

/**
 * Run one coding task: each step arrives as it happens, then the summary
 * and the change. Ends on "done", an error, or Stop. Tests can take a long
 * while, so only half an hour of silence counts as stuck.
 */
function runCoding(
  id: number,
  project: string,
  task: string,
  history: Array<{ role: string; content: string }>,
  setLast: (patch: Partial<Msg> | ((last: Msg) => Partial<Msg>)) => void,
  finish: { current: ((why: string) => void) | null }
): Promise<void> {
  return new Promise<void>((resolve) => {
    let ended = false;
    let stopping = false;
    let quiet: ReturnType<typeof setTimeout> | undefined;
    let grace: ReturnType<typeof setTimeout> | undefined;
    const coding = (last: Msg, patch: Partial<CodingState>): CodingState => ({
      ...(last.coding ?? { project, phase: "working", steps: [], todo: [], files: [], task: id }),
      ...patch,
    });
    const end = () => {
      if (ended) return;
      ended = true;
      clearTimeout(quiet);
      clearTimeout(grace);
      if (finish.current === stopNow) finish.current = null;
      void off.then((f) => f());
      resolve();
    };
    const fail = (why: string) => {
      setLast((last) => ({ content: last.content || why, failed: !last.content, coding: coding(last, { phase: "error" }) }));
      end();
    };
    const wait = () => {
      clearTimeout(quiet);
      quiet = setTimeout(() => {
        void api.chatCancel(id);
        fail("The coding task stopped answering — try again.");
      }, 30 * 60_000);
    };
    // Stop: the task is told to stop, and its last word — what it changed so
    // far, to Apply or Discard — is still heard for a few seconds.
    const stopNow = (why: string) => {
      if (stopping || ended) return;
      stopping = true;
      void api.chatCancel(id);
      setLast((last) => ({ coding: { ...coding(last, {}), steps: [...coding(last, {}).steps, { kind: "plan", text: "Stopping…" }] } }));
      grace = setTimeout(() => fail(why), 20_000);
    };
    finish.current = stopNow;
    const off = on<CodingUpdate>(EV.coding, (u) => {
      if (u.id !== id || ended) return;
      wait();
      if (u.kind === "text") {
        setLast({ content: u.text });
      } else if (u.kind === "todo") {
        setLast((last) => ({ coding: coding(last, { todo: u.todo ?? [] }) }));
      } else if (u.kind === "changes") {
        setLast((last) => ({ coding: coding(last, { files: u.files ?? [], diff: u.diff, workspace: u.workspace, todo: u.todo?.length ? u.todo : last.coding?.todo ?? [] }) }));
      } else if (u.kind === "done") {
        setLast((last) => ({ coding: coding(last, { phase: "done", workspace: u.workspace ?? last.coding?.workspace }) }));
        end();
      } else if (u.kind === "error") {
        fail(u.text);
      } else {
        setLast((last) => {
          const c = coding(last, u.workspace ? { workspace: u.workspace } : {});
          return { coding: { ...c, steps: [...c.steps, { kind: u.kind, text: u.text, ok: u.ok, detail: u.detail }].slice(-60) } };
        });
      }
    });
    wait();
    void off.then(() => api.codingStart(id, project, task, history)).catch((e) => fail(String(e)));
  });
}

/** A saved research, tidied (one still "working" when the app closed was cut short). */
function storedResearch(r: unknown): ResearchState | undefined {
  if (!r || typeof r !== "object") return undefined;
  const o = r as Record<string, unknown>;
  if (typeof o.question !== "string") return undefined;
  const steps = Array.isArray(o.steps) ? (o.steps as ResearchState["steps"]).filter((x) => x && typeof x.text === "string").slice(-40) : [];
  const sources = Array.isArray(o.sources) ? (o.sources as ResearchState["sources"]).filter((x) => x && typeof x.url === "string").slice(0, 30) : [];
  return { question: o.question, phase: o.phase === "done" ? "done" : o.phase === "working" ? "working" : "error", steps, sources };
}

/**
 * Run one deep research: each search and page arrives as a step, then the
 * answer streams in. Ends on "done", an error, Stop, or two silent minutes.
 */
function runResearch(
  id: number,
  question: string,
  history: Array<{ role: string; content: string }>,
  setLast: (patch: Partial<Msg> | ((last: Msg) => Partial<Msg>)) => void,
  finish: { current: ((why: string) => void) | null }
): Promise<void> {
  return new Promise<void>((resolve) => {
    let ended = false;
    let text = "";
    let quiet: ReturnType<typeof setTimeout> | undefined;
    // The answer streams in many small pieces: one screen update per frame.
    let frame = 0;
    const flush = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      setLast({ content: text });
    };
    const withResearch = (last: Msg, patch: Partial<ResearchState>): ResearchState => ({
      ...(last.research ?? { question, phase: "working", steps: [], sources: [] }),
      ...patch,
    });
    const end = () => {
      if (ended) return;
      ended = true;
      clearTimeout(quiet);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      finish.current = null;
      void off.then((f) => f());
      resolve();
    };
    const fail = (why: string) => {
      if (text) flush();
      setLast((last) => ({ content: text || why, failed: !text, retry: !text, research: withResearch(last, { phase: "error" }) }));
      end();
    };
    const wait = () => {
      clearTimeout(quiet);
      quiet = setTimeout(() => {
        void api.chatCancel(id);
        fail("The research stopped answering — check your internet and try again.");
      }, 120_000);
    };
    finish.current = (why: string) => fail(why);
    const off = on<ResearchUpdate>(EV.research, (u) => {
      if (u.id !== id || ended) return;
      wait();
      if (u.kind === "text") {
        text += u.text;
        if (!frame) frame = requestAnimationFrame(flush);
      } else if (u.kind === "done") {
        flush();
        setLast((last) => ({ research: withResearch(last, { phase: "done", sources: u.sources ?? last.research?.sources ?? [] }) }));
        end();
      } else if (u.kind === "error") {
        fail(u.text);
      } else {
        setLast((last) => {
          const r = withResearch(last, {});
          return {
            research: {
              ...r,
              steps: [...r.steps, { kind: u.kind, text: u.text, url: u.url, site: u.site }].slice(-40),
              sources: u.sources ?? r.sources,
            },
          };
        });
      }
    });
    wait();
    // Listening first, so the first steps aren't missed.
    void off.then(() => api.researchStart(id, question, history)).catch((e) => fail(String(e)));
  });
}

function tidy(msgs: Msg[]): Msg[] {
  // A reply still empty from last time (the app closed or the tab changed
  // mid-answer) would spin forever — say so and offer to ask again.
  return msgs
    .slice(-KEEP)
    .map((m) => ({
      ...m,
      // Still working when the app closed: it was cut short.
      research: m.research?.phase === "working" ? { ...m.research, phase: "error" as const } : m.research,
      coding: m.coding?.phase === "working" ? { ...m.coding, phase: "error" as const } : m.coding,
    }))
    .map((m) =>
      m.role === "assistant" && !m.content.trim() && !m.action && !m.coding
        ? m.calls?.length || m.steps?.length
          ? // It had already done things: kept, with them, for "keep going" (never dropped as failed).
            { ...m, content: CUT_SHORT }
          : { ...m, content: "That reply didn't come through.", failed: true, retry: true }
        : m
    );
}

/** The open chat as saved, with its write number and whose it is. */
function loadLive(): LiveCopy<Msg> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) || "[]");
    // An old save is the bare list.
    if (Array.isArray(raw)) return { rev: 0, messages: tidy(clean(raw)) };
    const saved = (raw ?? {}) as { rev?: unknown; session?: unknown; messages?: unknown };
    return {
      rev: typeof saved.rev === "number" && Number.isFinite(saved.rev) ? saved.rev : 0,
      session: typeof saved.session === "string" ? saved.session : undefined,
      messages: tidy(clean(saved.messages ?? [])),
    };
  } catch {
    return { rev: 0, messages: [] };
  }
}

/** How much attached file text a reopened chat keeps, newest files first. */
const STORED_DOCUMENTS = 60_000;

function storedMessages(msgs: Msg[]): Msg[] {
  // Pictures are big: they're kept for this session only. So is a coding
  // change's diff and its logs (Apply works without them). Attached files
  // keep their text, newest first, so "and what does page 4 say?" still has
  // the document it's about after a restart — within a fixed budget.
  const kept = msgs.slice(-KEEP);
  const stored = keepDocumentText(kept, STORED_DOCUMENTS);
  return kept.map((m, index) => {
    const lean = m.coding ? { ...m, coding: { ...m.coding, diff: undefined, steps: m.coding.steps.map(({ kind, text, ok }) => ({ kind, text, ok })) } } : m;
    const { kept: files, lost } = stored[index];
    // Name whatever didn't fit: a missing document is never a mystery.
    return { ...lean, images: undefined, documents: files.length ? files : undefined, content: `${lean.content}${lean.images?.length ? " 🖼️" : ""}${lost.length ? ` 📎 ${lost.map((d) => d.name).join(", ")} (too long to keep after closing — attach again for more)` : ""}`.trim() };
  });
}

/** The phone's copy of the open chat (livechat.rs), a moment after the last
 *  change, so a streaming answer isn't written a hundred times. */
let mirrorTimer: ReturnType<typeof setTimeout> | undefined;
function mirror(msgs: Msg[]) {
  clearTimeout(mirrorTimer);
  mirrorTimer = setTimeout(() => {
    const messages = msgs.filter((m) => !m.note && (m.role === "user" || m.role === "assistant")).slice(-60).map((m) => ({ role: m.role, content: m.content }));
    void api.chatMirror({ session: chatSessionId, messages }).catch(() => undefined);
  }, 600);
}

/** Why a write didn't go through: storage is full, or blocked altogether. */
type Unsaved = "full" | "blocked";

function failure(e: unknown): Unsaved {
  const name = e instanceof DOMException ? e.name : "";
  return name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED" ? "full" : "blocked";
}

/** The live chat; null when kept. (Private mode or full: the chat still works, it just isn't kept.) */
function save(msgs: Msg[]): Unsaved | null {
  mirror(msgs); // even when this PC's storage is full, the phone still sees the chat
  try {
    // One write: the messages, their write number and whose they are
    // together, so a copy is never half-saved.
    localStorage.setItem(KEY, JSON.stringify({ rev: nextRev(), session: chatSessionId, messages: storedMessages(msgs) }));
    return null;
  } catch (e) {
    return failure(e);
  }
}

function readRecent(): RecentChat[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    const out: RecentChat[] = [];
    for (const row of raw) {
      if (!row || typeof row !== "object") continue;
      const saved = row as Record<string, unknown>;
      if (typeof saved.id !== "string" || !Array.isArray(saved.messages)) continue;
      const messages = tidy(clean(saved.messages));
      if (!messages.some((m) => m.role === "user" && m.content.trim())) continue;
      const at = typeof saved.at === "number" && Number.isFinite(saved.at) ? saved.at : Date.now();
      const title = typeof saved.title === "string" && saved.title.trim() ? saved.title : chatTitle(messages);
      const rev = typeof saved.rev === "number" && Number.isFinite(saved.rev) ? saved.rev : undefined;
      out.push({ id: saved.id, title, at, messages, pinned: saved.pinned === true, renamed: saved.renamed === true || undefined, rev });
    }
    return orderSessions(out);
  } catch {
    return [];
  }
}

/** The Recent chats list; null when kept. */
function saveRecent(list: RecentChat[]): Unsaved | null {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
    return null;
  } catch (e) {
    return failure(e);
  }
}

/*
 * The conversation lives out here, not in the tab: switch to another tab
 * mid-answer and the reply still arrives, and is there when you come back.
 * (It used to be lost — "That reply didn't come through.")
 */
/** Recent chats live out here too, so a list that couldn't be written yet
 *  survives leaving the tab, until a write goes through. */
let recentMem: RecentChat[] = readRecent();
/** Writes that didn't go through, for each copy: the live chat and the list. */
const unsavedNow: { live: Unsaved | null; recent: Unsaved | null } = { live: null, recent: null };
let chatMsgs: Msg[] = (() => {
  const live = loadLive();
  // Write numbers carry on from the highest one saved.
  lastRev = Math.max(0, live.rev, ...recentMem.map((c) => c.rev ?? 0));
  // The newer copy of this chat (chatHistory.ts says which and why).
  return startingMessages(live, chatSessionId, recentMem.find((c) => c.id === chatSessionId));
})();
let chatBusy = false;
const chatSubs = new Set<() => void>();
const ping = () => chatSubs.forEach((f) => f());
function setChatMsgs(next: Msg[] | ((m: Msg[]) => Msg[])) {
  const was = chatMsgs;
  chatMsgs = clean(typeof next === "function" ? next(chatMsgs) : next);
  // A patch for "the last message" when there is none (New chat pressed
  // while a reply was on its way) changes nothing.
  if (chatMsgs.length === 0 && was.length === 0 && typeof next === "function") return;
  unsavedNow.live = save(chatMsgs);
  ping();
}
/** Words from the phone (call.rs /chat/say), sent one at a time as if typed
 *  here, whenever the chat is open and free. */
const phoneQueue: string[] = [];
let phoneSend: ((text: string) => void) | null = null;
function drainPhone() {
  if (!phoneSend || chatBusy || !phoneQueue.length) return;
  phoneSend(phoneQueue.shift()!);
}
export function fromPhone(text: string) {
  phoneQueue.push(text);
  drainPhone();
}
/** A fresh, empty chat — the way back if the tab ever fails to draw. */
export function resetChat() {
  chatStream.current = null;
  chatFinish.current = null;
  setChatSessionId(newChatId());
  chatMsgs = [];
  chatBusy = false;
  unsavedNow.live = save(chatMsgs);
  ping();
}
/** Write Recent chats; when that works after a failed write, the live
 *  chat is written again too, so both copies are current. */
function writeRecent(list: RecentChat[]) {
  recentMem = list;
  unsavedNow.recent = saveRecent(list);
  if (!unsavedNow.recent && unsavedNow.live) unsavedNow.live = save(chatMsgs);
  ping();
}
/** Why something wasn't kept ("full" first: that one has a fix), or null when both copies are current. */
function unsavedWhy(): Unsaved | null {
  const { live, recent } = unsavedNow;
  return live === "full" || recent === "full" ? "full" : live ?? recent;
}
/** What to tell the person: which copy wasn't kept, and why. */
function notKeptLine(): string | null {
  const why = unsavedWhy();
  if (!why) return null;
  const what = unsavedNow.recent
    ? "This chat couldn't be kept in Recent chats"
    : "This chat couldn't be saved for the next time Izuki opens";
  return why === "full"
    ? `${what}: Izuki's storage on this PC is full. Delete an old chat to make room.`
    : `${what}: this PC is blocking Izuki's storage. It stays here until Izuki closes.`;
}
function setChatBusy(v: boolean) {
  chatBusy = v;
  ping();
}
const chatStream = { current: null as number | null };
const chatFinish = { current: null as ((why: string) => void) | null };
function useChatState() {
  const [, bump] = useState(0);
  useEffect(() => {
    const f = () => bump((n) => n + 1);
    chatSubs.add(f);
    return () => {
      chatSubs.delete(f);
    };
  }, []);
  // The session id too, so a reset from outside (resetChat) is seen here.
  return { msgs: chatMsgs, busy: chatBusy, session: chatSessionId, notKept: notKeptLine() };
}


export function ChatTab() {
  const { msgs, busy, session, notKept } = useChatState();
  // Suggestions that fit what's on screen and the time of day.
  const ideas = useSmartIdeas(4);
  const setMsgs = setChatMsgs;
  const setBusy = setChatBusy;
  const [recent, setRecent] = useState<RecentChat[]>(() => recentMem);
  const recentRef = useRef<RecentChat[]>(recent);
  const [recentsOpen, setRecentsOpen] = useState(false);
  const [recentQuery, setRecentQuery] = useState("");
  const recentsDialog = useRef<HTMLElement | null>(null);
  const historyButton = useRef<HTMLButtonElement | null>(null);
  // A write that failed is said plainly (notKept) and tried again on the
  // next save, instead of the list looking saved and being gone after a
  // restart; the state lives outside the tab (unsavedNow), so leaving the
  // tab loses neither the list nor the warning.
  const commitRecent = useCallback((next: RecentChat[]) => {
    recentRef.current = next;
    setRecent(next);
    writeRecent(next);
  }, []);
  // Each save rewrites the whole list, so while a reply streams it's saved
  // at most every 1.5 s, and once more the moment it settles.
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Save the live chat into Recent chats, from the module state (always the
   *  latest; a save waiting on the timer is folded in). A chat only looked at
   *  keeps its time instead of jumping to "Just now", and an unchanged one
   *  isn't written again. */
  const saveCurrent = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = null;
    if (!chatMsgs.length) return;
    const stored = storedMessages(chatMsgs);
    const existing = recentRef.current.find((s) => s.id === chatSessionId);
    if (!unsavedWhy() && existing && JSON.stringify(existing.messages) === JSON.stringify(stored)) return;
    commitRecent(rememberSession(recentRef.current, chatSessionId, chatTitle(chatMsgs), stored, Date.now(), nextRev()));
  }, [commitRecent]);
  useEffect(() => {
    if (!msgs.length) return;
    if (!busy) {
      saveCurrent();
      return;
    }
    if (saveTimer.current) return;
    saveTimer.current = setTimeout(() => {
      saveTimer.current = null;
      saveCurrent();
    }, 1500);
  }, [msgs, busy, saveCurrent]);
  // Leaving the tab mid-reply: the waiting save happens now.
  useEffect(
    () => () => {
      if (saveTimer.current) saveCurrent();
    },
    [saveCurrent]
  );
  // A modal panel takes the keyboard with it: focus enters, Tab stays inside,
  // Escape closes, and closing returns focus to the history button. Without
  // this, Tab could wander into the chat behind the panel and Escape would
  // drop the user somewhere they did not choose.
  useEffect(() => {
    if (!recentsOpen) return;
    const returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = recentsDialog.current;
    const focusables = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        ) ?? []
      ).filter((element) => element.getClientRects().length > 0);
    const first = dialog?.querySelector<HTMLElement>("[data-izk-recents-initial]") ?? focusables()[0] ?? dialog;
    first?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setRecentsOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) {
        event.preventDefault();
        dialog?.focus();
        return;
      }
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      const active = document.activeElement;
      if (!dialog?.contains(active)) {
        event.preventDefault();
        firstItem.focus();
      } else if (event.shiftKey && active === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && active === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      // The empty-chat history link unmounts once a chat is opened. Focus the
      // toolbar History button then, so keyboard users are not dropped on the
      // document; the composer is the last safe fallback.
      if (returnTo?.isConnected) returnTo.focus({ preventScroll: true });
      else if (historyButton.current?.isConnected) historyButton.current.focus({ preventScroll: true });
      else input.current?.focus({ preventScroll: true });
    };
  }, [recentsOpen]);
  const [draft, setDraft] = useState("");
  /** Pictures waiting to go with the next message. */
  const [pics, setPics] = useState<string[]>([]);
  const [documents, setDocuments] = useState<ChatAttachment[]>([]);
  /** Typed while Izuki was working: it goes as soon as the work stops, so a
   *  second thought during a lab isn't silently dropped. */
  const [queued, setQueued] = useState<{ text: string; pics: string[]; docs: ChatAttachment[] } | null>(null);
  const [fileError, setFileError] = useState("");
  /** "Typed it" / "couldn't type" after the keyboard button under the composer. */
  const [typedNote, setTypedNote] = useState<{ text: string; ok: boolean } | null>(null);
  const typedTimer = useRef<number | undefined>(undefined);
  const [readingFiles, setReadingFiles] = useState(false);
  const fileGeneration = useRef(0);
  const readingNow = useRef(false);
  /** When the person last sent a message (a split sentence is joined within a while). */
  const lastUserAt = useRef(0);
  useEffect(() => () => { fileGeneration.current++; window.clearTimeout(typedTimer.current); }, []);
  const clearAttachments = () => { fileGeneration.current++; readingNow.current = false; setReadingFiles(false); setPics([]); setDocuments([]); setFileError(""); };
  const picker = useRef<HTMLInputElement>(null);
  const addPictures = async (files: Iterable<Blob>) => {
    if (readingNow.current) return;
    const generation = ++fileGeneration.current;
    readingNow.current = true; setReadingFiles(true); setFileError("");
    try {
      const chosen = Array.from(files);
      if (chosen.length > 4) setFileError("Choose up to 4 files at a time.");
      for (const blob of chosen.slice(0, 4)) {
        try {
          const file = blob instanceof File ? blob : new File([blob], "Pasted picture", { type: blob.type });
          const ready = await readChatFile(file);
          if (generation !== fileGeneration.current) return;
          if (ready.kind === "image") setPics((p) => [...p, ready.data].slice(0, 4));
          else setDocuments((p) => [...p, ready].slice(0, 4));
        } catch (e) { if (generation === fileGeneration.current) setFileError(String(e).replace(/^Error:\s*/, "")); }
      }
    } finally { if (generation === fileGeneration.current) { readingNow.current = false; setReadingFiles(false); } }
  };
  // A still from the Island's camera ("Ask Izuki about this"): it waits in
  // shared storage too, so it arrives even when Chat opens after the event.
  useEffect(() => {
    const take = (picture: unknown) => {
      if (typeof picture !== "string" || !picture.startsWith("data:image/")) return;
      setPics((p) => {
        if (p.includes(picture)) return p;
        if (p.length >= 4) {
          // Full: never push out a picture already chosen.
          return p;
        }
        return [...p, picture];
      });
      requestAnimationFrame(() => input.current?.focus());
    };
    try {
      const waiting = localStorage.getItem(CAMERA_PICTURE_KEY);
      localStorage.removeItem(CAMERA_PICTURE_KEY);
      take(waiting);
    } catch { /* storage is optional */ }
    const off = on<string>(EV.chatPicture, (picture) => {
      try { localStorage.removeItem(CAMERA_PICTURE_KEY); } catch { /* storage is optional */ }
      take(picture);
    });
    return () => void off.then((f) => f());
  }, []);
  // An Island conversation to carry on here ("Continue in Chat"): it joins
  // this chat, so the next message follows on from it.
  useEffect(() => {
    type Handoff = { title?: string; where?: string; turns?: Array<{ role: string; content: string }> };
    const take = (h: Handoff | null) => {
      const turns = (h?.turns ?? []).filter((t) => (t.role === "user" || t.role === "assistant") && typeof t.content === "string" && t.content.trim());
      if (!turns.length) return;
      const from: Msg = { role: "user", content: `From the Island (${h?.where || "my screen"}):`, note: true };
      setChatMsgs((m) => [...m, from, ...turns.map((t) => ({ role: t.role as Msg["role"], content: t.content }))]);
      requestAnimationFrame(() => input.current?.focus());
    };
    try {
      const waiting = localStorage.getItem(ISLAND_TO_CHAT_KEY);
      localStorage.removeItem(ISLAND_TO_CHAT_KEY);
      if (waiting) take(JSON.parse(waiting));
    } catch { /* storage is optional */ }
    const off = on<Handoff>(EV.chatImport, (h) => {
      try { localStorage.removeItem(ISLAND_TO_CHAT_KEY); } catch { /* storage is optional */ }
      take(h);
    });
    return () => void off.then((f) => f());
  }, []);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const streamId = chatStream;
  /** Ends the request in flight (Stop, a timeout) so nothing is left spinning. */
  const finish = chatFinish;
  const bottom = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const settings = useIzuki((s) => s.settings);
  const patch = useIzuki((s) => s.patchSettings);
  const settingsLoaded = useIzuki((s) => s.settingsLoaded);
  const openSetup = useIzuki((s) => s.setSetupOpen);
  const noBrain = settingsLoaded && !brainReady(settings);
  // The chat scrolls in the window's <main> (classic and stage layouts), not
  // inside its own card. Follow streaming text only while the reader is at
  // the bottom; scrolling up during a reply must keep their place instead of
  // snapping back on the next token.
  const [showJump, setShowJump] = useState(false);
  const scroller = useRef<HTMLElement | null>(null);
  const following = useRef(true);
  const autoTop = useRef(0);
  const streaming = useRef(busy);
  streaming.current = busy;

  const scrollToEnd = (box: HTMLElement) => {
    box.scrollTop = box.scrollHeight;
    autoTop.current = box.scrollTop;
  };

  useEffect(() => {
    const box = findScrollParent(bottom.current);
    if (!box) return;
    scroller.current = box;
    following.current = true;
    setShowJump(false);
    scrollToEnd(box);
    const onScroll = () => {
      const near = isAtBottom(box);
      if (near) {
        following.current = true;
        autoTop.current = box.scrollTop;
        setShowJump(false);
        return;
      }
      // A scroll event queued by our own follow-scroll can arrive after the
      // next token already grew the card. That is not the reader scrolling up.
      if (following.current && box.scrollTop >= autoTop.current - 1) return;
      following.current = false;
      if (streaming.current) setShowJump(true);
    };
    box.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      box.removeEventListener("scroll", onScroll);
    };
  }, [session]);

  useEffect(() => {
    const box = scroller.current ?? findScrollParent(bottom.current);
    if (!box) return;
    // The wheel/keyboard may have moved the page before its scroll event fires.
    if (following.current && box.scrollTop < autoTop.current - 1) following.current = false;
    if (followActionFor(following.current) === "follow") {
      scrollToEnd(box);
      setShowJump(false);
    } else if (msgs.length) {
      setShowJump(true);
    } else {
      setShowJump(false);
    }
  }, [msgs]);

  const jumpToLatest = () => {
    const box = scroller.current ?? findScrollParent(bottom.current);
    following.current = true;
    setShowJump(false);
    if (box) scrollToEnd(box);
  };

  const refreshReminders = useCallback(() => void api.remindersList().then(setReminders).catch(() => undefined), []);
  useEffect(() => {
    refreshReminders();
    const off = on<void>(EV.remindersChanged, refreshReminders);
    // "in 2 hours" becomes "today at…" as the day moves on.
    const tick = setInterval(refreshReminders, 60_000);
    return () => {
      void off.then((f) => f());
      clearInterval(tick);
    };
  }, [refreshReminders]);

  /**
   * One conversation, not two. This tab keeps its own saved transcript for
   * display, but every turn is also published to the conversation the orb, the
   * hands-free bar and the floating chat share — so typing "continue" there
   * carries on this thread instead of opening a fresh one. It works both ways:
   * the first time the tab is opened with nothing in it, the orb's conversation
   * is brought in, so the thread the user was already on is where they land.
   */
  const importedRef = useRef(false);
  useEffect(() => {
    if (importedRef.current) return;
    importedRef.current = true;
    const shared = recentHistory().filter((t) => t.content.trim());
    if (!shared.length) return;
    setMsgs((m) => (m.length ? m : shared.map((t) => ({ role: t.role, content: t.content }))));
  }, []);
  // Only what this tab adds from here on. Publishing the whole saved
  // transcript would push the live conversation out of the short shared
  // window the orb is using — so opening this tab would end the thread the
  // user was in the middle of.
  // Measured per chat: a New chat, an opened saved chat or a cleared one
  // starts again from what it holds now (never publishing an old transcript,
  // never hiding the new turns behind the last chat's length).
  const baseline = useRef<{ session: string; from: number } | null>(null);
  useEffect(() => {
    const b = baseline.current;
    if (!b || b.session !== session || msgs.length < b.from) {
      baseline.current = { session, from: msgs.length };
      return;
    }
    shareHistory(msgs.slice(b.from).map(({ role, content }) => ({ role, content })), session);
  }, [msgs, session]);

  /** Coding mode on, and its project (remembered on this PC). */
  const [code, setCode] = useState(() => {
    try {
      return localStorage.getItem(CODE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [project, setProject] = useState(() => {
    try {
      return localStorage.getItem(PROJECT_KEY) ?? "";
    } catch {
      return "";
    }
  });
  /** Ask which project (the folder picker); remembered. "" when cancelled. */
  const pickProject = useCallback(async (): Promise<string> => {
    const picked = await api.codingPickFolder().catch(() => null);
    if (!picked) return "";
    setProject(picked);
    try {
      localStorage.setItem(PROJECT_KEY, picked);
    } catch {
      /* only a convenience */
    }
    return picked;
  }, []);

  /** Deep research on (remembered on this PC). */
  const [deep, setDeep] = useState(() => {
    try {
      return localStorage.getItem(DEEP_KEY) === "1";
    } catch {
      return false;
    }
  });

  const send = useCallback(
    /**
     * `here`: carry on in the last reply instead of starting a new one —
     * after Allow / No, the result and the answer land in the same message
     * as the card, the way Claude Code shows a job: steps, then the answer.
     */
    async (text: string, note = false, here = false, images: string[] = [], attached: ChatAttachment[] = [], recall = true) => {
      let t = text.trim() || (attached.length ? "Explain these files." : images.length ? "What's in this picture?" : "");
      if (!t || busy || readingNow.current) return;
      const originalPrompt = text.trim();
      // "Continue" / "try again": the last thing asked, again — not a new
      // question for the AI to guess at (it once sent "continue" off to the
      // connected apps).
      const AGAIN = /^(?:continue|go on|keep going|carry on|try again|again|retry|do it again|finish it)[.!]*$/i;
      if (!note && AGAIN.test(t)) {
        const before = [...msgs].reverse().find((m) => m.role === "user" && m.content.trim() && !AGAIN.test(m.content.trim()));
        const last = msgs[msgs.length - 1];
        const record = last?.role === "assistant" && last.content.trim() === CUT_SHORT ? doneRecord(last) : "";
        if (before && record) {
          // It closed mid-task: carry the completed steps into the resume, so
          // the AI checks the page instead of replaying the original request.
          t = resumePrompt(before.content.trim(), record);
        } else if (before) {
          // Spelled out, so it goes where that request belongs and the
          // conversation still carries on from where it was.
          t = `Continue with my last request: ${before.content.trim()}`;
        }
      }
      // The rest of a sentence sent a moment ago ("remind me to" … "call mum
      // at 6") is one request: every quick lane below reads only this message,
      // so without this the second half was judged on its own as a new chat.
      if (!note && !here && originalPrompt) {
        const prev = [...msgs].reverse().find((m) => m.role === "user" && !m.note);
        if (prev && continuesPrevious(prev.content, t, Date.now() - lastUserAt.current)) t = joinContinued(prev.content, t);
        lastUserAt.current = Date.now();
      }
      // "clear chat" / "start over" — just wipe it, don't ask the AI.
      if (!note && /^(clear|reset|wipe|empty|start over|new)( (the|this|our|my))? ?(chat|conversation|messages|history|it|over)?$/i.test(t)) {
        stop();
        setMsgs([]);
        clearAttachments();
        setDraft("");
        return;
      }
      if (!note) setDraft((d) => (d.trim() === text.trim() ? "" : d));
      // Typing "allow" / "yes" / "no" answers the card that's waiting — the
      // way the orb's chat bar does — instead of asking the AI about it.
      if (!note) {
        const bare = t.toLowerCase().replace(/[.!]+$/, "").trim();
        const last = msgs.length - 1;
        const waiting = !!msgs[last]?.action && !msgs[last]?.action?.state;
        const yes = /^(?:allow|allow it|yes|yep|yeah|yes do it|go ahead|do it|run it|ok|okay|sure|please do)$/.test(bare);
        const no = /^(?:no|nope|don'?t|do not|cancel|stop|don'?t do it)$/.test(bare);
        if (waiting && (yes || no)) {
          void answerRef.current(last, yes);
          return;
        }
        if (!waiting && /^(?:allow|allow it)$/.test(bare)) {
          setMsgs((m) => [...m, { role: "user", content: t }, { role: "assistant", content: "Nothing's waiting for your OK right now — tell me what you'd like me to do, and I'll show you before anything runs (or turn on ⚡ Auto to skip asking)." }]);
          return;
        }
      }
      const hasChatContext = msgs.some((m) => m.role === "user" && m.content.trim() && !clarificationFor(m.content, false)) || images.length > 0 || attached.length > 0;
      // "answer" / "answer this" is already a complete request: don't stop a
      // first turn at "Which question do you mean?" before the answer branch.
      const ask = !note && !here && !answersOnScreenQuestion(t) ? clarificationFor(t, hasChatContext) : null;
      if (ask) {
        setMsgs((m) => [...m, { role: "user", content: t }, { role: "assistant", content: ask }]);
        return;
      }
      await useIzuki.getState().flushSettings().catch(() => undefined);
      // Directions pasted from another AI or a guide ("1. Open Settings
      // 2. Click…"): Izuki does them on the screen instead of explaining them.
      if (!note && !here && !images.length && !attached.length && looksLikeDirections(t)) {
        setMsgs((m) => [
          ...m,
          { role: "user", content: t },
          { role: "assistant", content: "On it — I'll follow those steps on your screen, one by one. 🖥️ Press Esc to stop me." },
        ]);
        void sendChatCommand(t);
        return;
      }
      // Worth keeping: the next time the floating chat is open, this prompt is
      // one click away instead of retyped. Internal notes ("allow" results,
      // carry-on text) are not what the owner typed, so they stay out.
      if (!note && recall) rememberPrompt(originalPrompt);
      if (images.length) setPics([]);
      if (attached.length) setDocuments([]);
      // Earlier replies carry what really happened (the steps, the tools
      // used, an allowed command's output), so "u done?" and "keep going"
      // are answered from facts, not memory (chatHistory.ts doneRecord).
      const history = [...msgs.filter((m) => !m.failed && !m.screen), { role: "user" as const, content: t, images, documents: attached }].map((m) => ({
        role: m.role,
        content: m.content + (doneRecord(m) || attachmentContext(m.documents ?? [])),
        ...(m.images?.length ? { images: m.images } : {}),
      }));
      if (here) {
        setMsgs((m) => {
          if (!m.length) return m;
          const copy = m.slice();
          copy[copy.length - 1] = { ...copy[copy.length - 1], content: "", status: undefined, failed: undefined, retry: undefined };
          return copy;
        });
      } else {
        setMsgs((m) => [
          ...m,
          { role: "user", content: t, note, images: images.length ? images : undefined, documents: attached.length ? attached : undefined },
          { role: "assistant", content: "", status: firstStatus(t) },
        ]);
      }
      setBusy(true);
      const id = Date.now();
      streamId.current = id;
      let raw = "";
      const setLast = (patch: Partial<Msg> | ((last: Msg) => Partial<Msg>)) =>
        setMsgs((m) => {
          if (streamId.current !== id) return m;
          if (!m.length) return m;
          const copy = m.slice();
          const last = copy[copy.length - 1];
          copy[copy.length - 1] = { ...last, ...(typeof patch === "function" ? patch(last) : patch) };
          return copy;
        });
      // A short yes may answer something Izuki offered (offers.rs) — heard
      // before Code or Deep mode take the message.
      // (With a picture or a note, it's about those: the chat sees them.)
      if (!images.length && !attached.length && !note && !here && YES_REPLY.test(t) && t.trim().split(/\s+/).length <= 6) {
        const said = await api.instantCommand(t).catch(() => null);
        if (said) {
          setLast({ content: said, status: undefined });
          if (streamId.current === id) { streamId.current = null; setBusy(false); }
          return;
        }
      }
      // Coding mode (coding.rs): the task goes to Izuki's coding agent, in a
      // separate copy of the project.
      if (code && !note && !here) {
        const where = project || (await pickProject());
        if (!where) {
          setLast({ content: "Pick the project folder first (the 📁 next to Code), then ask again.", status: undefined });
          if (streamId.current === id) {
            streamId.current = null;
            setBusy(false);
          }
          return;
        }
        setLast({ status: undefined, coding: { project: where, phase: "working", steps: [], todo: [], files: [], task: id } });
        // This task's own message (by its id), so updates still land after Stop.
        const setThis = (patch: Partial<Msg> | ((m: Msg) => Partial<Msg>)) =>
          setMsgs((all) => all.map((x) => (x.coding?.task === id ? { ...x, ...(typeof patch === "function" ? patch(x) : patch) } : x)));
        await runCoding(id, where, t, history, setThis, finish);
        if (streamId.current === id) {
          streamId.current = null;
          setBusy(false);
        }
        return;
      }
      // Deep research (research.rs): many searches, many pages, an answer
      // with its sources — with the Deep switch on, or "research …".
      //
      // Never for a question about Izuki itself. With Deep on, "what are
      // Izuki's new features" ran ten web searches and read back GitHub pages
      // for releases a hundred versions old. The chat carries this build's own
      // release notes for exactly that question (selfknow.rs); the web can
      // only get it wrong.
      const aboutIzuki = !note && !here && !images.length && !attached.length ? await api.aboutIzuki(t) : false;
      if (streamId.current !== id) return;
      const researchQ = !note && !here && !images.length && !aboutIzuki ? (deep ? t : researchAsk(t, !!msgs[msgs.length - 1]?.research)) : null;
      if (researchQ) {
        setLast({ status: undefined, research: { question: researchQ, phase: "working", steps: [], sources: [] } });
        await runResearch(id, researchQ, history, setLast, finish);
        if (streamId.current === id) {
          streamId.current = null;
          setBusy(false);
        }
        return;
      }
      // "Open Chrome", "launch Notepad", "go to amazon.com": the same local
      // shortcut the orb and voice already take — Windows starts it at once,
      // with no brain to wait on. Typed here it used to become a job for the
      // screen agent, which on a slow or rate-limited free brain could spend
      // the better part of a minute on what Windows does in a blink.
      if (!note && !here && !images.length && !attached.length) {
        const instant = parseInstant(t);
        if (instant) {
          const appName = instant.name.charAt(0).toUpperCase() + instant.name.slice(1);
          let opened: string | null = null;
          if (instant.kind === "play") {
            const title = await api.playYoutube(instant.name).catch(() => null);
            opened = title ? `Playing ${title}.` : `Here's ${instant.name} on YouTube — pick the one you want.`;
          } else {
            if (instant.kind === "app") {
              opened = await api.openApp(instant.name).then(() => `Opening ${appName}.`).catch(() => null);
            }
            // Not installed by that name: a known site still opens straight away.
            if (!opened && instant.url) {
              opened = await api.openUrl(instant.url).then(() => `Opening ${appName}.`).catch(() => null);
            }
          }
          if (opened) {
            if (streamId.current !== id) return;
            setLast({ content: opened, status: undefined });
            streamId.current = null;
            setBusy(false);
            return;
          }
        }
      }
      // "Answer this" / "what's the answer to number 3": read the actual
      // question on screen. This used to fall through to the Study-log
      // fallback and reply "Study log off. What's already saved stays in
      // Notes." instead of answering.
      if (!note && !here && !images.length && !attached.length && !isNoteStudyPrompt(t) && !MISSION_ADD.test(t) && wantsDirectAnswer(t)) {
        // The user turn and its reply bubble were already added above. Ask the
        // same screen agent the voice path uses, then put its answer in this
        // bubble: calling sendChatCommand() here would speak the answer while
        // leaving this chat stuck on "Reading…" forever.
        setLast({ content: "Reading the question on your screen… 👀", status: undefined });
        // Stop calls finish.current before clearing the stream, so this can
        // replace the placeholder even though the late native result is ignored.
        const finishReading = (why: string) => setLast({ content: why || "Stopped.", status: undefined });
        finish.current = finishReading;
        try {
          const plan = await api.submitVoiceCommand(answerOnScreenPrompt(t), history);
          if (streamId.current !== id) return;
          setLast({ content: plan.summary?.trim() || "I couldn't read a clear answer on this screen. Give me a clearer view and ask again.", status: undefined });
        } catch (e) {
          if (streamId.current !== id) return;
          setLast({ content: `I couldn't read the question — ${String(e)}`, failed: true, retry: true, status: undefined });
        } finally {
          if (finish.current === finishReading) finish.current = null;
          if (streamId.current === id) { streamId.current = null; setBusy(false); }
        }
        return;
      }
      // The Later list ("remind me later I'm buying…", "what's on my list"): done at once.
      if (!attached.length && (LATER.test(t) || (MAIL_ASK.test(t) && wantsApps(t)) || INSTANT_ASK.test(t) || STORAGE_ASK.test(t) || STUDY_ASK.test(t))) {
        const said = await api.instantCommand(t).catch(() => null);
        // Stop may have been pressed while the mail check ran; never start the
        // apps fallback for a request the person already cancelled.
        if (streamId.current !== id) return;
        if (said) {
          setLast({ content: said, status: undefined });
          if (streamId.current === id) { streamId.current = null; setBusy(false); }
          return;
        }
        if (STUDY_ASK.test(t) && !answersOnScreenQuestion(t)) {
          setLast({ content: "Open the quiz or assignment in your browser, then ask again — I can answer the question you point at, or walk you through it. I won't submit it for you.", status: undefined });
          if (streamId.current === id) { streamId.current = null; setBusy(false); }
          return;
        }
      }
      if (!attached.length && wantsApps(t)) {
        setLast({ content: "Checking your connected apps…" });
        try {
          const a = await api.appsAsk(history);
          setLast({ content: a.text, links: a.links.length ? a.links : undefined });
        } catch (e) {
          setLast({ content: `I couldn't reach your apps — ${String(e)}`, failed: true, retry: true });
        } finally {
          if (streamId.current === id) { streamId.current = null; setBusy(false); }
        }
        return;
      }
      await new Promise<void>((resolveRaw) => {
        let settled = false;
        const resolve = () => {
          if (settled) return;
          settled = true;
          clearTimeout(slow);
          finish.current = null;
          resolveRaw();
        };
        // Nothing at all for a while: the brain isn't answering. Say so plainly
        // instead of spinning forever.
        let slow = setTimeout(() => {
          if (raw) return;
          void api.chatCancel(id);
          void off.then((f) => f());
          setLast({
            content: "My AI brain didn't answer. Check your internet and Settings → Izuki's brain, then try again.",
            failed: true,
            retry: true,
          });
          resolve();
        }, FIRST_WORDS_MS);
        finish.current = (why: string) => {
          void off.then((f) => f());
          if (!raw) setLast({ content: why, failed: true, retry: true });
          resolve();
        };
        const giveUp = () => {
          if (raw) return;
          void api.chatCancel(id);
          void off.then((f) => f());
          setLast({
            content: "My AI brain didn't answer. Check your internet and Settings → Izuki's brain, then try again.",
            failed: true,
            retry: true,
          });
          resolve();
        };
        const off = on<{ id: number; text: string; done: boolean; error: string | null; status?: string; action?: Msg["action"]; step?: string; call?: ToolCall }>(EV.chatDelta, (d) => {
          if (d.id !== id || settled) return;
          // A tool it used: a card in this reply, and the wait starts over.
          if (d.call) {
            clearTimeout(slow);
            slow = setTimeout(giveUp, FIRST_WORDS_MS);
            const c = d.call;
            setLast((last) => ({ calls: [...(last.calls ?? []), c].slice(-12) }));
            return;
          }
          // A step it took: a line in this reply, and the wait starts over.
          if (d.step) {
            clearTimeout(slow);
            slow = setTimeout(giveUp, FIRST_WORDS_MS);
            const step = d.step;
            setLast((last) => ({ steps: [...(last.steps ?? []), step].slice(-12) }));
            return;
          }
          // It wants to save a file or run a command: ask, and stop here.
          if (d.action) {
            void off.then((f) => f());
            // An earlier card in this same reply (a second command) moves into
            // the steps, so the reply keeps one card: the one waiting.
            setLast((last) => ({
              content: d.text || "Okay to do this?",
              action: d.action,
              status: undefined,
              steps: last.action ? [...(last.steps ?? []), `${last.action.state === "denied" ? "✕ Skipped" : "▶ Ran"}: ${last.action.detail.slice(0, 160)}`].slice(-12) : last.steps,
            }));
            resolve();
            return;
          }
          // Looking something up first: show what, and give it time.
          if (d.status) {
            clearTimeout(slow);
            slow = setTimeout(giveUp, FIRST_WORDS_MS);
            setLast({ status: d.status });
            return;
          }
          raw += d.text;
          const shown = raw.replace(REMIND_TAG, " ").trim();
          if (d.done) {
            void off.then((f) => f());
            if (SCREEN.test(raw)) {
              setLast({ content: "That one needs your PC — want me to do it?", screen: true });
            } else if (APPS.test(raw) || wantsApps(t)) {
              // Their email, calendar, files…: the apps lane does it. Say so
              // right away — it can take a little while.
              setLast({ content: "Checking your apps… 🔎" });
              void api
                .appsAsk(history)
                .then((a) => setLast({ content: a.text, links: a.links.length ? a.links : undefined }))
                .catch((e) => setLast({ content: `I couldn't get into your apps — ${String(e)}`, failed: true }))
                .finally(resolve);
              return;
            } else if (!shown) {
              setLast(
                d.error && NEEDS_BRAIN.test(d.error)
                  ? {
                      content: "I don't have a working brain yet 🧠 — let's fix that. It's free and takes about a minute.",
                      failed: true,
                      retry: true,
                      setup: true,
                    }
                  : {
                      content: d.error ? (console.warn("[chat] provider error:", d.error), friendlyProviderError(d.error)) : "Hmm, I lost my words there. Try again?",
                      failed: true,
                      retry: true,
                    }
              );
            } else {
              setLast({ content: providerRefusal(shown) ? `${shown}

${PROVIDER_REFUSAL_NOTE}` : shown });
            }
            resolve();
            return;
          }
          // Hold back while it might still be "[SCREEN]" or "[APPS]".
          if (!/^\s*\[?(S?C?R?E?E?N?|A?P?P?S?)\]?\s*$/i.test(raw)) setLast({ content: shown });
        });
        void off.then(() => {
          if (streamId.current !== id) return resolve();
          api.chatStreamWritten(id, history).catch(() => {
            setLast({ content: "I couldn't reach my AI brain — let's check it's set up.", failed: true, retry: true, setup: true });
            resolve();
          });
        });
      });
      if (streamId.current === id) streamId.current = null;
      setBusy(false);
      input.current?.focus();
    },
    [busy, msgs, deep, code, project, pickProject]
  );
  // The phone's words: sent here once this tab is open and not answering.
  useEffect(() => {
    phoneSend = (t) => void send(t);
    if (!busy) drainPhone();
    return () => { phoneSend = null; };
  }, [send, busy]);

  const stop = () => {
    void api.cancelTask();
    if (streamId.current !== null) void api.chatCancel(streamId.current);
    // Told before the reply is let go, so it can show it stopped.
    finish.current?.("Stopped.");
    streamId.current = null;
    setBusy(false);
  };

  const openRecents = () => {
    setRecentQuery("");
    setRecentsOpen(true);
  };

  /** Leave the current thread, keeping it first unless it is being deleted. */
  const beginChat = (keepCurrent: boolean) => {
    stop();
    clearAttachments();
    // After stop(), so a cut-off reply is saved as stopped.
    if (keepCurrent) saveCurrent();
    const id = newChatId();
    setChatSessionId(id);
    setMsgs([]);
    setRecentsOpen(false);
    setRecentQuery("");
  };

  const startNewChat = () => beginChat(true);

  const openChat = (chat: RecentChat) => {
    if (chat.id !== chatSessionId) {
      stop();
      clearAttachments();
      // The chat being left is saved first (as stopped, if it was mid-reply).
      saveCurrent();
      setChatSessionId(chat.id);
      // Another chat's last line is never the start of the next message here.
      lastUserAt.current = 0;
      // Tidied like a chat reopened after a restart: a reply cut short says
      // so (with Try again) instead of an empty bubble or a "working" card.
      setMsgs(tidy(chat.messages));
    }
    setRecentsOpen(false);
    setRecentQuery("");
  };

  const deleteChat = (chat: RecentChat) => {
    commitRecent(removeSession(recentRef.current, chat.id));
    // Its lines leave the conversation the orb and the phone share, too.
    forgetHistory(chat.id);
    if (chat.id === chatSessionId) beginChat(false);
  };
  /** The chat being renamed, and the title typed so far. */
  const [renaming, setRenaming] = useState<{ id: string; title: string } | null>(null);
  const finishRename = (save: boolean) => {
    if (save && renaming?.title.trim()) commitRecent(renameSession(recentRef.current, renaming.id, renaming.title));
    setRenaming(null);
  };
  /** A PC checkup is on its way (guards a double click before `busy` is set). */
  const checkupBusy = useRef(false);
  // Clearing every chat takes two clicks, like deleting one; it disarms after 4 s.
  const [armedClear, setArmedClear] = useState(false);
  useEffect(() => {
    if (!armedClear) return;
    const t = setTimeout(() => setArmedClear(false), 4000);
    return () => clearTimeout(t);
  }, [armedClear]);
  const clearAllChats = () => {
    if (!recentRef.current.length) return;
    if (!armedClear) {
      setArmedClear(true);
      return;
    }
    setArmedClear(false);
    commitRecent([]);
    forgetHistory(null);
    beginChat(false); setRecentsOpen(false); setRecentQuery("");
  };

  // Deleting takes two clicks (the first turns the trash into "Delete?"), so a
  // stray click beside the pin can't lose a whole chat; it disarms after 4 s.
  const [armedDelete, setArmedDelete] = useState<string | null>(null);
  useEffect(() => {
    if (!armedDelete) return;
    const t = setTimeout(() => setArmedDelete(null), 4000);
    return () => clearTimeout(t);
  }, [armedDelete]);

  /** Keep a chat at the top; pins survive updates and the recent cap. */
  const togglePin = (chat: RecentChat) => {
    commitRecent(pinSession(recentRef.current, chat.id, !chat.pinned));
  };

  const shownRecent = searchSessions(recent, recentQuery);

  // Pressing Enter while it's working stops the work and sends what you typed
  // (see the composer). Nothing you type during a lab is lost, and the app
  // doesn't sit there deaf until the task ends on its own.
  useEffect(() => {
    if (busy || !queued) return;
    const q = queued;
    setQueued(null);
    void send(q.text, false, false, q.pics, q.docs);
  }, [busy, queued, send]);

  /** Allow / No on a change it asked to make; tell it what happened. */
  const answer = async (i: number, allow: boolean) => {
    const a = msgs[i]?.action;
    if (!a || a.state || busy) return;
    const mark = (state: NonNullable<Msg["action"]>["state"]) =>
      setMsgs((m) => m.map((x, j) => (j === i && x.action ? { ...x, action: { ...x.action, state } } : x)));
    mark(allow ? "working" : "denied");
    let result: string;
    try {
      result = await api.chatAction(a.id, allow);
    } catch (e) {
      result = `It didn't work: ${String(e)}`;
    }
    if (allow) {
      mark("allowed");
      // Izuki's proof check ("✓ Checked: Zoom is no longer installed") shows as a step.
      const proof = /\[Proof check: ([^\]]+)\]/.exec(result)?.[1];
      setMsgs((m) => m.map((x, j) => (j === i ? { ...x, ran: result.slice(0, 600), steps: proof ? [...(x.steps ?? []), proof] : x.steps } : x)));
    }
    setTimeout(
      () => void sendRef.current(allow ? `[I allowed it. Result:]\n${result}` : "[I said no — don't do that.]", true, true),
      40
    );
  };

  /** Ask the question before a failed reply again. */
  const retry = (i: number) => {
    const previous = msgs[i - 1];
    const ask = msgs[i - 1]?.role === "user" ? msgs[i - 1].content : undefined;
    if (!ask || busy) return;
    const trimmed = msgs.filter((_, j) => j !== i && j !== i - 1);
    setMsgs(trimmed);
    // Next tick, so `send` sees the trimmed history.
    setTimeout(() => void sendRef.current(ask, false, false, previous?.images ?? [], previous?.documents ?? []), 40);
  };

  const answerRef = useRef(answer);
  answerRef.current = answer;
  const sendRef = useRef(send);
  sendRef.current = send;

  /** The box grows with what's in it — a paragraph, not a slit. */
  const grow = () => {
    const box = input.current;
    if (!box) return;
    box.style.height = "auto";
    box.style.height = `${Math.min(200, Math.max(38, box.scrollHeight))}px`;
  };

  /** The words being heard right now (rough), shown in the live strip. */
  const [partial, setPartial] = useState("");
  /** A calm note after an empty or unclear listen (cleared by typing or Dismiss). */
  const [micNote, setMicNote] = useState<string | null>(null);
  const [micErrorHidden, setMicErrorHidden] = useState(false);

  // Spoken words land in the box, editable, and wait for Enter like anything
  // typed — a misheard name is then a two-second fix instead of a lost
  // question you have to say all over again.
  const dictation = useDictation(
    (heard) => {
      const said = heard.trim();
      setPartial("");
      if (!said) return;
      setMicNote(null);
      // Hands-free users keep the old flow: it sends the moment it is heard.
      if (settings.dictation_autosend) {
        void send(said);
        return;
      }
      setDraft((d) => (d.trim() ? `${d.trim()} ${said}` : said));
      requestAnimationFrame(() => {
        const box = input.current;
        if (!box) return;
        box.focus();
        box.selectionStart = box.selectionEnd = box.value.length;
        grow();
      });
    },
    {
      // The same voice-level event the overlay uses, so the welcome orb and
      // the rest of the stage can follow your voice too.
      onLevel: (level) => void emit(EV.voiceLevel, level),
      onPartialText: (text) => setPartial(text),
      onNothing: (why) => {
        setPartial("");
        if (why === "unclear") setMicNote("Didn't catch words — try again, or type it.");
        else if (why === "silence" || why === "cancelled") setMicNote("Didn't hear anything — try again, or type it.");
      },
    }
  );
  const micError = dictation.error && !micErrorHidden ? dictation.error : null;
  // Only a microphone/permission problem wears the problem colour; words the
  // model could not make out stay a calm notice.
  const micTone = micError && /^(Microphone|No microphone|Couldn't open)/.test(micError) ? "error" : "notice";
  const micNotice = micError ?? micNote;
  const announced = dictation.listening
    ? "Listening. Speak now."
    : dictation.transcribing
      ? "Writing down what you said."
      : (micError ?? micNote ?? "");
  const cancelDictation = dictation.cancel;
  const listeningNow = dictation.listening;
  const transcribingNow = dictation.transcribing;

  // Esc stops a listen at once; the draft in the box is left exactly as it was.
  useEffect(() => {
    if (!listeningNow || recentsOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      cancelDictation();
      setPartial("");
      setMicNote(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [listeningNow, recentsOpen, cancelDictation]);

  const toggleMic = () => {
    if (listeningNow) {
      dictation.stop();
      return;
    }
    if (transcribingNow) {
      // Still writing down the last words: a second click puts them away.
      cancelDictation();
      setPartial("");
      setMicNote(null);
      return;
    }
    if (busy) return;
    setMicNote(null);
    setMicErrorHidden(false);
    setPartial("");
    dictation.start();
  };

  const doOnPc = (i: number) => {
    if (busy) return;
    const ask = [...msgs.slice(0, i)].reverse().find((m) => m.role === "user")?.content;
    if (!ask) return;
    // The offer is used up: neither the big button nor a reply "Do on my PC"
    // may appear again under the "On it" line.
    setMsgs((m) => m.map((x, j) => (j === i ? { ...x, content: "On it — watch your screen. 🖥️", screen: false, screenRan: true } : x)));
    // The marker is the user pressing the button: it bypasses the local
    // shortcuts (including the assignment coach) so the screen agent actually
    // does the task instead of turning it into another plan.
    void sendChatCommand(`[DO IT] On my screen, do this for me: actually do it, don't explain the steps. Stop before submitting, sending or deleting anything.\n\n${ask}`);
  };

  /** Type text into the app behind Izuki — exactly as written, with no AI in
   *  the middle and nothing sent or submitted. This is the keyboard path for
   *  words the user already has (a draft, notes, a journal they wrote). */
  const typeText = async (text: string) => {
    if (!text.trim()) return;
    const ok = await api.typeHere(text).catch(() => false);
    setTypedNote({
      text: ok ? "Typed it on your PC — nothing was sent or submitted." : "I couldn't type there — click into the text box first, then try again.",
      ok,
    });
    window.clearTimeout(typedTimer.current);
    typedTimer.current = window.setTimeout(() => setTypedNote(null), 5000);
  };

  return (
    <>
      {/* ------------------------------------------------ the Later list */}
      <LaterCard />

      {/* ------------------------------------------------ reminders */}
      <AnimatePresence initial={false}>
        {reminders.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="izk-card p-[12px]"
          >
            <div className="mb-1.5 flex items-center gap-2 text-[12px] font-semibold text-izk-ink">
              <AlarmClock size={13} strokeWidth={2.4} className="text-izk-teal" /> Reminders
            </div>
            <div className="flex flex-col gap-1">
              {reminders.map((r) => (
                <div key={r.id} className="group flex items-center gap-2 rounded-[10px] px-1.5 py-1 hover:bg-white/5">
                  <span className="shrink-0 text-[10.5px] font-medium text-izk-teal">{when(r.at)}</span>
                  <span className="min-w-0 flex-1 truncate text-[12px] text-izk-ink">
                    {r.alarm ? "⏰ " : ""}
                    {r.text}
                    {r.repeat ? <span className="text-izk-muted"> · {r.repeat === "daily" ? "every day" : r.repeat === "weekdays" ? "weekdays" : r.repeat === "weekends" ? "weekends" : r.repeat.replace(/,/g, ", ")}</span> : null}
                  </span>
                  <button
                    type="button"
                    aria-label="Delete reminder"
                    onClick={() => {
                      setReminders((all) => all.filter((x) => x.id !== r.id));
                      void api.reminderRemove(r.id);
                    }}
                    className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-izk-muted opacity-0 transition-opacity hover:text-izk-danger group-hover:opacity-100"
                  >
                    <X size={12} strokeWidth={2.4} />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ------------------------------------------------ the chat */}
      <div className="izk-card izk-chat-card relative flex min-h-[420px] flex-col p-0">
        {recentsOpen && (
          <motion.div
            key="recent-chats"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="izk-chat-recents-layer absolute inset-0 z-30"
          >
              <button
                type="button"
                aria-label="Close recent chats"
                onClick={() => setRecentsOpen(false)}
                className="absolute inset-0 h-full w-full bg-black/45"
              />
              <motion.aside
                id="izuki-recent-chats"
                role="dialog"
                aria-modal="true"
                aria-label="Recent chats"
                ref={recentsDialog}
                tabIndex={-1}
                initial={{ x: -18, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="izk-chat-recents absolute inset-y-0 left-0 flex w-[86%] max-w-[316px] flex-col"
              >
                <div className="flex items-start justify-between border-b border-white/8 px-3.5 py-3">
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-izk-ink">Recent chats</div>
                    <div className="mt-0.5 text-[10.5px] text-izk-muted">Saved on this PC</div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close recent chats"
                    onClick={() => setRecentsOpen(false)}
                    className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-izk-muted transition hover:bg-white/10 hover:text-izk-ink"
                  >
                    <X size={14} strokeWidth={2.4} />
                  </button>
                </div>
                {recent.length > 0 && (
                  <div className="px-2 pt-2">
                    <input
                      value={recentQuery}
                      onChange={(event) => setRecentQuery(event.target.value)}
                      placeholder="Search chats"
                      aria-label="Search recent chats"
                      data-izk-recents-initial
                      className="izk-field h-[36px] w-full px-2.5 text-[16px] sm:h-[30px] sm:text-[11.5px]"
                    />
                  </div>
                )}
                <div className="min-h-0 flex-1 overflow-y-auto p-1.5">
                  {shownRecent.length > 0 ? (
                    shownRecent.map((chat) => (
                      <div
                        key={chat.id}
                        className={cx(
                          "group flex items-stretch rounded-[10px] transition-colors",
                          chat.id === session ? "bg-white/[0.065]" : "hover:bg-white/[0.04]"
                        )}
                      >
                        {renaming?.id === chat.id ? (
                          <form
                            className="min-w-0 flex-1 px-1.5 py-1.5"
                            onSubmit={(e) => {
                              e.preventDefault();
                              finishRename(true);
                            }}
                          >
                            <input
                              autoFocus
                              value={renaming.title}
                              maxLength={80}
                              aria-label={`New name for ${chat.title}`}
                              onChange={(e) => setRenaming({ id: chat.id, title: e.target.value })}
                              onKeyDown={(e) => {
                                if (e.key === "Escape") {
                                  e.stopPropagation();
                                  finishRename(false);
                                }
                              }}
                              onBlur={() => finishRename(true)}
                              className="izk-field izk-no-drag h-[30px] w-full px-2 text-[12px]"
                            />
                          </form>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openChat(chat)}
                            aria-current={chat.id === session ? "true" : undefined}
                            className="min-w-0 flex-1 px-2.5 py-2 text-left"
                          >
                            <span className="block truncate text-[12px] font-medium text-izk-ink">{chat.title}</span>
                            <span className="mt-0.5 block truncate text-[10.5px] text-izk-muted">
                              {timeAgo(chat.at)} · {chat.messages.length} {chat.messages.length === 1 ? "message" : "messages"}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`Rename ${chat.title}`}
                          title="Rename chat"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => (renaming?.id === chat.id ? finishRename(true) : setRenaming({ id: chat.id, title: chat.title }))}
                          className="flex w-[26px] shrink-0 items-center justify-center text-izk-muted/60 transition hover:text-izk-ink"
                        >
                          <Pencil size={11} strokeWidth={2.2} />
                        </button>
                        <button
                          type="button"
                          aria-label={`${chat.pinned ? "Unpin" : "Pin"} ${chat.title}`}
                          aria-pressed={!!chat.pinned}
                          title={chat.pinned ? "Unpin chat" : "Pin to top"}
                          onClick={() => togglePin(chat)}
                          className={cx(
                            "flex w-[26px] shrink-0 items-center justify-center transition",
                            chat.pinned ? "text-amber-300/90 hover:text-amber-200" : "text-izk-muted/60 hover:text-izk-ink"
                          )}
                        >
                          <Pin size={12} strokeWidth={2.2} fill={chat.pinned ? "currentColor" : "none"} />
                        </button>
                        <button
                          type="button"
                          aria-label={armedDelete === chat.id ? `Confirm: delete ${chat.title}` : `Delete ${chat.title}`}
                          title={armedDelete === chat.id ? "Click again to delete" : "Delete chat"}
                          onClick={() => {
                            if (armedDelete === chat.id) {
                              setArmedDelete(null);
                              deleteChat(chat);
                            } else setArmedDelete(chat.id);
                          }}
                          className={cx(
                            "flex shrink-0 items-center justify-center transition",
                            armedDelete === chat.id
                              ? "px-2 text-[10.5px] font-semibold text-izk-danger"
                              : "w-[28px] text-izk-muted/60 hover:text-izk-danger"
                          )}
                        >
                          {armedDelete === chat.id ? "Delete?" : <Trash2 size={12} strokeWidth={2.2} />}
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="px-3 py-8 text-center text-[11.5px] leading-relaxed text-izk-muted">
                      {recent.length ? "No chats match that search." : "Your chats will show up here."}
                    </div>
                  )}
                </div>
                <div className="flex gap-1.5 border-t border-white/8 p-2">
                  <button type="button" onClick={startNewChat} className="flex h-[34px] min-w-0 flex-1 items-center justify-center gap-1.5 rounded-[9px] border border-white/10 bg-white/[0.045] text-[11.5px] font-semibold text-izk-ink transition hover:bg-white/[0.085]"><RotateCcw size={12} strokeWidth={2.4} /> New chat</button>
                  <button type="button" onClick={clearAllChats} disabled={!recent.length} aria-label={armedClear ? "Confirm: delete every saved chat" : "Clear all chats"} title={armedClear ? "Click again to delete every saved chat. Notes and files aren't affected." : "Delete every saved chat (asks first)"} className={cx("flex h-[34px] shrink-0 items-center justify-center rounded-[9px] border transition disabled:opacity-35", armedClear ? "border-red-300/50 bg-red-500/10 px-2.5 text-[11px] font-semibold text-izk-danger" : "w-[36px] border-red-300/20 text-izk-muted hover:border-red-300/40 hover:text-izk-danger")}>{armedClear ? "Delete all?" : <Trash2 size={13} strokeWidth={2.2} />}</button>
                </div>
              </motion.aside>
          </motion.div>
        )}
        <div className="izk-chat-toolbar flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 px-[14px] pt-[12px]">
          <button
            type="button"
            onClick={() => patch({ control_style: settings.control_style === "precision" ? "mouse" : "precision" })}
            className="izk-no-drag min-w-0 truncate text-left text-[10.5px] text-izk-muted transition-colors hover:text-izk-ink"
            title="Tap to switch. Both press real buttons directly and do what they can without clicking. Jarvis mode never uses the pointer; Flexible also uses it for what can't be pressed directly."
          >
            {/* What this button switches, and nothing else ("· Save credits"
                beside it read like a second switch that wasn't there). */}
            {settings.control_style === "precision" ? "⚡ Jarvis mode — no mouse" : "↗ Flexible — direct first, pointer when needed"}
          </button>
          <div className="flex shrink-0 items-center gap-1.5">
            {recent.length > 0 && (
              <button
                type="button"
                ref={historyButton}
                onClick={openRecents}
                aria-label="Recent chats"
                aria-expanded={recentsOpen}
                aria-controls="izuki-recent-chats"
                title="Recent chats"
                className="izk-pill izk-no-drag flex h-[26px] w-[26px] items-center justify-center px-0"
              >
                <History size={13} strokeWidth={2.2} />
              </button>
            )}
            {/* (Ask first ↔ Auto lives once, beside the message box.) */}
            <AirToggle className="h-[26px]" />
            {msgs.length > 0 && (
              <button
                type="button"
                onClick={startNewChat}
                className="izk-pill izk-no-drag h-[26px] px-2.5 text-[11px]"
                title="Start a new chat"
              >
                <RotateCcw size={11} strokeWidth={2.4} /> New chat
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2 px-[14px] py-[12px]">
          {noBrain && (
            <button
              type="button"
              onClick={() => openSetup(true)}
              className="izk-no-drag flex items-center gap-3 rounded-[16px] border border-izk-violet/40 bg-izk-violet/12 p-3 text-left transition-colors hover:bg-izk-violet/18"
            >
              <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-izk-violet/70 to-izk-teal/60">
                <Sparkles size={16} className="text-white" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-izk-ink">Give Izuki a brain first — free, one minute</span>
                <span className="block text-[11px] leading-snug text-izk-muted">Tap here, copy the key on the page that opens, come back. That's it.</span>
              </span>
            </button>
          )}
          {msgs.length === 0 && (
            <div className="izk-chat-welcome flex flex-1 flex-col items-center justify-center gap-3 py-6">
              <div className="izk-chat-intro">
                <span className="izk-chat-avatar" aria-hidden="true">
                  <NovaOrb size={36} />
                </span>
                <div className="min-w-0 text-left">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-izk-muted">IZUKI</div>
                  <div className="mt-0.5 text-[17px] font-semibold tracking-[-0.01em] text-izk-ink">How can I help?</div>
                  <p className="izk-chat-sub">Ask a question, work through a problem, or point at something on your screen.</p>
                </div>
              </div>
              <div className="w-full max-w-[460px]">
                <AirToggle variant="panel" />
              </div>
              <div className="izk-chat-ideas flex flex-wrap justify-center gap-1.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    // One checkup per click, even while settings are still saving.
                    if (checkupBusy.current) return;
                    checkupBusy.current = true;
                    // Worded for the storage report (not PC Care's "is it slow" check).
                    void send("What's taking up space on my PC?", false, false, [], [], false).finally(() => {
                      checkupBusy.current = false;
                    });
                  }}
                  className="izk-pill izk-chat-idea izk-no-drag h-auto border-cyan-300/25 bg-cyan-400/10 px-3 py-1.5 text-left text-[11.5px] text-cyan-100 disabled:opacity-50"
                  title="Look at this PC's drives and folders; nothing is deleted"
                >
                  🩺 PC checkup
                </button>
                {ideas.map((idea) => (
                  <button
                    key={idea.label}
                    type="button"
                    onClick={() => void send(idea.ask, false, false, [], [], false)}
                    className="izk-pill izk-chat-idea izk-no-drag h-auto px-3 py-1.5 text-left text-[11.5px]"
                  >
                    {idea.label}
                  </button>
                ))}
              </div>
              {recent.length > 0 && (
                <button type="button" onClick={openRecents} className="izk-chat-history-link">
                  <History size={12} strokeWidth={2.2} /> Recent chats
                  <ChevronRight size={12} strokeWidth={2.2} />
                </button>
              )}
            </div>
          )}
          {msgs.map((m, i) =>
            m.note ? (
              <div key={i} className="self-center rounded-full bg-white/5 px-2.5 py-0.5 text-[10.5px] text-izk-muted">
                {String(m.content).startsWith("[I allowed")
                  ? "✓ You allowed it"
                  : String(m.content).startsWith("From the Island")
                    ? `🏝️ ${String(m.content).replace(/:$/, "")}`
                    : "✕ You said no"}
              </div>
            ) : (
            <div key={i} className="group flex flex-col">
              <div className={cx("flex max-w-full items-center gap-1", m.role === "user" ? "justify-end" : "justify-start")}>
              {m.role === "user" && m.content && (
                <span className="shrink-0 opacity-70 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
                  <CopyButton text={m.content} label="Copy message" />
                </span>
              )}
              <div
                className={cx(
                  "max-w-[85%] whitespace-pre-wrap break-words rounded-[16px] px-3 py-2 text-[13px] leading-snug",
                  m.role === "user"
                    ? "rounded-br-[6px] text-white"
                    : cx("rounded-bl-[6px] border border-white/8 bg-white/6 text-izk-ink", m.failed && "border-izk-danger/25 bg-izk-danger/[0.055]")
                )}
                style={
                  m.role === "user"
                    ? { background: "linear-gradient(135deg,rgba(124,92,255,0.85),rgba(78,205,196,0.7))" }
                    : undefined
                }
              >
                {m.images?.length ? (
                  <div className="mb-1.5 flex flex-wrap gap-1.5">
                    {m.images.map((src, j) => (
                      <img key={j} src={src} alt="" className="max-h-[140px] max-w-[200px] rounded-[10px] object-cover" />
                    ))}
                  </div>
                ) : null}
                {m.documents?.map((file, j) => <span key={j} className="mb-1 mr-1 inline-block rounded-lg bg-black/15 px-2 py-1 text-[11px]">📎 {file.name}</span>)}
                {m.calls && m.calls.length > 0 && <ToolCards calls={m.calls} />}
                {m.steps && m.steps.length > 0 && !m.calls?.length && <Steps steps={m.steps} />}
                {m.action && (
                  <ActionCard
                    action={m.action}
                    busy={busy}
                    onAnswer={(allow) => void answer(i, allow)}
                    ran={m.ran}
                  />
                )}
                {m.research && <ResearchPanel r={m.research} />}
                {m.coding && (
                  <CodingPanel
                    c={m.coding}
                    onChange={(patch) => setMsgs((all) => all.map((x, j) => (j === i && x.coding ? { ...x, coding: { ...x.coding, ...patch } } : x)))}
                  />
                )}
                {m.failed && m.content && (
                  <div className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-izk-danger/90">
                    <AlertTriangle size={11} strokeWidth={2.4} /> {"Couldn't finish"}
                  </div>
                )}
                {m.content ? (
                  m.role === "assistant" ? <AssistantText text={m.content} /> : m.content
                ) : busy && i === msgs.length - 1 && !m.research && !m.coding ? (
                  <span className={cx("flex items-center gap-1.5 text-izk-muted", (!!m.steps?.length || !!m.action) && "mt-1.5")}>
                    <Loader2 size={13} className="animate-spin" /> {m.status ?? "Thinking…"}
                  </span>
                ) : null}
                {m.research?.phase === "done" && m.content && (
                  <ResearchPanel r={m.research} footer text={m.content} onContinue={i === msgs.length - 1 && !busy ? () => void send("continue the research", false, false, [], [], false) : undefined} />
                )}
                {m.setup && i === msgs.length - 1 && (
                  <button
                    type="button"
                    onClick={() => openSetup(true)}
                    className="izk-btn-primary izk-no-drag mt-2 flex h-[28px] items-center gap-1.5 rounded-full px-3 text-[11.5px]"
                  >
                    <Sparkles size={12} strokeWidth={2.4} /> Set me up
                  </button>
                )}
                {m.retry && i === msgs.length - 1 && (
                  <button
                    type="button"
                    onClick={() => retry(i)}
                    className="izk-pill izk-no-drag mt-2 flex h-[26px] items-center gap-1.5 px-2.5 text-[11px] text-izk-ink"
                  >
                    <RotateCcw size={11} strokeWidth={2.4} /> Try again
                  </button>
                )}
                {m.links?.map(([name, url]) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => void api.openUrl(url)}
                    className="izk-btn-primary mt-2 flex h-[28px] items-center gap-1.5 rounded-full px-3 text-[11.5px]"
                  >
                    <Link2 size={12} strokeWidth={2.4} /> Connect {name}
                  </button>
                ))}
                {m.screen && (
                  <button
                    type="button"
                    onClick={() => doOnPc(i)}
                    disabled={busy}
                    title="Let Izuki do this on your PC now — it asks before anything is sent, deleted or submitted"
                    className="izk-btn-primary izk-no-drag mt-2 flex h-[28px] items-center gap-1.5 rounded-full px-3 text-[11.5px] disabled:opacity-50"
                  >
                    <MonitorSmartphone size={12} strokeWidth={2.4} /> Yes, do it on my PC
                  </button>
                )}
              </div>
              </div>
              {m.role === "assistant" && m.content && !m.failed && !m.screen && !m.screenRan && !(busy && i === msgs.length - 1) && (
                <div className="izk-reply-slot mt-1.5 w-full max-w-[600px]">
                  <ReplyTools
                    text={m.content}
                    onRetry={i === msgs.length - 1 ? () => retry(i) : undefined}
                    onAsk={i === msgs.length - 1 ? (ask) => void send(ask, false, false, [], [], false) : undefined}
                    onDo={i === msgs.length - 1 && !busy && msgs.slice(0, i).some((x) => x.role === "user" && x.content.trim()) ? () => doOnPc(i) : undefined}
                    onType={() => void typeText(m.content)}
                  />
                </div>
              )}
            </div>
            )
          )}
          {showJump && (
            <div className="pointer-events-none sticky bottom-2 z-20 flex justify-end pr-1">
              <button
                type="button"
                onClick={jumpToLatest}
                aria-label="Jump to latest"
                title="Jump to the newest reply"
                className="izk-no-drag pointer-events-auto flex h-[30px] items-center gap-1 rounded-full border border-white/15 bg-izk-base/90 px-3 text-[11px] font-semibold text-izk-ink shadow-[0_6px_18px_rgba(0,0,0,0.4)] backdrop-blur-md transition hover:bg-white/10"
              >
                <ChevronDown size={13} strokeWidth={2.4} />
                Jump to latest
              </button>
            </div>
          )}
          <div ref={bottom} />
        </div>

        <div
          className="izk-chat-composer shrink-0 border-t border-white/8 p-[10px] pb-[max(10px,env(safe-area-inset-bottom))]"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            if (!e.dataTransfer.files.length) return;
            e.preventDefault();
            void addPictures(Array.from(e.dataTransfer.files));
          }}
        >
          {pics.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1.5">
              {pics.map((p, i) => (
                <div key={i} className="relative">
                  <img src={p} alt="" className="h-[56px] w-[56px] rounded-[10px] border border-white/10 object-cover" />
                  <button
                    type="button"
                    aria-label="Remove picture"
                    onClick={() => setPics((all) => all.filter((_, j) => j !== i))}
                    className="absolute -right-1.5 -top-1.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-black/70 text-white"
                  >
                    <X size={10} strokeWidth={2.8} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {documents.length > 0 && <div className="mb-2 flex flex-wrap gap-2">{documents.map((file, i) => <span key={i} className="flex max-w-full items-center gap-2 rounded-lg border border-white/15 px-2 py-1 text-[11px]"><span className="truncate">📎 {file.name}</span><button type="button" aria-label={`Remove ${file.name}`} onClick={() => setDocuments((all) => all.filter((_, j) => j !== i))}><X size={12} /></button></span>)}</div>}
          {readingFiles && <p role="status" className="mb-2 text-[11px] text-izk-muted">Reading your files…</p>}
          {fileError && <p role="alert" className="mb-2 text-[11px] text-izk-danger">{fileError}</p>}
          {typedNote && (
            <p role="status" data-tone={typedNote.ok ? "ok" : "warn"} className={cx("izk-chat-typed-note mb-2 text-[11px]", typedNote.ok ? "text-izk-teal" : "text-amber-200")}>
              {typedNote.text}
            </p>
          )}
          {notKept && (
            <p role="alert" className="mb-2 text-[11px] text-izk-danger">
              {notKept}
            </p>
          )}
          {queued && (
            <p role="status" className="mb-2 flex items-center gap-2 text-[11px] text-izk-muted">
              <span className="min-w-0 truncate">Stopping, then sending: “{queued.text || "your files"}”</span>
              <button type="button" onClick={() => setQueued(null)} className="shrink-0 underline">
                Cancel
              </button>
            </p>
          )}
          <input
            ref={picker}
            type="file"
            accept={CHAT_FILE_TYPES}
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files) void addPictures(Array.from(e.target.files));
              e.target.value = "";
            }}
          />
          <span className="sr-only" role="status" aria-live="polite">{announced}</span>
          {micNotice && (
            <div className="izk-chat-mic-note" data-tone={micTone}>
              <AlertCircle size={13} aria-hidden="true" />
              <span className="izk-chat-mic-note-text">{micNotice}</span>
              <button
                type="button"
                className="izk-chat-mic-dismiss izk-no-drag"
                aria-label="Dismiss microphone message"
                title="Dismiss"
                onClick={() => {
                  setMicErrorHidden(true);
                  setMicNote(null);
                }}
              >
                <X size={12} aria-hidden="true" />
              </button>
            </div>
          )}
          <div
            className={cx("izk-composer izk-chat-box", dictation.listening && "is-listening")}
            data-listening={dictation.listening || undefined}
            data-voice={dictation.listening || dictation.transcribing ? "true" : undefined}
          >
            <div className="izk-composer-line">
              <textarea
                ref={input}
                value={draft}
                rows={1}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (micNote || micError) {
                    setMicNote(null);
                    setMicErrorHidden(true);
                  }
                  grow();
                }}
                onPaste={(e) => {
                  const files = Array.from(e.clipboardData.files);
                  if (!files.length) return;
                  e.preventDefault();
                  void addPictures(files);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (readingNow.current || readingFiles) return;
                    if (busy) {
                      // Interrupt: keep the words, stop what's running, send
                      // this as soon as the stop lands.
                      if (!draft.trim() && !pics.length && !documents.length) return;
                      setQueued({ text: draft, pics, docs: documents });
                      setDraft("");
                      clearAttachments();
                      stop();
                      return;
                    }
                    if (dictation.listening || dictation.transcribing) {
                      cancelDictation();
                      setPartial("");
                    }
                    void send(draft, false, false, pics, documents);
                  }
                }}
                placeholder={dictation.listening ? "Listening… speak, or type here" : deep ? "What should I research?" : "Message Izuki"}
                className="izk-field izk-chat-input izk-no-drag"
              />
              {busy ? (
                <button
                  type="button"
                  onClick={stop}
                  aria-label="Stop"
                  title="Stop"
                  className="izk-chat-send izk-chat-stop izk-no-drag"
                >
                  <Square size={12} strokeWidth={2.6} fill="currentColor" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    // Sending ends a listen first, so late words cannot land in
                    // the empty box after the message is already gone.
                    if (dictation.listening || dictation.transcribing) {
                      cancelDictation();
                      setPartial("");
                    }
                    void send(draft, false, false, pics, documents);
                  }}
                  disabled={readingFiles || (!draft.trim() && !pics.length && !documents.length)}
                  aria-label="Send"
                  title="Send"
                  className="izk-btn-primary izk-chat-send izk-no-drag"
                >
                  <Send size={15} strokeWidth={2.5} />
                </button>
              )}
            </div>
            <div className="izk-composer-tools">
              <div className="izk-composer-group izk-composer-tools-left">
                <button
                  type="button"
                  onClick={() => picker.current?.click()}
                  disabled={readingFiles}
                  aria-label="Add a picture or file"
                  title="Pictures, PDF, Word, PowerPoint, text and code files"
                  className="izk-chat-tool izk-no-drag"
                >
                  <Paperclip size={15} strokeWidth={2.2} />
                </button>
                <button
                  type="button"
                  onClick={toggleMic}
                  disabled={busy}
                  aria-label={dictation.listening ? "Done talking" : dictation.transcribing ? "Cancel writing down" : "Talk instead"}
                  aria-pressed={dictation.listening}
                  title={
                    dictation.transcribing
                      ? "Writing down what you said — click to cancel"
                      : dictation.listening
                        ? "Listening — click the mic again or press Esc to stop"
                        : "Talk instead of typing — click, speak, and your words land here"
                  }
                  className={cx("izk-chat-tool izk-chat-mic izk-no-drag", dictation.listening && "is-listening")}
                >
                  {dictation.listening ? (
                    <VoiceOrb size={30} mic />
                  ) : dictation.transcribing ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Mic size={15} strokeWidth={2.2} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void typeText(draft)}
                  disabled={!draft.trim()}
                  aria-label="Type on my PC"
                  title="Type what's in the box on your PC, into the app behind Izuki — exactly as written, nothing sent or submitted"
                  className="izk-chat-tool izk-no-drag"
                >
                  <Keyboard size={15} strokeWidth={2.2} />
                </button>
              </div>
              {(dictation.listening || dictation.transcribing) && (
                <div className="izk-chat-listen">
                  <CursorWave state={dictation.transcribing ? "loading" : "listening"} inline />
                  <span className="izk-chat-listen-text" aria-hidden="true">
                    {dictation.listening ? (
                      partial ? (
                        <em>“{partial}”</em>
                      ) : (
                        <b>Listening…</b>
                      )
                    ) : (
                      <b>Writing it down…</b>
                    )}
                  </span>
                  {dictation.listening && <span className="izk-chat-listen-hint" aria-hidden="true">Esc to stop</span>}
                </div>
              )}
              <div className="izk-composer-group izk-composer-modes">
                {/* Ask first ↔ Auto-run, like Claude Code's modes (the same switch as the orb's chat bar). */}
                <button
                  type="button"
                  onClick={() => patch({ chat_auto_run: !settings.chat_auto_run })}
                  aria-pressed={!!settings.chat_auto_run}
                  title={
                    settings.chat_auto_run
                      ? "Auto-run is on: commands and file saves run straight away (you still see each one). Tap for Ask first."
                      : "Ask first is on: Izuki shows what it wants to run and waits for your Allow. Tap for Auto-run."
                  }
                  className={cx("izk-mode-chip izk-no-drag", settings.chat_auto_run && "is-auto")}
                >
                  {settings.chat_auto_run ? <Zap size={12} strokeWidth={2.3} /> : <ShieldCheck size={12} strokeWidth={2.3} />}
                  {settings.chat_auto_run ? "Auto-run" : "Ask first"}
                </button>
                {/* Deep research: Izuki searches and reads many pages, then answers with sources. */}
                <button
                  type="button"
                  onClick={() => {
                    const next = !deep;
                    setDeep(next);
                    try {
                      localStorage.setItem(DEEP_KEY, next ? "1" : "0");
                    } catch {
                      /* only a convenience */
                    }
                  }}
                  aria-pressed={deep}
                  title={deep ? "Deep research is on: Izuki searches the web, reads many pages and answers with its sources (about a minute). Tap to turn off." : "Deep research: Izuki searches the web, reads many pages and answers with its sources. Or just type “research …”."}
                  className="izk-mode-chip izk-no-drag"
                >
                  <Telescope size={12} strokeWidth={2.3} /> Research
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !code;
                    setCode(next);
                    try {
                      localStorage.setItem(CODE_KEY, next ? "1" : "0");
                    } catch {
                      /* only a convenience */
                    }
                    if (next && !project) void pickProject();
                  }}
                  aria-pressed={code}
                  title={
                    code
                      ? `Coding mode is on${project ? ` (${project})` : ""}: Izuki works like Claude Code in a separate copy of your project, runs the tests, and shows you the change to Apply or Discard. Tap to turn off.`
                      : "Coding mode: Izuki reads, edits and tests your project in a separate copy, then shows you the change to Apply or Discard."
                  }
                  className="izk-mode-chip izk-no-drag"
                >
                  <Code2 size={12} strokeWidth={2.3} /> Code
                </button>
                {code && (
                  <button
                    type="button"
                    onClick={() => void pickProject()}
                    title={project ? `Project: ${project} — tap to pick another` : "Pick the project folder"}
                    className="izk-mode-chip is-project izk-no-drag"
                  >
                    <FolderOpen size={12} strokeWidth={2.3} />
                    <span>{project ? project.replace(/[\\/]+$/, "").split(/[\\/]/).pop() : "Pick a project…"}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/** "5:00 PM", "Tomorrow 9:30 AM", "Fri 8:00 AM". */
function when(at: number): string {
  const d = new Date(at);
  const now = new Date();
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const days = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 86_400_000);
  if (days <= 0) return time;
  if (days === 1) return `Tomorrow ${time}`;
  return `${d.toLocaleDateString([], { weekday: "short" })} ${time}`;
}

/**
 * What it's about to do, guessed from the request — so the line under the
 * reply says something real from the first moment ("Checking your apps…")
 * and then follows each step, instead of sitting on "Thinking…".
 */
function firstStatus(t: string): string {
  const s = t.toLowerCase();
  if (/\buninstall|remove (the )?app|get rid of\b/.test(s)) return "🧹 Getting ready to uninstall…";
  if (/\binstall\b/.test(s)) return "📦 Finding it to install…";
  if (/\b(how (many|much) (gb|mb|space|storage)|how big|size of|disk|storage|space left|free space)\b/.test(s)) return "📏 Measuring…";
  if (/\b(unwanted|unused|bloat|junk|clean ?up|what apps|installed apps|my apps)\b/.test(s)) return "🗂️ Checking your apps…";
  if (/\b(file|folder|downloads|documents|desktop|pdf)\b/.test(s)) return "🗂️ Looking through your files…";
  if (/\b(battery|cpu|ram|memory|running|slow|lag)\b/.test(s)) return "🩺 Checking your PC…";
  if (/\b(wifi|wi-fi|internet|network|ip address)\b/.test(s)) return "📶 Checking your network…";
  if (/\b(weather|forecast|rain)\b/.test(s)) return "🌤️ Checking the weather…";
  if (MAIL_ASK.test(s) && !WRITE_ONLY.test(s) && !/\b(send|draft|reply|write|compose)\b/.test(s)) return "📬 Checking your inbox…";
  if (/\b(news|latest|today|price|search|look up|who is|what is the)\b/.test(s)) return "🔎 Looking it up…";
  if (/\b(write|draft|email|essay|letter|poem|story|caption)\b/.test(s)) return "✍️ Writing…";
  if (/\b(explain|why|how does|teach|help me understand)\b/.test(s)) return "💡 Working it out…";
  if (/\b(plan|schedule|organi[sz]e|list)\b/.test(s)) return "🗓️ Putting it together…";
  return "Thinking…";
}

/** What it did on the way, as quiet lines above the answer. */
function Steps({ steps }: { steps: string[] }) {
  return (
    <div className="mb-1.5 flex flex-col gap-0.5 border-l-2 border-white/10 pl-2">
      {steps.map((s, j) => (
        <div key={j} className="truncate text-[11px] text-izk-muted" title={s}>
          {s}
        </div>
      ))}
    </div>
  );
}

/** What a tool did, as a card. */
interface ToolCall {
  name: string;
  title: string;
  input: string;
  output: string;
  ok: boolean;
  /** "✓ Checked: …" — a look afterwards that it really happened. */
  proof?: string;
  /** The file this produced (an edit's copy) — the "Open" button opens it. */
  result?: string;
}

type Verdict = { v: "ok" | "warn" | "error"; note?: string };

/**
 * Did it work? The proof check wins: a command can end with a code (a file in
 * use, a folder already gone) and still have done the job — that's green, not
 * red. Red is kept for things that really failed.
 */
function verdictOf(call: ToolCall): Verdict {
  const proof = call.proof ?? /\[Proof check: ([^\]]+)\]/.exec(call.output)?.[1];
  const failed = /^(That didn't work|It didn't work|It finished with an error|It took over)/.test(call.output.trim());
  const skipped = /^Done — a few items were skipped/.test(call.output.trim());
  const warned = skipped || /(^|\n)Errors:/.test(call.output);
  if (proof) {
    if (!proof.trim().startsWith("✓")) return { v: "error", note: proof };
    return failed || warned ? { v: "ok", note: "A few items were skipped (in use or protected) — the check confirms it's done." } : { v: "ok" };
  }
  if (failed) {
    // "Ignore what you can't" commands end with a code when something was skipped.
    if (/SilentlyContinue/i.test(call.input) && !warned) return { v: "warn", note: "Finished — some items were skipped (in use or protected)." };
    return { v: "error" };
  }
  if (warned) return { v: "warn", note: skipped ? "Finished — some items were skipped (in use or protected)." : "Finished with warnings." };
  return call.ok ? { v: "ok" } : { v: "error" };
}

const VERDICT = {
  ok: { icon: "✓", tone: "text-izk-teal", edge: "border-izk-teal/25", label: "Done" },
  warn: { icon: "⚠", tone: "text-amber-300", edge: "border-amber-300/30", label: "Done, with warnings" },
  error: { icon: "✕", tone: "text-izk-danger", edge: "border-izk-danger/35", label: "Failed" },
} as const;

/** The tools it used — each a card with IN and OUT, like Claude Code. */
function ToolCards({ calls }: { calls: ToolCall[] }) {
  return (
    <div className="mb-2 flex flex-col gap-1.5">
      {calls.map((c, i) => (
        <ToolCard key={i} call={c} />
      ))}
    </div>
  );
}

/** Copy text, with a fallback for webviews where the clipboard API is
 *  blocked or missing. True only when the words really copied. */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall back below */
  }
  try {
    const hold = document.createElement("textarea");
    hold.value = text;
    hold.setAttribute("readonly", "");
    hold.style.position = "fixed";
    hold.style.top = "0";
    hold.style.left = "-9999px";
    hold.style.opacity = "0";
    document.body.appendChild(hold);
    hold.select();
    hold.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    hold.remove();
    return ok;
  } catch {
    return false;
  }
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState<"idle" | "done" | "fail">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      title={done === "done" ? "Copied" : done === "fail" ? "Couldn't copy — select the text and press Ctrl+C" : label}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        void copyText(text).then((ok) => {
          setDone(ok ? "done" : "fail");
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setDone("idle"), 1600);
        });
      }}
      className={cx("izk-copy-btn rounded p-1 hover:bg-white/10 hover:text-izk-ink", done === "done" ? "text-izk-teal" : done === "fail" ? "text-izk-danger" : "text-izk-muted")}
    >
      {done === "done" ? <Check size={11} /> : done === "fail" ? <AlertCircle size={11} /> : <Copy size={11} />}
      <span className="sr-only" role="status">{done === "done" ? "Copied" : done === "fail" ? "Couldn't copy" : ""}</span>
    </button>
  );
}
function ToolCard({ call }: { call: ToolCall }) {
  const verdict = verdictOf(call);
  const look = VERDICT[verdict.v];
  const output = call.output.replace(/\n?\[Proof check: [^\]]+\]/, "").trim();
  const [closed, setClosed] = useState(true);
  const [all, setAll] = useState(false);
  const [big, setBig] = useState(false);
  const lines = output.split("\n");
  const long = lines.length > 6 || output.length > 500;
  const shown = all || !long ? output : lines.slice(0, 6).join("\n").slice(0, 500);
  const everything = `${call.name}: ${call.title}\n\n$ ${call.input}${output ? `\n\n${output}` : ""}`;
  return (
    <div className={`overflow-hidden rounded-[10px] border bg-black/30 font-mono text-[11px] leading-snug ${look.edge}`}>
      <div
        role="button"
        tabIndex={0}
        aria-expanded={!closed}
        onClick={() => setClosed(!closed)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setClosed(!closed))}
        className="flex cursor-pointer items-center gap-2 border-b border-white/[0.06] px-2.5 py-1.5 font-sans hover:bg-white/[0.03]"
      >
        {closed ? <ChevronRight size={12} className="text-izk-muted" /> : <ChevronDown size={12} className="text-izk-muted" />}
        <span className={`font-bold ${look.tone}`} title={look.label}>{look.icon}</span>
        <span className="font-semibold text-izk-ink">{call.name}</span>
        <span className="min-w-0 flex-1 truncate text-[11.5px] text-izk-muted" title={call.title}>{call.title}</span>
        {call.result && (
          <button
            type="button"
            title={`Open ${call.result}`}
            aria-label="Open the result"
            onClick={(e) => { e.stopPropagation(); void api.openPath(call.result as string); }}
            className="flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 font-sans text-[10.5px] text-izk-teal hover:bg-white/10"
          >
            <FolderOpen size={11} /> Open
          </button>
        )}
        <CopyButton text={everything} label="Copy all" />
        <button type="button" title="Open this in a bigger window" aria-label="Expand" onClick={(e) => { e.stopPropagation(); setBig(true); }} className="rounded p-1 text-izk-muted hover:bg-white/10 hover:text-izk-ink">
          <Maximize2 size={11} />
        </button>
      </div>
      {!closed && (
        <div className="grid grid-cols-[34px_1fr] gap-x-1 px-2.5 py-1.5">
          <span className="text-[10px] text-izk-muted/70">IN</span>
          <div className="group relative min-w-0">
            <pre className="max-h-[90px] overflow-auto whitespace-pre-wrap break-all pr-6 text-izk-ink/90">{call.input}</pre>
            <span className="absolute right-0 top-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"><CopyButton text={call.input} label="Copy command" /></span>
          </div>
          {output && (
            <>
              <span className="mt-1 text-[10px] text-izk-muted/70">OUT</span>
              <div className="group relative mt-1 min-w-0">
                <pre className={"whitespace-pre-wrap break-words rounded-[6px] bg-white/[0.04] p-1.5 pr-7 " + (verdict.v === "error" ? "text-izk-danger/90" : "text-izk-muted")}>{shown}</pre>
                <span className="absolute right-0.5 top-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"><CopyButton text={output} label="Copy output" /></span>
                {long && (
                  <button type="button" onClick={() => setAll(!all)} className="mt-0.5 font-sans text-[10.5px] text-izk-muted underline-offset-2 hover:text-izk-ink hover:underline">
                    {all ? "Show less" : `Show all (${lines.length} lines)`}
                  </button>
                )}
              </div>
            </>
          )}
          {verdict.note && (
            <>
              <span />
              <p className={`mt-1 font-sans text-[10.5px] ${look.tone}`}>{verdict.note}</p>
            </>
          )}
        </div>
      )}
      {/* A partial result ("done, but 2 skipped") stays visible with the card closed. */}
      {closed && verdict.note && <p className={`px-2.5 py-1 font-sans text-[10.5px] ${look.tone}`}>{verdict.note}</p>}
      {big && <ToolViewer call={call} output={output} verdict={verdict} onClose={() => setBig(false)} />}
    </div>
  );
}

/** A card, full screen: everything it ran and printed, to read, wrap and copy. */
function ToolViewer({ call, output, verdict, onClose }: { call: ToolCall; output: string; verdict: Verdict; onClose: () => void }) {
  const [wrap, setWrap] = useState(true);
  const look = VERDICT[verdict.v];
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  const pre = `${wrap ? "whitespace-pre-wrap break-words" : "whitespace-pre overflow-x-auto"} rounded-[8px] bg-black/40 p-2.5 font-mono text-[11.5px] leading-relaxed`;
  return (
    <div role="dialog" aria-modal="true" aria-label={`${call.name}: ${call.title}`} className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className={`flex max-h-full w-full max-w-[860px] flex-col overflow-hidden rounded-[14px] border bg-[#0d1018] shadow-2xl ${look.edge}`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2 font-sans text-[12px]">
          <span className={`font-bold ${look.tone}`}>{look.icon}</span>
          <span className="font-semibold text-izk-ink">{call.name}</span>
          <span className="min-w-0 flex-1 truncate text-izk-muted">{call.title}</span>
          <span className={`text-[11px] ${look.tone}`}>{look.label}</span>
          <button type="button" title="Wrap long lines so they fit the window" className="izk-pill px-2 py-0.5 text-[11px]" aria-pressed={wrap} onClick={() => setWrap(!wrap)}>{wrap ? "Wrap: on" : "Wrap: off"}</button>
          <button type="button" title="Close (Esc)" aria-label="Close" onClick={onClose} className="rounded p-1 text-izk-muted hover:bg-white/10 hover:text-izk-ink"><Minimize2 size={14} /></button>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-auto p-3">
          <section>
            <div className="mb-1 flex items-center justify-between font-sans text-[10.5px] uppercase tracking-wide text-izk-muted"><span>In</span><CopyButton text={call.input} label="Copy command" /></div>
            <pre className={pre + " text-izk-ink/90"}>{call.input}</pre>
          </section>
          {output && (
            <section>
              <div className="mb-1 flex items-center justify-between font-sans text-[10.5px] uppercase tracking-wide text-izk-muted"><span>Out · {output.split("\n").length} lines</span><CopyButton text={output} label="Copy output" /></div>
              <pre className={pre + (verdict.v === "error" ? " text-izk-danger/90" : " text-izk-muted")}>{output}</pre>
            </section>
          )}
          {verdict.note && <p className={`font-sans text-[11.5px] ${look.tone}`}>{verdict.note}</p>}
        </div>
      </div>
    </div>
  );
}

/** A change it wants to make — Allow / No — or, once answered, what happened. */
function ActionCard({
  action,
  busy,
  onAnswer,
  ran,
}: {
  action: NonNullable<Msg["action"]>;
  busy: boolean;
  onAnswer: (allow: boolean) => void;
  ran?: string;
}) {
  // Allowed and done: the same card as any other tool, with what it printed.
  if (action.state === "allowed" && ran !== undefined) {
    const proof = /\[Proof check: ([^\]]+)\]/.exec(ran)?.[1];
    return (
      <div className="mb-2">
        <ToolCard
          call={{
            name: action.kind === "save" ? "Save file" : "PowerShell",
            title: proof ?? action.title,
            input: action.detail,
            output: ran.replace(/\n?\[Proof check: [^\]]+\]/, "").trim(),
            ok: !/^(That didn't work|It didn't work|It finished with an error)/.test(ran) && !ran.includes("\nErrors:"),
            proof,
          }}
        />
      </div>
    );
  }
  if (action.state === "allowed" || action.state === "denied") {
    return (
      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] text-izk-muted" title={action.detail}>
        <span className={action.state === "allowed" ? "text-izk-teal" : "text-izk-danger"}>{action.state === "allowed" ? "✓" : "✕"}</span>
        <span className="truncate">
          {action.state === "allowed" ? (action.kind === "save" ? "Saved" : "Ran") : "Skipped"}: {action.detail.split("\n")[0].slice(0, 140)}
        </span>
      </div>
    );
  }
  return (
    <div className="mb-2 rounded-[12px] border border-white/10 bg-black/25 p-2">
      <div className="text-[11.5px] font-semibold text-izk-ink">
        {action.kind === "save" ? "💾 " : "⚡ "}
        {action.title}
      </div>
      <pre className="mt-1 max-h-[160px] overflow-auto whitespace-pre-wrap break-words rounded-[8px] bg-black/30 p-1.5 font-mono text-[10.5px] leading-snug text-izk-muted">
        {action.detail}
      </pre>
      {action.state === "working" ? (
        <div className="mt-1.5 flex items-center gap-1.5 text-[10.5px] text-izk-muted">
          <Loader2 size={11} className="animate-spin" /> Doing it…
        </div>
      ) : (
        <div className="mt-1.5 flex gap-1.5">
          <button
            type="button"
            onClick={() => onAnswer(true)}
            disabled={busy}
            className="izk-btn-primary flex h-[26px] items-center rounded-full px-3 text-[11.5px] disabled:opacity-50"
          >
            Allow
          </button>
          <button
            type="button"
            onClick={() => onAnswer(false)}
            disabled={busy}
            className="izk-pill izk-no-drag h-[26px] px-3 text-[11.5px] disabled:opacity-50"
          >
            No
          </button>
        </div>
      )}
    </div>
  );
}

/** What you can do with a finished reply: copy it, hear it, put it on your
 *  PC, ask again, or open the More menu (shorter, simpler, more, translate,
 *  save to Notes, share). Plain words, plain feedback, works by keyboard. */
function ReplyTools({ text, onRetry, onAsk, onDo, onType }: { text: string; onRetry?: () => void; onAsk?: (ask: string) => void; onDo?: () => void; onType?: () => void }) {
  const [copied, setCopied] = useState<"idle" | "done" | "fail">("idle");
  const [more, setMore] = useState(false);
  const [menuUp, setMenuUp] = useState(false);
  const [saved, setSaved] = useState<{ text: string; ok: boolean } | null>(null);
  const [lang, setLang] = useState<string | null>(null);
  const copyTimer = useRef<number | undefined>(undefined);
  const savedTimer = useRef<number | undefined>(undefined);
  const menu = useRef<HTMLSpanElement>(null);
  const moreBtn = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => () => {
    window.clearTimeout(copyTimer.current);
    window.clearTimeout(savedTimer.current);
  }, []);
  const flash = (next: { text: string; ok: boolean }) => {
    setSaved(next);
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(null), 4000);
  };
  useEffect(() => {
    if (!more) return;
    const away = (e: MouseEvent) => {
      if (!menu.current?.contains(e.target as Node)) setMore(false);
    };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [more]);
  useEffect(() => {
    if (!more) return;
    // Keyboard and screen readers land on the first choice.
    listRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
  }, [more]);
  const closeMenu = (refocus = true) => {
    setMore(false);
    if (refocus) moreBtn.current?.focus();
  };
  const copy = () => {
    void copyText(text).then((ok) => {
      setCopied(ok ? "done" : "fail");
      if (ok) {
        window.clearTimeout(savedTimer.current);
        setSaved(null);
      }
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied("idle"), 1800);
    });
  };
  const ask = (q: string) => {
    if (!onAsk) return;
    closeMenu();
    onAsk(q);
  };
  const saveNote = () => {
    closeMenu();
    void api
      .notesLesson(text)
      .then(() => flash({ text: "Saved to Notes", ok: true }))
      .catch(() => flash({ text: "Couldn't save to Notes — try again in the Izuki app.", ok: false }));
  };
  const share = () => {
    closeMenu();
    const nav = navigator as Navigator & { share?: (d: { text: string }) => Promise<void> };
    if (nav.share) {
      void nav
        .share({ text })
        .then(() => flash({ text: "Shared", ok: true }))
        .catch(() => undefined);
      return;
    }
    void copyText(text).then((ok) =>
      flash(ok ? { text: "Copied to share", ok: true } : { text: "Couldn't copy to share — select the reply and press Ctrl+C.", ok: false })
    );
  };
  const onMenuKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = [...(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])];
    if (!items.length) return;
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu();
    } else if (e.key === "Tab") {
      setMore(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(at + 1 + items.length) % items.length].focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(at - 1 + items.length) % items.length].focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0].focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1].focus();
    }
  };
  const showAsk = !!onAsk;
  const items: Array<{ label: string; run: () => void; ask?: boolean }> = [
    { label: "Make it shorter", ask: true, run: () => ask("Make that shorter.") },
    { label: "Explain it simpler", ask: true, run: () => ask("Explain that more simply, like I'm new to it.") },
    { label: "Tell me more", ask: true, run: () => ask("Tell me more about that.") },
    { label: "Translate reply…", ask: true, run: () => { closeMenu(false); setLang(""); } },
    { label: "Save to Notes", run: saveNote },
    { label: "Share reply", run: share },
  ];
  const btn = "izk-reply-btn izk-no-drag";
  return (
    <div className="izk-reply-tools">
      <div className="izk-reply-row" role="group" aria-label="Reply options">
        <button
          type="button"
          className={cx(btn, copied === "done" && "is-done", copied === "fail" && "is-fail")}
          title={copied === "done" ? "Copied" : copied === "fail" ? "Couldn't copy — select the text and press Ctrl+C" : "Copy this reply"}
          onClick={copy}
        >
          {copied === "done" ? <Check size={12} /> : copied === "fail" ? <AlertCircle size={12} /> : <Copy size={12} />}
          {copied === "done" ? "Copied" : copied === "fail" ? "Couldn't copy" : "Copy"}
        </button>
        <button type="button" className={btn} title="Read this reply out loud" onClick={() => void emit(EV.say, { text, reply: true })}>
          <Volume2 size={12} /> Read aloud
        </button>
        {onType && (
          <button type="button" className={btn} title="Type this reply on your PC, into the app behind Izuki — nothing is sent" onClick={onType}>
            <Keyboard size={12} /> Type on my PC
          </button>
        )}
        {onDo && (
          <button
            type="button"
            className={btn}
            title="Do this on your PC — Izuki carries out this reply and stops before sending, deleting or submitting anything"
            onClick={onDo}
          >
            <MonitorSmartphone size={12} /> Do on my PC
          </button>
        )}
        {onRetry && (
          <button type="button" className={btn} title="Ask again for a different answer" onClick={onRetry}>
            <RotateCcw size={12} /> Try again
          </button>
        )}
        <span ref={menu} className="relative">
          <button
            ref={moreBtn}
            type="button"
            className={cx(btn, more && "is-open")}
            title="More options for this reply"
            aria-haspopup="menu"
            aria-expanded={more}
            onClick={() => {
              const r = moreBtn.current?.getBoundingClientRect();
              setMenuUp(!!r && window.innerHeight - r.bottom < 270);
              setMore((v) => !v);
            }}
          >
            More <ChevronDown size={12} className={cx("transition-transform", more && "rotate-180")} />
          </button>
          {more && (
            <div
              ref={listRef}
              role="menu"
              aria-label="More reply options"
              onKeyDown={onMenuKey}
              className={cx(
                "izk-reply-menu absolute left-0 z-30 flex w-[200px] flex-col rounded-xl border border-white/12 bg-[#151826] p-1 text-[12px] shadow-xl",
                menuUp ? "bottom-[calc(100%+6px)]" : "top-[calc(100%+6px)]"
              )}
            >
              {items
                .filter((it) => showAsk || !it.ask)
                .map((it) => (
                  <button key={it.label} type="button" role="menuitem" className="izk-reply-item rounded-lg px-2 py-1.5 text-left text-izk-ink hover:bg-white/10" onClick={() => it.run()}>
                    {it.label}
                  </button>
                ))}
            </div>
          )}
        </span>
      </div>
      {lang !== null && (
        <form
          className="izk-reply-translate"
          onSubmit={(e) => {
            e.preventDefault();
            const into = lang.trim();
            if (!into) return;
            setLang(null);
            onAsk?.(`Translate this reply into ${into}.`);
          }}
        >
          <input
            autoFocus
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                setLang(null);
              }
            }}
            placeholder="Language, e.g. Spanish"
            aria-label="Language to translate this reply into"
            className="izk-reply-input"
          />
          <button type="submit" disabled={!lang.trim()} className="izk-reply-btn is-go">
            Translate
          </button>
          <button type="button" className="izk-reply-btn" onClick={() => setLang(null)}>
            Cancel
          </button>
        </form>
      )}
      {saved && (
        <span role="status" className={cx("izk-reply-status", !saved.ok && "is-bad")}>
          {saved.text}
        </span>
      )}
    </div>
  );
}
