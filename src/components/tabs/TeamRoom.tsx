import { useEffect, useRef, useState } from "react";
import { Loader2, Send, Users } from "lucide-react";
import { api, EV, on, type RoomMsg } from "../../lib/ipc";
import { EmptyState, Section } from "../ui";

/** Each voice in the room gets its own steady colour. */
const TINT: Record<string, string> = {
  Owner: "rgb(148, 163, 184)",
  Izuki: "rgb(129, 140, 248)",
  Claude: "rgb(217, 119, 87)",
  Codex: "rgb(16, 185, 129)",
  ChatGPT: "rgb(16, 185, 129)",
  Freebuff: "rgb(96, 165, 250)",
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

  useEffect(() => {
    let live = true;
    void api.roomList().then((m) => live && setMsgs(m));
    const off = on<RoomMsg[]>(EV.room, (fresh) =>
      setMsgs((m) => [...m, ...fresh.filter((f) => !m.some((x) => x.at === f.at && x.from === f.from && x.text === f.text))].slice(-300)),
    );
    return () => {
      live = false;
      void off.then((f) => f());
    };
  }, []);
  // Braces: scrollIntoView returns a Promise in newer WebView2, and an effect must return nothing.
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [msgs.length]);

  const send = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setError("");
    try {
      const m = await api.roomSay(text);
      setMsgs((all) => [...all, m]);
      setDraft("");
    } catch (e) {
      setError(String(e));
    } finally {
      setSending(false);
    }
  };

  return (
    <Section
      title="Team room"
      foldable={false}
      hint="You, Izuki, Claude, Codex and Freebuff, talking on this PC. Say @Izuki to ask Izuki. Nothing said here runs on your PC."
    >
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
          placeholder="Write to the team… (@Izuki to ask Izuki)"
          aria-label="Write to the team"
          value={draft}
          maxLength={4000}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" className="izk-btn-primary izk-no-drag flex h-[38px] items-center gap-1.5 px-3.5 text-[12.5px]" disabled={!draft.trim() || sending}>
          {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Send
        </button>
      </form>
      {error && <p className="mt-2 text-[11.5px] text-red-300" role="alert">{error}</p>}
    </Section>
  );
}
