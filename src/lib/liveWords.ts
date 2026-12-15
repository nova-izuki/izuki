/**
 * The live words box and the "answer is in" signal, kept apart from the
 * voice engine so they can be tested on their own (tools/live-words-check.mjs).
 */

/** "Hey Nova, what's the time?" said while it's already listening: the wake word isn't part of the question. */
export const dropWakeWord = (text: string) =>
  text.replace(/^\s*(hey|hi|ok|okay)[\s,]+(nova|jarvis|izuki)\b[\s,.!?]*(?=\S)/i, "");

/**
 * Your words while you talk, then the final words. Half-heard words never
 * outlive their listen, and dropping them never wipes final words still on show.
 */
export function liveWords(send: (text: string, final: boolean) => void) {
  let partial = false;
  return {
    partial(text: string) {
      partial = !!text;
      send(text, false);
    },
    final(text: string) {
      partial = false;
      send(text, true);
    },
    clear() {
      partial = false;
      send("", false);
    },
    /** A listen ended with nothing to act on: take its half-heard words down. */
    drop() {
      if (!partial) return;
      partial = false;
      send("", false);
    },
  };
}

/**
 * Feed it every EV.thinking value after a request goes out; it calls `done`
 * once, when the answer is in (thinking went on, then off). An "off" before
 * this request started thinking is an earlier request's tail and is ignored.
 */
export function whenAnswered(done: () => void) {
  let saw = false;
  let over = false;
  return (thinking: boolean) => {
    if (over) return;
    if (thinking) saw = true;
    else if (saw) {
      over = true;
      done();
    }
  };
}
