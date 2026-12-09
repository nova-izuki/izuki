/** What Izuki said, in words, with the request it belonged to (`requestSeq` when it was said). */
export type Said = { text: string; at: number; seq: number };

/** Record a line: a reply streamed sentence by sentence keeps every sentence of its request, in order. */
export function addSaid(prev: Said | null, text: string, at: number, seq: number): Said {
  return prev && prev.seq === seq ? { text: `${prev.text.trimEnd()} ${text.trimStart()}`, at, seq } : { text, at, seq };
}

export const DRAFT_UNFINISHED = "That draft didn't finish. Press Done, then ask again.";

/**
 * The Stage draft's answer once its request returns: everything it said (see addSaid), unless
 * something cut it off. A newer request, Stop or the stuck-watchdog each move
 * `requestSeq` past the draft's own number (`before + 1`). Only lines stamped
 * with exactly that number count: the replies that take no number ("what are
 * you doing?", practical turns) are asides and never recorded.
 */
export function draftAnswer(said: Said | null, from: number, before: number, seqNow: number): string {
  const cut = seqNow > before + 1;
  return (!cut && said && said.at >= from && said.seq === before + 1 ? said.text : "") || DRAFT_UNFINISHED;
}
