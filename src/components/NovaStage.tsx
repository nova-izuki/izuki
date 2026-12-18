import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Blocks,
  BookOpen,
  Code2,
  Eye,
  Monitor,
  Search,
  FolderOpen,
  Layers,
  MessageCircle,
  NotebookPen,
  Palette,
  PenLine,
  Settings2,
  Pause,
  Play,
  Square,
  Users,
} from "lucide-react";
import { api, emit, EV, on, type InboxItem, type Mission, type Skill } from "../lib/ipc";
import { skillTrusted } from "../lib/skills";
import { useIzuki, type TabId } from "../lib/store";
import type { ApprovalRequest, Note, StatusEvent } from "../lib/types";
import { brainReady } from "../lib/setup";
import { ended, readStep } from "./TaskStage";
import { NovaCore, type CoreState } from "./NovaCore";
import { FeatureFinder } from "./FeatureFinder";
import { DrawCommandBar, type Starter, type StarterIdea } from "./TalkToIzuki";
import { StatusToast } from "./StatusToast";
import { UpdateNotice } from "./UpdateNotice";
import { ScrollButtons } from "./ScrollButtons";
import { Recover } from "./Recover";
import { cx } from "./ui";

/**
 * NOVA Stage: the panel's layout (owner's pick, 2026-12-08).
 *
 * The conversation is the page; the stage beside it shows what Izuki is
 * really doing — its state, the step it's on, the picture of its own window,
 * the approval it is waiting for and the missions it holds. Nothing on the
 * stage is invented: every word and bar comes from a live event or the app's
 * own lists. A floating dock replaces the tab row; every tab is still one or
 * two presses away.
 */

