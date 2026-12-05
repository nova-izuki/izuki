import { useEffect, useRef, useState } from "react";
import { api, emit, EV } from "../lib/ipc";
import { useIzuki } from "../lib/store";
import { sendChatCommand } from "./VoiceEngine";
import { withObservedContext } from "../lib/observedContext";
import { Section } from "./ui";

type Mode = "pause_resume" | "pause" | "play" | "slow";

// This is deliberately a bounded, low-noise teaching loop. A video gets
// enough time to advance to a new idea before another screen/model pass, and
// it cannot quietly turn into an expensive unattended background job.
const FOLLOW_INTERVAL_MS = 30_000;
const MAX_EXPLANATIONS = 8;
const MAX_LESSON_MS = 12 * 60_000;

/** A bounded lesson session, active only while the user watches this video. */
export function TeachingCard() {
  const [mode, setMode] = useState<Mode>("pause_resume");
  const [lessonQuery, setLessonQuery] = useState("");
  const [lessonSource, setLessonSource] = useState<"web" | "youtube">("web");
  const [auto, setAuto] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const generation = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; generation.current++; clearTimeout(timer.current); }; }, []);

  const explain = async (mine: number) => {
    setBusy(true);
    try {
      const shouldPause = mode === "pause" || mode === "pause_resume";
      const before = await api.browserVideo("read", true);
      if (mine !== generation.current) return before;
      const v = await api.browserVideo(shouldPause ? "pause" : mode === "slow" ? "slow" : "read", false, before.videoId);
      if (mine !== generation.current) return v;
      setNote(`Explaining ${Math.floor(v.time / 60)}:${String(Math.floor(v.time % 60)).padStart(2, "0")} · ${v.rate}×`);
      await sendChatCommand(
        withObservedContext(
          "Explain this video frame on my screen. Playback is already handled: " +
            (shouldPause ? "it is paused; do not operate the player while explaining." : "keep its current playback and speed.") +
            " Teach one useful idea in a short, friendly explanation. First identify the exact visible idea. Use at most two precise pen marks, only on a readable caption or visible object; keep every mark inside the video frame. If the frame is unclear, say so and draw nothing. Only explain and draw; do not click, type, or press keys.",
          {
            title: v.title,
            detail: `Video position ${v.time}s at ${v.rate}×. Page data: ${JSON.stringify({ captions: v.captions })}`,
          }
        )
      );
      if (mine === generation.current && mode === "pause_resume" && !before.paused) {
        try {
          await api.browserVideo("play", false, v.videoId);
          setNote("Explanation complete · video resumed.");
        } catch {
          setNote("Explanation complete. Tap Play once in this video, then Izuki can keep following it.");
        }
      }
      return v;
    } finally { if (mounted.current) setBusy(false); }
  };

  /**
   * A video to teach from: the one playing in the Izuki browser — or, when
   * nothing is and a topic is typed, the top video for it, opened and
   * started. `false` (with a note saying why) if there's still none.
   */
  const ensureVideo = async (mine: number) => {
    const topic = lessonQuery.trim();
    const held = await api.browserVideo("read", true).catch(() => null);
    // A video already playing is the lesson. A paused one is too — unless a
    // topic is typed, then that topic gets a fresh lesson.
    if (held?.videoId && (!held.paused || !topic)) return true;
    if (!topic) {
      setNote("Open a video in the Izuki browser first — or type a topic above and I'll find one.");
      return false;
    }
    setNote(`Finding a lesson on “${topic}”…`);
    const [url, title] = await api.lessonVideo(topic);
    if (mine !== generation.current) return false;
    await api.browserShow(url);
    setNote(`Opening “${title || topic}”…`);
    // Give the page a moment to load its player, then make sure it's playing.
    for (let i = 0; i < 24 && mine === generation.current; i++) {
      await new Promise((r) => setTimeout(r, 750));
      const v = await api.browserVideo("read", false).catch(() => null);
      if (!v?.videoId) continue;
      if (!v.paused) return true;
      if (i >= 4) {
        // Nudge it, then believe only what the player says.
        await api.browserVideo("play", false, v.videoId).catch(() => undefined);
        const after = await api.browserVideo("read", false).catch(() => null);
        if (after?.videoId && !after.paused) return true;
      }
    }
    if (mine === generation.current) setNote("The video didn't load — tap Play in it once, then press Teach in real time again.");
    return false;
  };

  const start = async (automatic: boolean) => {
    const mine = ++generation.current;
    clearTimeout(timer.current); setAuto(automatic);
    setBusy(true);
    try {
      if (!(await ensureVideo(mine))) { if (mine === generation.current) setAuto(false); return; }
    } catch (e) {
      if (mine === generation.current) { setNote(String(e)); setAuto(false); }
      return;
    } finally { if (mounted.current) setBusy(false); }
    if (mine !== generation.current) return;
    const began = Date.now(); let count = 0; let lastTime = -1; let lessonVideo = "";
    const tick = async (first: boolean) => {
      if (mine !== generation.current || !mounted.current) return;
      try {
        if (!first) {
          const current = await api.browserVideo("read");
          if (mine !== generation.current) return;
          if (current.videoId !== lessonVideo) { setNote("Lesson ended: you changed videos."); setAuto(false); return; }
          if (Date.now() - began > MAX_LESSON_MS) { setNote("Lesson ended after 12 minutes. Start another when ready."); setAuto(false); return; }
          if (!current.focused || current.paused || Math.abs(current.time - lastTime) < 10 || useIzuki.getState().voice.busy) {
            timer.current = setTimeout(() => void tick(false), FOLLOW_INTERVAL_MS); return;
          }
        }
        const v = await explain(mine);
        if (mine !== generation.current || !mounted.current) return;
        lessonVideo = v.videoId; lastTime = v.time; count++;
        if (automatic && count < MAX_EXPLANATIONS) {
          setNote(`Lesson active · ${count}/${MAX_EXPLANATIONS} explanations. ${mode === "pause" ? "Resume the video when you're ready." : "Next check in about 30 seconds."}`);
          timer.current = setTimeout(() => void tick(false), FOLLOW_INTERVAL_MS);
        } else { setAuto(false); if (automatic) setNote("Lesson complete. Start another when ready."); }
      } catch (e) { if (mounted.current && mine === generation.current) { setNote(String(e)); setAuto(false); } }
    };
    await tick(true);
  };
  const control = async (action: "play" | "slow" | "normal") => {
    try { const v = await api.browserVideo(action); setNote(`${v.paused ? "Paused" : "Playing"} · ${v.rate}×`); }
    catch (e) { setNote(String(e)); }
  };

  const findLesson = () => {
    const query = lessonQuery.trim();
    if (!query) {
      void api.browserShow();
      setNote("What would you like to learn? Type a topic, choose Web or YouTube, then find a lesson.");
      return;
    }
    const url = lessonSource === "youtube"
      ? `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
      : `https://www.google.com/search?q=${encodeURIComponent(`${query} video lesson`)}`;
    void api.browserShow(url);
    setNote(`Searching ${lessonSource === "youtube" ? "YouTube" : "the web"} for “${query}”. Open any supported video, then press Explain now.`);
  };

  return <Section title="Video classroom" hint="Open a lesson in the Izuki browser. Izuki explains the visible frame and captions with pen marks on your screen.">
    <div className="flex flex-wrap gap-2">
      <input aria-label="Lesson topic" value={lessonQuery} onChange={(e) => setLessonQuery(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") findLesson(); }} placeholder="What should we learn?" className="izk-field izk-no-drag min-w-44 flex-1 py-1.5 text-[11.5px]" />
      <select aria-label="Lesson source" value={lessonSource} onChange={(e) => setLessonSource(e.target.value as "web" | "youtube")} className="izk-field izk-no-drag w-auto py-1 text-[11.5px]"><option value="web">Web video</option><option value="youtube">YouTube</option></select>
      <button className="izk-pill izk-no-drag px-3 py-1.5 text-[11.5px]" onClick={findLesson}>Find a lesson</button>
      <select aria-label="Teaching playback" disabled={busy || auto} className="izk-field izk-no-drag w-auto py-1 text-[11.5px]" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
        <option value="pause_resume">Pause · explain · resume</option>
        <option value="pause">Pause & explain</option><option value="play">Explain while playing</option><option value="slow">Slow to 0.75× & explain</option>
      </select>
      <button disabled={busy || auto} className="izk-btn-primary izk-no-drag px-3 py-1.5 text-[11.5px] disabled:opacity-40" onClick={() => void start(false)}>Explain now</button>
      <button disabled={busy || auto} className="izk-pill izk-no-drag px-3 py-1.5 text-[11.5px] disabled:opacity-40" onClick={() => void start(true)}>Teach in real time</button>
      {(busy || auto) && <button className="izk-pill izk-no-drag px-3 py-1.5 text-[11.5px]" onClick={() => { generation.current++; clearTimeout(timer.current); setAuto(false); setBusy(false); setNote("Lesson stopped."); void emit(EV.stopSpeaking); }}>Stop lesson</button>}
    </div>
    <div className="mt-2 flex flex-wrap gap-2">
      <button className="izk-pill izk-no-drag px-3 py-1 text-[11px]" onClick={() => void control("play")}>Resume video</button>
      <button className="izk-pill izk-no-drag px-3 py-1 text-[11px]" onClick={() => void control("normal")}>Normal speed</button>
    </div>
    <p className="mt-2 text-[10.5px] leading-relaxed text-izk-muted">Type a topic and press Teach in real time — Izuki finds a video, plays it and teaches as it goes. Or open any video yourself. Works with the largest visible HTML5 video in the Izuki browser, not just YouTube. Real-time teaching checks about every 30 seconds only while the video is playing in front, up to eight explanations or 12 minutes. Embedded or protected players may require one Play tap before they can resume.</p>
    {note && <p role="status" className="mt-2 text-[11.5px] text-izk-teal">{note}</p>}
  </Section>;
}
