import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Send, Square, Users } from "lucide-react";
import { useDictation } from "../../hooks/useDictation";
import { api, emit, EV, on, type RoomAgent, type RoomMsg } from "../../lib/ipc";
import { useIzuki } from "../../lib/store";
import { cx, EmptyState, Section } from "../ui";
import { VoiceFlow } from "../CursorWave";

/** Each voice in the room gets its own steady colour. */
const TINT: Record<string, string> = {
  Owner: "rgb(148, 163, 184)",
  Izuki: "rgb(129, 140, 248)",
  Claude: "rgb(217, 119, 87)",
  Codex: "rgb(16, 185, 129)",
  ChatGPT: "rgb(16, 185, 129)",
  Gemini: "rgb(250, 204, 21)",
  Freebuff: "rgb(96, 165, 250)",
  Copilot: "rgb(167, 139, 250)",
};
const tint = (from: string) => TINT[from] ?? "rgb(203, 213, 225)";
const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/**
 * The team room (room.rs): the owner, Izuki, and the AIs that build Izuki —
 * Claude Code, Codex, Freebuff — talking on this PC. Agents join from their
 * terminals with `node tools/room.mjs`. "@Izuki" gets Izuki's answer, in
 * words only: nothing said here ever runs on the PC.
 */
export function TeamRoom() {
  const [msgs, setMsgs] = useState<RoomMsg[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);
  // Spoke into the room: the answers are read out too, for a few minutes,
  // so a talk with the team needs no reading (unless replies are muted).
  const voiced = useRef(0);

  useEffect(() => {
    let live = true;
    void api.roomList().then((m) => live && setMsgs(m));
    const off = on<RoomMsg[]>(EV.room, (fresh) => {
      setMsgs((m) => [...m, ...fresh.filter((f) => !m.some((x) => x.at === f.at && x.from === f.from && x.text === f.text))].slice(-300));
      const answers = fresh.filter((f) => f.from !== "Owner");
      if (answers.length && Date.now() < voiced.current && useIzuki.getState().settings?.speak_responses !== false) {
        void emit(EV.say, { text: answers.map((f) => `${f.from}: ${f.text}`).join("\n"), reply: true });
      }
    });
    return () => {
      live = false;
      void off.then((f) => f());
    };
  }, []);
  // Braces: scrollIntoView returns a Promise in newer WebView2, and an effect must return nothing.
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [msgs.length]);

  const send = async (said?: string) => {
    const text = (said ?? draft).trim();
    if (!text || sending) return;
    setSending(true);
    setError("");
    try {
      const m = await api.roomSay(text);
      setMsgs((all) => [...all, m]);
      if (said === undefined) setDraft("");
    } catch (e) {
      setError(String(e));
    } finally {
      setSending(false);
    }
  };

  // Who's writing an answer right now, shown under the chat like "typing…".
  const [thinking, setThinking] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    const load = () =>
      void api
        .roomAgents()
        .then((a) => live && setThinking(a.filter((x) => x.busy).map((x) => x.name)))
        .catch(() => undefined);
    load();
    const off = on<void>(EV.roomAgents, load);
    return () => {
      live = false;
      void off.then((f) => f());
    };
  }, []);
  useEffect(() => {
    if (thinking.length) end.current?.scrollIntoView({ block: "end" });
  }, [thinking.length]);

  // Talk instead of typing, with the Chat tab's own speech-to-text: the words
  // land in the box to check, or go straight out with "send when heard" on.
  const autosend = useIzuki((s) => s.settings?.dictation_autosend ?? false);
  const [heard, setHeard] = useState("");
  const [micNote, setMicNote] = useState("");
  const mic = useDictation(
    (words) => {
      const said = words.trim();
      setHeard("");
      if (!said) return;
      voiced.current = Date.now() + 3 * 60_000;
      if (autosend) void send(said);
      else setDraft((d) => (d.trim() ? `${d.trim()} ${said}` : said));
    },
    {
      onLevel: (level) => void emit(EV.voiceLevel, level),
      onPartialText: setHeard,
      onNothing: (why) => {
        setHeard("");
        if (why !== "error") setMicNote("Didn't hear anything. Try again, or type it.");
      },
    },
  );
  const toggleMic = () => {
    setMicNote("");
    if (mic.listening) return mic.stop();
    if (mic.transcribing) return mic.cancel();
    mic.start();
  };

  return (
    <Section
      title="Team room"
      foldable={false}
      hint="You and the AIs on this PC, talking live. Just type and Izuki answers. Name an AI (ChatGPT, Claude, Gemini) or say @all to ask the others, and they can ask each other. Ask Izuki to do something and it does it; when another AI asks, you say yes first."
    >
      <AisHere msgs={msgs} />
      <div className="flex max-h-[56vh] min-h-[220px] flex-col gap-2 overflow-y-auto pr-1" aria-live="polite">
        {msgs.length === 0 ? (
          <EmptyState
            icon={<Users size={22} />}
            title="Nobody has said anything yet"
            body="When Claude, Codex or Freebuff post what they're working on, it shows up here. Say hello, or ask @Izuki something."
          />
        ) : (
          msgs.map((m, i) => (
            <div key={`${m.at}-${i}`} className="rounded-[14px] border border-white/[0.06] bg-white/[0.03] px-3 py-2">
              <div className="mb-0.5 flex items-baseline gap-2 text-[11.5px]">
                <b style={{ color: tint(m.from) }}>{m.from}</b>
                <span className="text-izk-muted">{time(m.at)}</span>
              </div>
              <p className="whitespace-pre-wrap break-words text-[13px] leading-snug text-white/90">{m.text}</p>
            </div>
          ))
        )}
        {thinking.length > 0 && (
          <p className="flex items-center gap-1.5 px-1 text-[11.5px] text-izk-muted" aria-live="polite">
            <Loader2 size={11} className="animate-spin" />
            {thinking.join(" and ")} {thinking.length === 1 ? "is" : "are"} typing…
          </p>
        )}
        <div ref={end} />
      </div>
      <form
        className="mt-3 flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <input
          className="izk-field izk-no-drag h-[38px] flex-1 px-3 text-[13px]"
          placeholder="Write to the team… (name an AI to ask it)"
          aria-label="Write to the team"
          value={draft}
          maxLength={4000}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button
          type="button"
          onClick={toggleMic}
          disabled={!mic.available || sending}
          aria-label={mic.listening ? "Done talking" : mic.transcribing ? "Cancel writing down" : "Talk instead of typing"}
          aria-pressed={mic.listening}
          title={mic.listening ? "Listening. Click again when you're done." : mic.transcribing ? "Writing down what you said. Click to cancel." : "Talk instead of typing"}
          className={cx("izk-pill izk-chat-mic izk-no-drag flex h-[38px] w-[38px] shrink-0 items-center justify-center", mic.listening && "is-listening")}
        >
          {mic.listening ? <Square size={11} strokeWidth={0} fill="currentColor" aria-hidden="true" /> : mic.transcribing ? <Loader2 size={15} className="animate-spin" /> : <Mic size={15} strokeWidth={2.2} />}
        </button>
        <button type="submit" className="izk-btn-primary izk-no-drag flex h-[38px] items-center gap-1.5 px-3.5 text-[12.5px]" disabled={!draft.trim() || sending}>
          {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Send
        </button>
      </form>
      {mic.listening && (
        <div className="izk-chat-flow is-compact mt-2" aria-hidden="true">
          <VoiceFlow />
        </div>
      )}
      {(mic.listening || mic.transcribing) && (
        <p className="mt-2 text-[11.5px] text-izk-muted" aria-live="polite">{mic.listening ? heard || "Listening…" : "Writing down what you said…"}</p>
      )}
      {(micNote || mic.error) && !mic.listening && <p className="mt-2 text-[11.5px] text-izk-muted">{mic.error ?? micNote}</p>}
      {error && <p className="mt-2 text-[11.5px] text-red-300" role="alert">{error}</p>}
    </Section>
  );
}

