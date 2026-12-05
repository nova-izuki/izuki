/** One saved conversation in the Chat tab's local history. */
export interface ChatSession<T> {
  id: string;
  title: string;
  at: number;
  messages: T[];
  /** Kept at the top of Recent chats and never dropped by the recent cap. */
  pinned?: boolean;
  /** The title was chosen by the person, not generated from their first line. */
  renamed?: boolean;
  /** Write number (see LiveCopy): which copy of the open chat is newer. */
  rev?: number;
}

/**
 * The open chat as saved on its own. `rev` and `session` are written in the
 * same storage write as the messages, so a copy is never half-saved; `rev`
 * counts every write of either copy (no clock, so no ties). An old save has
 * neither: rev 0, and it belongs to whatever chat is open.
 */
export interface LiveCopy<T> {
  rev: number;
  session?: string;
  messages: T[];
}

/**
 * Which copy of the open chat to start with. The live copy unless it belongs
 * to another chat (a switch whose live write failed) or its Recent entry was
 * written after it (a live write that failed while Recent's went through).
 * A chat cleared on purpose is a newer, empty live copy, so it stays clear.
 * With no write numbers anywhere (an old install), the live copy wins, as it
 * always had.
 */
export function startingMessages<T>(live: LiveCopy<T>, session: string, kept?: ChatSession<T>): T[] {
  if (live.session !== undefined && live.session !== session) return kept?.messages ?? [];
  if (kept && (kept.rev ?? 0) > live.rev) return kept.messages;
  return live.messages;
}

/**
 * Keep the unpinned list long enough for real work, but not unbounded: every
 * message copy lives in local storage. Pinned chats are extra and never
 * dropped by this limit.
 */
export const RECENT_CHAT_LIMIT = 50;