/** The dock: four places, each a group of the old tabs. */
const PLACES: Array<{
  id: string;
  label: string;
  icon: ReactNode;
  tabs: Array<{ value: TabId; label: string; icon: ReactNode }>;
}> = [
  // Draw first: the owner asked for it at the top of the list.
  {
    id: "draw",
    label: "Draw",
    icon: <PenLine size={18} strokeWidth={1.7} />,
    tabs: [{ value: "draw", label: "Draw", icon: null }],
  },
  {
    id: "talk",
    label: "Talk",
    icon: <MessageCircle size={18} strokeWidth={1.7} />,
    tabs: [
      { value: "chat", label: "Talk", icon: <MessageCircle size={13} strokeWidth={2} /> },
      { value: "team", label: "Team", icon: <Users size={13} strokeWidth={2} /> },
    ],
  },
  {
    id: "library",
    label: "Library",
    icon: <Blocks size={18} strokeWidth={1.7} />,
    tabs: [
      {
        value: "apps",
        label: "Apps",
        icon: <Blocks size={13} strokeWidth={2} />,
      },
      {
        value: "notes",
        label: "Notes",
        icon: <NotebookPen size={13} strokeWidth={2} />,
      },
      {
        value: "files",
        label: "Files",
        icon: <FolderOpen size={13} strokeWidth={2} />,
      },
      {
        value: "flows",
        label: "Flows",
        icon: <Layers size={13} strokeWidth={2} />,
      },
      {
        value: "watchers",
        label: "Watchers",
        icon: <Eye size={13} strokeWidth={2} />,
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    icon: <Settings2 size={18} strokeWidth={1.7} />,
    tabs: [
      {
        value: "settings",
        label: "Settings",
        icon: <Settings2 size={13} strokeWidth={2} />,
      },
      {
        value: "style",
        label: "Style",
        icon: <Palette size={13} strokeWidth={2} />,
      },
    ],
  },
];
/** Where an unknown tab lands: Talk (no longer first in the list). */
const HOME = PLACES.find((p) => p.id === "talk") ?? PLACES[0];

const placeOf = (tab: TabId) =>
  PLACES.find((p) => p.tabs.some((t) => t.value === tab)) ?? HOME;

/** Wide enough for the conversation and the stage side by side. */
const WIDE = 980;

/**
 * The sub-tab deck: one glass rail with a gradient pill that slides under the
 * picked tab. Arrow keys move between tabs; on a narrow window the rail
 * scrolls the picked tab into view by itself.
 */
function TabDeck({
  tab,
  here,
  onPick,
}: {
  tab: TabId;
  here: (typeof PLACES)[number];
  onPick: (t: TabId) => void;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    let frame = 0;
    const place = () => {
      frame = 0;
      const active = rail.querySelector<HTMLButtonElement>('button[role="tab"][aria-selected="true"]');
      if (!active) return;
      const rr = rail.getBoundingClientRect();
      const ar = active.getBoundingClientRect();
      const x = ar.left - rr.left - rail.clientLeft + rail.scrollLeft;
      setThumb((prev) =>
        prev && Math.abs(prev.x - x) < 0.5 && Math.abs(prev.w - ar.width) < 0.5
          ? prev
          : { x, w: ar.width },
      );
      // Keep the picked tab inside the rail when the tabs are wider than it.
      const pad = 10;
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (x < rail.scrollLeft + pad) {
        rail.scrollTo({ left: Math.max(0, x - pad), behavior: smooth ? "smooth" : "auto" });
      } else if (x + ar.width > rail.scrollLeft + rail.clientWidth - pad) {
        rail.scrollTo({ left: x + ar.width - rail.clientWidth + pad, behavior: smooth ? "smooth" : "auto" });
      }
    };
    place();
    const ro = new ResizeObserver(() => {
      if (frame) return;
      frame = requestAnimationFrame(place);
    });
    ro.observe(rail);
    rail.querySelectorAll("button").forEach((b) => ro.observe(b));
    void document.fonts?.ready.then(() => {
      if (railRef.current === rail) place();
    }).catch(() => undefined);
    return () => {
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [tab, here]);

  // A mouse wheel over the deck moves it sideways when the tabs don't all fit.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      if (rail.scrollWidth <= rail.clientWidth + 2) return;
      e.preventDefault();
      rail.scrollLeft += e.deltaY;
    };
    rail.addEventListener("wheel", onWheel, { passive: false });
    return () => rail.removeEventListener("wheel", onWheel);
  }, []);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    const count = here.tabs.length;
    const at = here.tabs.findIndex((t) => t.value === tab);
    if (at < 0) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? count - 1
          : (at + (event.key === "ArrowRight" ? 1 : -1) + count) % count;
    const target = here.tabs[next];
    if (!target) return;
    onPick(target.value);
    railRef.current?.querySelector<HTMLButtonElement>(`button[data-tab="${target.value}"]`)?.focus();
  };

  return (
    <div className="nova-tabdeck izk-no-drag" data-place={here.id}>
      <span className="nova-tabdeck-seal" aria-hidden="true">
        {here.icon}
      </span>
      <div
        ref={railRef}
        className="nova-subnav"
        role="tablist"
        aria-label={here.label}
        onKeyDown={onKeyDown}
      >
        <span
          className="nova-subthumb"
          aria-hidden="true"
          style={thumb ? { width: `${thumb.w}px`, transform: `translate3d(${thumb.x}px,0,0)`, opacity: 1 } : undefined}
        />
        {here.tabs.map((t) => {
          const on = t.value === tab;
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              data-tab={t.value}
              aria-selected={on}
              tabIndex={on ? 0 : -1}
              onClick={() => onPick(t.value)}
            >
              <span className="nova-tab-ico" aria-hidden="true">
                {t.icon}
              </span>
              <span className="nova-tab-text">{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Real things Create can make now: Word, PowerPoint and Excel files are
 * built from the chat ([WRITE:] in chat.rs); the rest asks for the topic. */
const createIdeas = async (): Promise<StarterIdea[]> => [
  { label: "A Word document", say: "Write a Word document about " },
  { label: "Slides", say: "Make a PowerPoint about " },
  { label: "A spreadsheet", say: "Make an Excel sheet of " },
  { label: "An email draft", say: "Draft an email to " },
  { label: "Notes from this page", say: "save this page to my notes", send: true },
];

/** Learn starts from what you have: your newest notes' subject, your cards. */
const learnIdeas = async (): Promise<StarterIdea[]> => {
  const notes = await api.notesList().catch(() => [] as Note[]);
  const newest = [...notes].sort((a, b) => b.updated_at - a.updated_at);
  const subject = newest.map((n) => n.context?.subject?.trim() || "").find(Boolean);
  return [
    { label: "Explain my screen", say: "explain what's on my screen", send: true },
    ...(subject ? [{ label: `Quiz me on ${subject}`, say: `quiz me on ${subject}`, send: true }] : []),
    ...(notes.some((n) => n.cards?.length) ? [{ label: "Practise my cards", say: "practise my cards", send: true }] : []),
    { label: "Save this book to Notes", say: "save the whole book to my notes", send: true },
    { label: "A topic", say: "Teach me about " },
  ];
};

/** One tap starts the sentence; the person only finishes it. The line under
 * each says what it does, plainly (Freebuff's one-tap paths, #280). Create
 * and Learn open real things to do now instead. */
const STARTERS: Starter[] = [
  ["Use my PC", <Monitor key="pc" size={18} />, "Open ", "Opens, clicks, types"],
  ["Create", <PenLine key="create" size={18} />, "Write ", "Docs, slides, sheets", createIdeas],
  ["Research", <Search key="research" size={18} />, "Research ", "Searches, sums it up"],
  ["Build", <Code2 key="build" size={18} />, "Build ", "Apps, sites, code"],
  ["Learn", <BookOpen key="learn" size={18} />, "Teach me about ", "Quiz, cards, explain", learnIdeas],
];

/** The approvals waiting for a yes (approvals.rs), oldest first. */
function useWaitingApprovals(): ApprovalRequest[] {
  const [all, setAll] = useState<ApprovalRequest[]>([]);
  useEffect(() => {
    let alive = true;
    let heard = false;
    let off: (() => void) | undefined;
    void api
      .approvalsList()
      .then((l) => alive && !heard && setAll(l))
      .catch(() => undefined);
    void on<ApprovalRequest[]>(EV.approvals, (l) => {
      heard = true;
      if (alive) setAll(Array.isArray(l) ? l : []);
    }).then((stop) => {
      off = stop;
      if (!alive) stop();
    });
    return () => {
      alive = false;
      off?.();
    };
  }, []);
  return useMemo(
    () => all.filter((a) => a.state === "waiting").sort((a, b) => a.at - b.at),
    [all],
  );
}

/** The missions list, kept fresh by the core's change event. */
function useMissions(): Mission[] {
  const [missions, setMissions] = useState<Mission[]>([]);
  useEffect(() => {
    let alive = true;
    const load = () =>
      void api
        .missionsList()
        .then((r) => alive && setMissions(r.missions))
        .catch(() => undefined);
    load();
    const off = on<void>(EV.missionsChanged, load);
    return () => {
      alive = false;
      void off.then((f) => f());
    };
  }, []);
  return missions;
}

/** The latest picture of Izuki's own window while a task works there ("" = none). */
function useTaskShot(): string {
  const [shot, setShot] = useState("");
  useEffect(() => {
    let alive = true;
    let off: (() => void) | undefined;
    void on<string>(
      EV.taskShot,
      (s) =>
        alive &&
        setShot(typeof s === "string" && s.startsWith("data:image/") ? s : ""),
    ).then((stop) => {
      off = stop;
      if (!alive) stop();
    });
    return () => {
      alive = false;
      off?.();
    };
  }, []);
  return shot;
}

/** Is a task running right now, by the status line alone. */
function working(status: StatusEvent | null): boolean {
  if (!status || ended(status)) return false;
  return status.kind === "working" || !!readStep(status);
}

/** What the live word means, in plain words. One per real state, no other. */
const STATE_NOTE: Record<CoreState, string> = {
  idle: "Nothing is running right now.",
  listening: "Izuki is listening.",
  thinking: "Izuki is working out the answer.",
  working: "Izuki is working on it now.",
  waiting: "Izuki needs your yes before it goes on.",
  error: "The last task ended with an error.",
};

/** One state for the whole layout, from real signals only. */
function useNovaState(waiting: number): {
  core: CoreState;
  word: string;
  tone: "idle" | "on" | "wait" | "bad";
} {
  const status = useIzuki((s) => s.status);
  const voice = useIzuki((s) => s.voice);
  if (waiting) return { core: "waiting", word: "Needs you", tone: "wait" };
  if (status?.kind === "error")
    return { core: "error", word: "Something went wrong", tone: "bad" };
  if (voice.busy) return { core: "thinking", word: "Thinking", tone: "on" };
  if (working(status)) return { core: "working", word: "Working", tone: "on" };
  if (voice.active)
    return { core: "listening", word: "Listening for you", tone: "idle" };
  return { core: "idle", word: "Ready", tone: "idle" };
}

export function NovaStage({
  controls,
  page,
  tab,
}: {
  controls: ReactNode;
  page: ReactNode;
  tab: TabId;
}) {
  const setTab = useIzuki((s) => s.setTab);
  const status = useIzuki((s) => s.status);
  const waiting = useWaitingApprovals();
  const missions = useMissions();
  const shot = useTaskShot();
  const state = useNovaState(waiting.length);
  // How much of this PC's work Izuki has really learned. These are the
  // checked numbers My Skills shows, never a sample or a round-up.
  const [skills, setSkills] = useState<Skill[] | null>(null);
  useEffect(() => {
    const load = () => api.skillsList().then(setSkills, () => setSkills([]));
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, []);
  const trustedCount = skills?.filter(skillTrusted).length ?? 0;
  const openSkills = (id: string) => {
    setTab("apps");
    let tries = 0;
    const look = () => {
      const el = document.getElementById(id);
      if (el) return el.scrollIntoView({ behavior: "smooth", block: "start" });
      if (tries++ < 20) window.setTimeout(look, 60);
    };
    window.setTimeout(look, 60);
  };
  const [wide, setWide] = useState(() => window.innerWidth >= WIDE);
  useEffect(() => {
    const fit = () => setWide(window.innerWidth >= WIDE);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // A finished task: the core dissolves and rebuilds once (the signature move).
  const [rebuild, setRebuild] = useState(0);
  const wasWorking = useRef(false);
  useEffect(() => {
    const now = working(status);
    if (wasWorking.current && !now && status?.kind === "success")
      setRebuild((n) => n + 1);
    wasWorking.current = now;
  }, [status]);

  // Each place remembers the tab you last used in it.
  const lastIn = useRef<Record<string, TabId>>({});
  const here = placeOf(tab);
  lastIn.current[here.id] = tab;
  const go = (id: string) => {
    const place = PLACES.find((p) => p.id === id) ?? HOME;
    setTab(lastIn.current[place.id] ?? place.tabs[0].value);
  };

  return (
    <div className="nova-stage" data-wide={wide ? "true" : undefined} data-home={tab === "draw" ? "true" : undefined}>
      <header data-tauri-drag-region className="izk-drag nova-top">
        <div className="pointer-events-none nova-brand">
          {!wide && (
            <span className="nova-presence">
              <NovaCore state={state.core} rebuild={rebuild} small />
            </span>
          )}
          <span className="nova-word">IZUKI</span>
          <span className="nova-word-sub">NOVA</span>
        </div>
        <div className="izk-no-drag nova-top-right">
          <span
            className="nova-pill"
            data-tone={state.tone}
            role="status"
            aria-live="polite"
          >
            <i aria-hidden="true" />
            {state.word}
          </span>
          {controls}
        </div>
      </header>

      <nav className="izk-no-drag nova-dock" aria-label="Izuki">
        {PLACES.map((p) => (
          <button
            key={p.id}
            type="button"
            className="nova-dock-btn"
            aria-current={p.id === here.id ? "page" : undefined}
            onClick={() => go(p.id)}
            title={p.label}
          >
            {p.icon}
            <span>{p.label}</span>
          </button>
        ))}
      </nav>

      <div className="nova-body">
        <section className="nova-main">
          {here.tabs.length > 1 && (
            <TabDeck key={here.id} tab={tab} here={here} onPick={setTab} />
          )}
          {/* One box on every page: say what to do, and it also finds any
              feature as you type. Ctrl+K still opens the full search. Talk
              has its own message box, so it gets no second one. */}
          {/* Home: one big statement, the real date and state, then one
              underlined place to type. No orb, no glow, no card grid. */}
          {tab === "draw" && (
            <div className="nova-hero">
              <span className="nova-hero-line">
                {new Date().toLocaleDateString(undefined, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
                <i aria-hidden="true" />
                {state.word}
              </span>
              <h1>
                <span>Hello.</span>
                What do you want <em>done?</em>
              </h1>
              <div className="nova-hero-copy">
                <p>
                  Just tell Izuki. It reads, drafts and does the steps.
                  Anything that sends, pays or deletes asks you first.
                </p>
                {skills && (
                  <button
                    type="button"
                    className="nova-learned"
                    onClick={() => openSkills(skills.length ? "apps-skills" : "apps-show-me")}
                  >
                    {skills.length === 0 ? (
                      "Show Izuki a task once and it learns it"
                    ) : trustedCount > 0 ? (
                      <span>
                        Izuki can now do{" "}
                        <strong>
                          {trustedCount} of your {skills.length} {skills.length === 1 ? "task" : "tasks"}
                        </strong>
                      </span>
                    ) : (
                      <span>Izuki is learning your {skills.length} {skills.length === 1 ? "task" : "tasks"}</span>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
          {tab === "draw" && (
            <span className="nova-ask-label" aria-hidden="true">
              Ask Izuki
            </span>
          )}
          {tab !== "chat" && (
            <div className="izk-no-drag nova-ask">
              <DrawCommandBar starters={tab === "draw" ? STARTERS : undefined} />
            </div>
          )}
          <div className="izk-no-drag nova-finder">
            <FeatureFinder />
          </div>
          {/* The status card (with Pause, Stop and the rest) — unless the
              stage beside it is already showing the task. */}
          {!(wide && working(status)) && (
            <Recover name="toast" silent>
              <StatusToast />
            </Recover>
          )}
          {!wide && (
            <AnimatePresence>
              {waiting.length > 0 && (
                <motion.div
                  key="strip"
                  className="nova-strip"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Approve requests={waiting} compact />
                </motion.div>
              )}
            </AnimatePresence>
          )}
          <UpdateNotice />
          <main className="izk-content nova-content">
            {page}
            <ScrollButtons tab={tab} />
          </main>
        </section>

        {wide && (
          <aside className="nova-stage-col" aria-label="What Izuki is doing">
            {/* The state as a headline: one real word, one plain line.
                Facts, not a glowing orb (the brief: no orb in the middle). */}
            <header className="nova-live" data-tone={state.tone}>
              <span className="nova-eyebrow">Live</span>
              <p className="nova-live-word">
                {state.word}
                <i aria-hidden="true" />
              </p>
              <p className="nova-live-note">{STATE_NOTE[state.core]}</p>
            </header>
            <Callouts missions={missions} status={status} word={state.word} />
            <div className="nova-now">
              {waiting.length > 0 ? (
                <Approve requests={waiting} />
              ) : working(status) ? (
                <Now status={status} shot={shot} />
              ) : (
                <Ready />
              )}
            </div>
            <Missions missions={missions} />
          </aside>
        )}
      </div>
    </div>
  );
}

/**
 * Izuki, already awake (Freebuff's Dot idea, on real data only): the one email
 * that matters most from the check Izuki already made, with one big button.
 * It only drafts; sending still goes through the approval card. Nothing to
 * show: what the stage is for.
 */
function Ready() {
  const [item, setItem] = useState<InboxItem | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const ask = useIzuki((s) => s.draftAsk);
  // The answer in words: with voice and captions off, nothing else would show it (a draft, or a question back).
  const reply = useIzuki((s) => s.chatAnswer);
  const answer = ask && reply?.id === ask.id ? reply.text : "";
  const note = ask?.note ?? "";
  useEffect(() => {
    const look = () =>
      void api
        .inboxDigestCached()
        .then((d) => {
          const items = (d?.items ?? []).filter((m) => m.urgent || m.kind === "reply");
          const done = useIzuki.getState().draftAsk?.key;
          setItem(items.find((m) => m.from + m.subject !== done && !skipped.includes(m.from + m.subject)) ?? null);
        })
        .catch(() => setItem(null));
    look();
    const t = window.setInterval(look, 60_000);
    return () => window.clearInterval(t);
  }, [skipped]);
  if (note || !item) {
    return (
      <div className="nova-rest">
        <span className="nova-eyebrow">{answer ? "Izuki says" : note ? "On it" : "The stage"}</span>
        <p>
          {answer || note ||
            "When Izuki works on something, it happens here: the step it is on, what it already did, and anything it needs your yes for."}
        </p>
        {ask && (
          <button type="button" className="nova-ghost" onClick={() => useIzuki.setState({ draftAsk: null, chatAnswer: null })}>
            Done
          </button>
        )}
      </div>
    );
  }
  const draft = () => {
    const id = Date.now();
    useIzuki.setState({
      draftAsk: { id, key: item.from + item.subject, note: `Drafting a reply to ${item.from}. You see the draft first. Nothing is sent until you say yes.` },
    });
    void emit(EV.runChat, {
      id,
      text: `Draft a reply to my email from ${item.from}${item.subject ? ` about “${item.subject}”` : ""}. Show me the draft first — don't send it.`,
    });
  };
  return (
    <div className="nova-ready">
      <span className="nova-eyebrow">Ready for you</span>
      <p className="nova-ready-what">{item.action || `Reply to ${item.from}`}</p>
      <p className="nova-ready-from">
        {item.from}
        {item.subject ? ` · ${item.subject}` : ""}
      </p>
      <div className="nova-ready-do">
        <button type="button" className="izk-btn-primary" onClick={draft}>
          Draft a reply
        </button>
        <button type="button" className="nova-ghost" onClick={() => setSkipped((s) => [...s, item.from + item.subject])}>
          Not now
        </button>
      </div>
    </div>
  );
}

/** What Izuki is doing and with what, in four live facts. */
function Callouts({
  missions,
  status,
  word,
}: {
  missions: Mission[];
  status: StatusEvent | null;
  word: string;
}) {
  const settings = useIzuki((s) => s.settings);
  const voice = useIzuki((s) => s.voice);
  const brain = settings.providers.find(
    (p) => p.id === settings.active_provider,
  );
  const active = missions.filter(
    (m) =>
      m.state === "running" ||
      m.state === "waiting" ||
      m.state === "needs_you" ||
      m.state === "needs_screen",
  ).length;
  const facts: Array<[string, string]> = [
    ["Now", working(status) ? status!.message : word],
    [
      "Thinks with",
      brainReady(settings) && brain ? brain.label : "No AI set up yet",
    ],
    [
      "Voice",
      voice.error === "no-wake-word"
        ? "No wake word set"
        : voice.active
          ? "Listening for its name"
          : "Off",
    ],
    [
      "Missions",
      active
        ? `${active} going`
        : missions.length
          ? "All finished"
          : "None yet",
    ],
  ];
  return (
    <ul className="nova-callouts">
      {facts.map(([k, v]) => (
        <li key={k}>
          <span className="nova-eyebrow">{k}</span>
          <b title={v}>{v}</b>
        </li>
      ))}
    </ul>
  );
}

/** The task that's running: its line, its real step count, Pause and Stop. */
function Now({ status, shot }: { status: StatusEvent | null; shot: string }) {
  const step = readStep(status);
  const [trail, setTrail] = useState<string[]>([]);
  const [stopping, setStopping] = useState(false);
  const [pausing, setPausing] = useState(false);
  // What it already did: the distinct lines of this task, newest last.
  useEffect(() => {
    if (!status || ended(status)) {
      setTrail([]);
      setStopping(false);
      setPausing(false);
      return;
    }
    setTrail((t) =>
      t[t.length - 1] === status.message ? t : [...t, status.message].slice(-4),
    );
  }, [status]);
  if (!status) return null;
  const done = trail.slice(0, -1);
  // "Step 1/3" arrives after step 1 finished; "before step 2" / "your turn" haven't.
  const stepsDone = step ? (step.before || step.waiting ? step.current - 1 : step.current) : 0;
  // Same test as the classic task card: a paused task needs Resume, not Pause.
  const paused = /^paused\b/i.test(status.message.trim());
  return (
    <div className="nova-task">
      <div className="nova-task-head">
        <span className="nova-eyebrow">
          {step ? `Step ${step.current} of ${step.total}` : "Working"}
        </span>
        <span className="nova-task-actions izk-no-drag">
          {paused ? (
            <button
              type="button"
              className="nova-ghost"
              onClick={() => {
                setPausing(false);
                void api.resumeTask();
              }}
            >
              <Play size={11} strokeWidth={2.4} />
              Resume
            </button>
          ) : (
            <button
              type="button"
              className="nova-ghost"
              disabled={pausing}
              title="Pause after this step"
              onClick={() => {
                setPausing(true);
                void api.pauseTask().catch(() => setPausing(false));
              }}
            >
              <Pause size={11} strokeWidth={2.4} />
              {pausing ? "Pausing" : "Pause"}
            </button>
          )}
          <button
            type="button"
            className="nova-stop"
            disabled={stopping}
            onClick={() => {
              setStopping(true);
              void api.cancelTask().catch(() => setStopping(false));
            }}
          >
            <Square size={11} strokeWidth={2.4} />
            {stopping ? "Stopping" : "Stop"}
          </button>
        </span>
      </div>
      <p className="nova-task-line">{status.message}</p>
      {status.detail && <p className="nova-task-detail">{status.detail}</p>}
      {step && (
        <div
          className="nova-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={step.total}
          aria-valuenow={stepsDone}
        >
          <i style={{ width: `${(stepsDone / step.total) * 100}%` }} />
        </div>
      )}
      {done.length > 0 && (
        <ol className="nova-trail">
          {done.map((d, i) => (
            <li key={`${i}-${d}`}>{d}</li>
          ))}
        </ol>
      )}
      {shot && (
        <img
          className="nova-shot"
          src={shot}
          alt="What Izuki's window shows now"
        />
      )}
    </div>
  );
}

/** Izuki asks first: the same request the on-screen card shows, answered through the one approval engine. */
function Approve({
  requests,
  compact,
}: {
  requests: ApprovalRequest[];
  compact?: boolean;
}) {
  // Oldest first, with arrows to the rest (docs/APPROVALS.md: "1 of 3").
  const [at, setAt] = useState(0);
  const i = Math.min(at, Math.max(0, requests.length - 1));
  const r = requests[i];
  const [busy, setBusy] = useState(false);
  // The reply belongs to the request it answered, never to the next one.
  const [said, setSaid] = useState<{ id: string; text: string } | null>(null);
  if (!r) return null;
  const where = [
    r.app,
    r.site ? r.site.replace(/^https?:\/\/(www\.)?/, "").split("/")[0] : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const decide = (yes: boolean) => {
    if (busy) return;
    setBusy(true);
    const id = r.id;
    void api
      .approvalAnswer(id, yes)
      .then((text) => setSaid({ id, text }))
      .catch((e) => setSaid({ id, text: String(e) }))
      .finally(() => setBusy(false));
  };
  return (
    <div
      className={cx("nova-ask", compact && "is-compact")}
      role="alertdialog"
      aria-labelledby={`nova-ask-${r.id}`}
    >
      <span className="nova-eyebrow">
        Before I do this
        {requests.length > 1 && (
          <span className="nova-ask-nav izk-no-drag">
            <button type="button" aria-label="Previous request" disabled={i === 0} onClick={() => setAt(i - 1)}>
              ‹
            </button>
            {` ${i + 1} of ${requests.length} `}
            <button type="button" aria-label="Next request" disabled={i === requests.length - 1} onClick={() => setAt(i + 1)}>
              ›
            </button>
          </span>
        )}
      </span>
      <p id={`nova-ask-${r.id}`} className="nova-ask-what">
        {r.target || "This action"}
        {where && <small>{where}</small>}
      </p>
      {r.draft && <pre className="nova-ask-draft">{r.draft}</pre>}
      {r.consequence && <p className="nova-task-detail">{r.consequence}</p>}
      {said?.id === r.id ? (
        <p className="nova-task-detail">{said.text}</p>
      ) : (
        <div className="nova-ask-row izk-no-drag">
          <button
            type="button"
            className="nova-ghost"
            disabled={busy}
            onClick={() => decide(false)}
          >
            Not now
          </button>
          <button
            type="button"
            className="nova-primary"
            disabled={busy}
            onClick={() => decide(true)}
          >
            {r.yes || "Allow"}
          </button>
        </div>
      )}
    </div>
  );
}

const MISSION_WORD: Partial<Record<Mission["state"], string>> = {
  waiting: "Waiting its turn",
  running: "Working",
  paused: "Paused",
  needs_you: "Needs you",
  needs_screen: "Needs your screen",
  done: "Done",
  partial: "Partly done",
  stopped: "Stopped",
  blocked: "Blocked",
  failed: "Didn't work",
  unverified: "Done, not checked",
};

/** The missions rail: the newest few, a press away from the full list. */
function Missions({ missions }: { missions: Mission[] }) {
  const setTab = useIzuki((s) => s.setTab);
  const shown = [...missions].sort((a, b) => b.at - a.at).slice(0, 3);
  if (!shown.length) return null;
  return (
    <footer className="nova-missions" aria-label="Missions">
      <span className="nova-eyebrow">Missions</span>
      <div>
        {shown.map((m) => (
          // Missions live on the Draw page (MissionsCard).
          <button
            key={m.id}
            type="button"
            className="nova-mission izk-no-drag"
            data-state={m.state}
            onClick={() => setTab("draw")}
            title={m.text}
          >
            <b>{m.text}</b>
            <small>{MISSION_WORD[m.state] ?? m.state}</small>
          </button>
        ))}
      </div>
    </footer>
  );
}