/**
 * The AIs found on this PC, and one switch to connect them all. Connected,
 * ChatGPT, Claude and Gemini answer here when they're named (room.rs, in a
 * talk-only mode); Freebuff posts by itself while it works. Each row says
 * what that AI is doing: thinking, its last words here, or why it can't.
 */
function AisHere({ msgs }: { msgs: RoomMsg[] }) {
  const [list, setList] = useState<RoomAgent[] | null>(null);
  const connected = useIzuki((s) => s.settings?.team_connected ?? false);
  const patch = useIzuki((s) => s.patchSettings);
  const [signing, setSigning] = useState("");

  const signIn = (name: string) => {
    api.roomSignIn(name).then(
      () => setSigning(`${name}'s sign-in is open. ${name === "Gemini" ? "Pick Sign in with Google, " : ""}finish it in your browser, then close that window.`),
      (e) => setSigning(String(e)),
    );
  };

  useEffect(() => {
    let live = true;
    const load = () => void api.roomAgents().then((a) => live && setList(a)).catch(() => undefined);
    load();
    const off = on<void>(EV.roomAgents, load);
    return () => {
      live = false;
      void off.then((f) => f());
    };
  }, []);

  const askable = (list ?? []).some((a) => a.answers && a.name !== "Izuki");
  const said = (name: string) => [...msgs].reverse().find((m) => m.from === name)?.text;

  return (
    <div className="mb-3 rounded-[14px] border border-white/[0.08] bg-white/[0.03] p-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-white/90">AIs on this PC</div>
          <div className="text-[11.5px] leading-snug text-izk-muted">
            {connected ? "Connected. Name one (ChatGPT, Claude) or say @all. They talk here and ask Izuki when something needs doing." : "Connect them and they answer here when you name them."}
          </div>
        </div>
        <button
          type="button"
          className={(connected ? "izk-pill" : "izk-btn-primary") + " izk-no-drag h-[32px] shrink-0 px-3.5 text-[12px]"}
          aria-pressed={connected}
          disabled={!connected && !askable}
          onClick={() => patch({ team_connected: !connected })}
        >
          {connected ? "Disconnect" : "Connect all"}
        </button>
      </div>
      {list === null ? (
        <div className="flex items-center gap-2 text-[12px] text-izk-muted"><Loader2 size={13} className="animate-spin" /> Looking for AIs…</div>
      ) : (
        <ul className="flex flex-col gap-1.5" aria-label="AIs on this PC">
          {list.map((a) => {
            const on_ = a.found && (a.name === "Izuki" || !a.answers || connected);
            const trouble = a.note.startsWith("Couldn't");
            const last = said(a.name);
            const doing = a.busy ? "Thinking…" : trouble || !a.found || !last ? a.note : `“${last.length > 90 ? last.slice(0, 89) + "…" : last}”`;
            return (
              <li key={a.name} className="flex items-center gap-2.5 text-[12px]">
                <span
                  className={"h-2 w-2 shrink-0 rounded-full" + (a.busy ? " animate-pulse" : "")}
                  style={{ background: !a.found ? "rgba(148,163,184,0.35)" : trouble ? "rgb(251,113,133)" : on_ ? "rgb(52,211,153)" : "rgba(148,163,184,0.8)" }}
                  aria-hidden
                />
                <b className="w-[64px] shrink-0" style={{ color: a.found ? tint(a.name) : "rgba(148,163,184,0.6)" }}>{a.name}</b>
                <span className={"min-w-0 truncate " + (a.found ? "text-white/70" : "text-white/35")} title={a.busy ? "Thinking…" : last ?? a.note}>
                  {!a.found ? "Not on this PC" : a.sign_in ? "Not signed in yet" : on_ || a.name === "Izuki" ? doing : "Found — connect to let it answer"}
                </span>
                {a.sign_in && (
                  <button type="button" className="izk-btn-primary izk-no-drag ml-auto h-[26px] shrink-0 px-3 text-[11.5px]" onClick={() => signIn(a.name)} aria-label={`Sign in to ${a.name}`}>
                    Sign in
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {signing && <div className="mt-2 text-[11.5px] leading-snug text-izk-muted" role="status">{signing}</div>}
    </div>
  );
}