/** A short title from the first thing the person asked. */
export function chatTitle(messages: ReadonlyArray<{ role: string; content?: string }>): string {
  const source = messages.find((m) => m.role === "user" && (m.content ?? "").trim())?.content ?? "";
  const plain = source
    .replace(/[`*#>]/g, "")
    .replace(/[\[\]]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!plain) return "New chat";
  return plain.length > 52 ? `${plain.slice(0, 51).trimEnd()}…` : plain;
}

/** How long ago, without making the user read a timestamp. */
export function timeAgo(at: number, now = Date.now()): string {
  const elapsed = Math.max(0, now - at);
  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return new Date(at).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/**
 * Pinned chats first, then the newest unpinned ones (pins are extra, never
 * dropped). `keep` is a chat that must survive the cap, such as one just
 * unpinned: the oldest other unpinned chat makes room for it instead.
 */
export function orderSessions<T>(sessions: readonly ChatSession<T>[], keep?: string): ChatSession<T>[] {
  const pinned = sessions.filter((s) => s.pinned).sort((a, b) => b.at - a.at);
  const unpinned = sessions.filter((s) => !s.pinned).sort((a, b) => b.at - a.at);
  let recent = unpinned.slice(0, RECENT_CHAT_LIMIT);
  const kept = keep === undefined ? undefined : unpinned.find((s) => s.id === keep);
  if (kept && !recent.includes(kept)) recent = [...recent.slice(0, RECENT_CHAT_LIMIT - 1), kept];
  return [...pinned, ...recent];
}

/** Put a conversation first, replacing the same one instead of duplicating it. */
export function rememberSession<T>(
  sessions: readonly ChatSession<T>[],
  id: string,
  title: string,
  messages: T[],
  at = Date.now(),
  rev?: number
): ChatSession<T>[] {
  if (!messages.length) return orderSessions(sessions);
  const existing = sessions.find((s) => s.id === id);
  return orderSessions([
    {
      id,
      // A name the person chose is never overwritten by the auto title on the
      // next message.
      title: existing?.renamed ? existing.title : title.trim() || "New chat",
      at,
      messages,
      pinned: existing?.pinned,
      renamed: existing?.renamed,
      rev,
    },
    ...sessions.filter((s) => s.id !== id),
  ]);
}

/** Keep a conversation at the top (or put it back in age order, never dropping it). */
export function pinSession<T>(sessions: readonly ChatSession<T>[], id: string, pinned = true): ChatSession<T>[] {
  return orderSessions(
    sessions.map((s) => (s.id === id ? { ...s, pinned: pinned || undefined } : s)),
    pinned ? undefined : id
  );
}

/** Rename without changing its place in history. */
export function renameSession<T>(sessions: readonly ChatSession<T>[], id: string, title: string): ChatSession<T>[] {
  const clean = title.trim().replace(/\s+/g, " ").slice(0, 80);
  if (!clean) return sessions.slice();
  return orderSessions(sessions.map((s) => (s.id === id ? { ...s, title: clean, renamed: true } : s)));
}

export function removeSession<T>(sessions: readonly ChatSession<T>[], id: string): ChatSession<T>[] {
  return sessions.filter((s) => s.id !== id);
}

/** Remove every saved chat. Call only after an explicit confirmation. */
export function clearSessions<T>(): ChatSession<T>[] {
  return [];
}

/** Search both the title and the conversation text. */
export function searchSessions<T>(sessions: readonly ChatSession<T>[], query: string): ChatSession<T>[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return sessions.slice();
  return sessions.filter((s) => {
    if (s.title.toLowerCase().includes(needle)) return true;
    return s.messages.some((m) => {
      const content = (m as { content?: unknown } | null)?.content;
      return typeof content === "string" && content.toLowerCase().includes(needle);
    });
  });
}

/** What a reply really did (its steps, the tools it used, an allowed command's output), for the history sent with the next message. */
export interface DoneReply {
  role: string;
  content: string;
  steps?: string[];
  calls?: Array<{ name: string; input: string; ok: boolean }>;
  ran?: string;
}

/**
 * "[Done for real: …]" after a reply, so "u done?" and "keep going" are
 * answered from what happened, not from memory: a click names its control
 * (numbers mean nothing on a reloaded page). A reply cut off mid-task (Stop,
 * or Izuki closed) says so: a step after these may or may not have happened.
 */
/** A reply Izuki closed in the middle of, after it had done something (ChatTab tidy). */
export const CUT_SHORT = "Izuki closed before I finished. Say “keep going” and I'll check what's already done, then carry on.";

/**
 * The message a bare "keep going" sends when Izuki closed mid-task: the task,
 * what it had already done, and an explicit instruction to check before
 * repeating. Sending the original request again let the model replay steps
 * that had already landed (a second click on an added box, #228 phase 4).
 */
export function resumePrompt(objective: string, record: string): string {
  const done = record.replace(/^[\s\n]+/, "").replace(/\n+/g, " ").trim();
  return `Resume the task Izuki was doing when it closed: ${objective.trim()}\nAlready done before it closed: ${done || "[Done for real: nothing confirmed]"}\nCheck the page first. Do not repeat anything that already happened; finish only what is left.`;
}

export function doneRecord(m: DoneReply): string {
  if (m.role !== "assistant") return "";
  const used = (m.calls ?? []).map((c) => `${c.name}: ${c.input.split("\n")[0].slice(0, 160)}${c.ok ? "" : " (didn't work)"}`);
  const did = [...(m.steps ?? []), ...used, ...(m.ran ? [`result: ${m.ran}`] : [])];
  if (!did.length) return "";
  const said = m.content.trim();
  const cut = (used.length > 0 || (m.steps?.length ?? 0) > 0) && (!said || said === "Stopped." || said === CUT_SHORT);
  return `\n[Done for real: ${did.join(" | ")}]${cut ? "\n[It was cut off here, before it finished: a step after these may or may not have happened. Look at the page again before repeating anything.]" : ""}`;
}
