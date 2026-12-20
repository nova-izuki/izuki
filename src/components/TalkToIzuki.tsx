import { findFeatures, openFeature } from "./FeatureFinder";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Captions,
  ChevronDown,
  Ear,
  Hand,
  Loader2,
  MessageCircle,
  Keyboard,
  Mic,
  MicOff,
  MousePointer2,
  RotateCcw,
  Send,
  Sparkles,
  Timer,
  Volume1,
  Volume2,
  PanelTop,
  X,
} from "lucide-react";
import { useDictation } from "../hooks/useDictation";
import { Row, Section, Segmented, Slider, Toggle, cx } from "./ui";
import { useIzuki } from "../lib/store";
import { api, EV, emit } from "../lib/ipc";
import { sendChatCommand } from "./VoiceEngine";
import { VoicePicker } from "./VoicePicker";
import { MicPicker } from "./MicPicker";
import { QuietHoursRow } from "./QuietHoursRow";
import { WakeWords } from "./WakeWords";
import { WakeSpeakers } from "./WakeSpeakers";
import { hasNaturalVoice, openVoiceSettings } from "../lib/speak";

/**
 * The "Talk to Izuki" card on the Draw tab.
 *
 * Purely a view: the actual wake-word microphone session lives in
 * `<VoiceEngine />`, mounted once at the top of the app so it survives tab
 * switches and the window being hidden to the tray. This component only
 * flips settings and reads the engine's broadcast state back out of the store.
 */
/** One thing a starter can do now: `send` asks it straight away; otherwise the words go in the box to finish. */
export type StarterIdea = { label: string; say: string; send?: boolean };
/** `starters`: one-tap beginnings (label, icon, the words put in the box, an optional line under it, and
 * optionally a function giving real things to do now). With ideas, a tap opens them instead of filling the box. */
export type Starter = [string, React.ReactNode, string, string?, (() => Promise<StarterIdea[]>)?];
/** "Use my PC" → "use-my-pc": a stable hook for each starter card's style. */
const starterKey = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export function DrawCommandBar({ starters }: { starters?: Starter[] } = {}) {
  const busy = useIzuki((s) => s.voice.busy);
  const autosend = useIzuki((s) => s.settings.dictation_autosend);
  const [text, setText] = useState("");
  // The starter whose ideas are open, and those ideas.
  const [open, setOpen] = useState<{ label: string; ideas: StarterIdea[] } | null>(null);
  // Words heard so far while the mic is on, a short note when it caught nothing,
  // and whether the last microphone message was put away.
  const [partial, setPartial] = useState("");
  const [micNote, setMicNote] = useState<string | null>(null);
  const [micErrorHidden, setMicErrorHidden] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const section = useRef<HTMLElement>(null);
  const micBars = useRef<HTMLSpanElement>(null);
  // Words already in the box before the mic opened: speech is added after them.
  const typedBefore = useRef("");
  const setTab = useIzuki((s) => s.setTab);
  const dictation = useDictation(
    (heard) => {
      const said = heard.trim();
      setPartial("");
      setMicNote(null);
      if (!said) return;
      const prefix = typedBefore.current.trim();
      typedBefore.current = "";
      const next = prefix ? `${prefix} ${said}` : said;
      // The hands-free choice sends straight away; otherwise the words wait in
      // the box, editable, so a misheard name is a quick fix before it runs.
      if (autosend && !prefix && !busy) {
        setText("");
        void sendChatCommand(said);
        return;
      }
      setText(next);
      requestAnimationFrame(() => {
        const el = input.current;
        if (!el) return;
        el.focus();
        el.setSelectionRange(next.length, next.length);
      });
    },
    {
      // Real microphone loudness moves the bars in the mic button.
      onLevel: (level) => micBars.current?.style.setProperty("--mic-scale", (0.35 + level * 0.65).toFixed(2)),
      onPartialText: (words) => setPartial(words),
      onNothing: (why) => {
        typedBefore.current = "";
        setPartial("");
        if (why === "unclear") setMicNote("Didn't catch words — try again, or type it.");
        else if (why === "silence" || why === "cancelled") setMicNote("Didn't hear anything — try again, or type it.");
      },
    }
  );
  const cancelMicRef = useRef(dictation.cancel);
  cancelMicRef.current = dictation.cancel;
  const listening = dictation.listening;
  // Esc while the mic is on stops listening and drops what was heard so far.
  useEffect(() => {
    if (!listening) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      typedBefore.current = "";
      setPartial("");
      cancelMicRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [listening]);

  // End the mic before anything else takes over the box (a starter, an idea,
  // a found feature or Send), so later words cannot overwrite a new choice.
  const stopMic = () => {
    if (dictation.listening || dictation.transcribing) dictation.cancel();
    typedBefore.current = "";
    setPartial("");
  };
  const submit = () => {
    const value = text.trim();
    if (!value || busy) return;
    stopMic();
    setText("");
    setOpen(null);
    setMicNote(null);
    void sendChatCommand(value);
  };
  const fill = (words: string) => {
    stopMic();
    setOpen(null);
    setMicNote(null);
    setText(words);
    requestAnimationFrame(() => {
      const el = input.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(words.length, words.length);
    });
  };
  const pick = (idea: StarterIdea) => {
    if (!idea.send) return fill(idea.say);
    if (busy) return;
    stopMic();
    setOpen(null);
    setMicNote(null);
    void sendChatCommand(idea.say);
  };
  const tapStarter = (label: string, words: string, ideas?: () => Promise<StarterIdea[]>) => {
    // Any starter tap ends the mic first, including one that opens ideas: later
    // words must not land in the box and close the tray.
    stopMic();
    setMicNote(null);
    if (!ideas) return fill(words);
    if (open?.label === label) return setOpen(null);
    void ideas().then((list) => setOpen({ label, ideas: list }), () => fill(words));
  };
  const closeIdeas = () => {
    if (!open) return;
    const key = starterKey(open.label);
    setOpen(null);
    requestAnimationFrame(() => section.current?.querySelector<HTMLButtonElement>(`.izk-starter[data-starter="${key}"]`)?.focus());
  };
  const toggleMic = () => {
    if (listening) {
      dictation.stop();
      return;
    }
    if (dictation.transcribing) {
      // Still writing down the last words: a second click puts them away.
      dictation.cancel();
      typedBefore.current = "";
      setPartial("");
      setMicNote(null);
      return;
    }
    if (busy) return;
    setMicNote(null);
    setMicErrorHidden(false);
    setPartial("");
    if (micBars.current) micBars.current.style.setProperty("--mic-scale", "0.35");
    typedBefore.current = text;
    dictation.start();
  };
  // Find anything in Izuki as you type (the same as Ctrl+K) — Enter still sends it as a command.
  const found = text.trim().length >= 2 ? findFeatures(text, 3) : [];
  const micError = dictation.error && !micErrorHidden ? dictation.error : null;
  const micTone = micError ? "error" : micNote ? "notice" : listening ? "live" : "busy";
  // Screen readers hear the phase changes, not every sight of a partial word.
  const announced = listening
    ? "Listening. Speak now."
    : dictation.transcribing
      ? "Writing down what you said."
      : (micError ?? micNote ?? "");
  // Lives in the panel's header (under the tabs), so it never scrolls away.
  return (
    <section
      ref={section}
      id="draw-command"
      className="izk-command-section relative"
      aria-label="Type a command"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open && !e.defaultPrevented) {
          e.preventDefault();
          closeIdeas();
        }
      }}
    >
      <label htmlFor="draw-command-input" className="sr-only">Or type it</label>
      <form className="izk-command-dock flex items-center gap-2 rounded-[16px] p-1.5" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <span className="izk-command-glyph" aria-hidden="true"><Sparkles size={14} strokeWidth={2.2} /></span>
        <input
          ref={input}
          id="draw-command-input"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            // Words typed while the mic is on stay in front of what is heard.
            if (listening) typedBefore.current = e.target.value;
            setMicNote(null);
            if (dictation.error) setMicErrorHidden(true);
            api.prefetchWhileTyping();
          }}
          onKeyDown={(e) => { if (e.key === "Enter" && e.nativeEvent.isComposing) e.preventDefault(); }}
          disabled={busy}
          placeholder={listening ? "Listening… speak now" : "Tell Izuki what to do — “open Spotify”, “summarise this page”…"}
          className="izk-command-input h-[38px] min-w-0 flex-1 bg-transparent px-2 text-[12.5px] text-izk-ink outline-none placeholder:text-izk-muted/55"
        />
        <button
          type="button"
          onClick={toggleMic}
          disabled={busy}
          aria-label={dictation.transcribing ? "Cancel writing down" : "Speak instead"}
          aria-pressed={listening}
          title={dictation.transcribing ? "Writing down what you said — click to cancel" : listening ? "Listening — click the mic again or press Esc to stop" : "Speak instead of typing — click, talk, and your words land here"}
          className={cx("izk-command-mic izk-no-drag flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[12px] disabled:opacity-40", listening && "is-listening")}
        >
          {listening ? (
            <span ref={micBars} className="izk-mic-bars" aria-hidden="true"><i /><i /><i /><i /></span>
          ) : dictation.transcribing ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <Mic size={16} strokeWidth={2.2} aria-hidden="true" />
          )}
        </button>
        <button type="submit" aria-label="Send command" disabled={busy || !text.trim()} className="izk-btn-primary flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[12px] disabled:opacity-40"><Send size={15} /></button>
      </form>
      <span className="sr-only" role="status" aria-live="polite">{announced}</span>
      {(listening || dictation.transcribing || micError || micNote) && (
        <div className="nova-mic-note" data-tone={micTone}>
          {listening ? (
            <span className="nova-mic-dot" aria-hidden="true" />
          ) : dictation.transcribing ? (
            <Loader2 size={13} className="animate-spin" aria-hidden="true" />
          ) : (
            <AlertCircle size={13} aria-hidden="true" />
          )}
          <span className="nova-mic-text">
            {listening
              ? partial
                ? `Hearing “${partial}”`
                : "Listening… speak now"
              : dictation.transcribing
                ? "Writing down what you said…"
                : (micError ?? micNote)}
          </span>
          {listening && <span className="nova-mic-hint">Click the mic or press Esc to stop</span>}
          {!listening && !dictation.transcribing && (
            <button
              type="button"
              className="nova-mic-dismiss izk-no-drag"
              aria-label="Dismiss microphone message"
              title="Dismiss"
              onClick={() => {
                setMicErrorHidden(true);
                setMicNote(null);
              }}
            >
              <X size={12} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
      {starters && !text && (
        <div className="nova-starters">
          <div className="nova-starters-head" aria-hidden="true">
            <span className="nova-starters-title"><i />Quick start</span>
            <span className="nova-starters-hint">Tap a card to start — or type above</span>
          </div>
          <div className="izk-starters" role="group" aria-label="Start with">
            {starters.map(([label, icon, words, line, ideas]) => {
              const isOpen = !!ideas && open?.label === label;
              return (
                <button
                  key={label}
                  type="button"
                  className="izk-no-drag izk-starter"
                  data-starter={starterKey(label)}
                  data-ideas={ideas ? "true" : undefined}
                  aria-expanded={ideas ? isOpen : undefined}
                  onClick={() => tapStarter(label, words, ideas)}
                >
                  <span className="izk-starter-top">
                    <span className="izk-starter-icon" aria-hidden="true">{icon}</span>
                    <span className="izk-starter-go" aria-hidden="true">
                      {ideas ? <ChevronDown size={12} strokeWidth={2.3} /> : <ArrowRight size={12} strokeWidth={2.3} />}
                    </span>
                  </span>
                  <span className="izk-starter-copy">
                    <b>{label}</b>
                    {line ? <small>{line}</small> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {starters && !text && open && (
        <div className="nova-ideas" role="region" aria-label={`${open.label}: things to do now`}>
          <span className="nova-ideas-label" aria-hidden="true"><i />{open.label} — start now</span>
          <div className="nova-ideas-row">
            {open.ideas.map((idea) => (
              <button key={idea.label} type="button" disabled={busy && idea.send} onClick={() => pick(idea)} className="nova-idea izk-no-drag">
                <span>{idea.label}{idea.send ? "" : " …"}</span>
                {idea.send ? <ArrowRight size={12} aria-hidden="true" /> : null}
              </button>
            ))}
          </div>
        </div>
      )}
      {found.length > 0 && (
        <div className="nova-found" aria-label="Found in Izuki">
          <span className="nova-found-label">In Izuki</span>
          <div className="nova-found-row">
            {found.map((f) => (
              <button key={f.label} type="button" title={f.hint} onClick={() => { stopMic(); setMicNote(null); setText(""); openFeature(f, setTab); }} className="nova-found-chip izk-no-drag">
                {f.label}
                <ArrowUpRight size={11} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function TalkToIzuki() {
  const settings = useIzuki((s) => s.settings);
  const patch = useIzuki((s) => s.patchSettings);
  const voice = useIzuki((s) => s.voice);
  // Optimistic default so the nudge doesn't flash in before voices load.
  const [naturalVoice, setNaturalVoice] = useState(true);

  useEffect(() => {
    const check = () => setNaturalVoice(hasNaturalVoice());
    check();
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    synth?.addEventListener("voiceschanged", check);
    return () => synth?.removeEventListener("voiceschanged", check);
  }, []);


  return (
    <Section id="talk-card" title="Talk to Izuki" className="relative overflow-hidden p-[16px]">
      <div
        className="pointer-events-none absolute -left-10 -top-16 h-40 w-40 rounded-full blur-[46px]"
        style={{ background: "radial-gradient(circle,rgba(255,230,109,0.35),transparent 70%)" }}
      />

      <div className="relative flex items-center gap-3">
        <div
          className={cx(
            "relative flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[15px] border transition-colors duration-300",
            voice.active
              ? "border-izk-hand/40 bg-izk-hand/14 text-izk-hand"
              : "border-white/10 bg-white/6 text-izk-muted"
          )}
        >
          {voice.active ? (
            <Mic size={19} strokeWidth={2} className={voice.heard ? "izk-breathe" : undefined} />
          ) : (
            <MicOff size={19} strokeWidth={2} />
          )}
          {voice.active && (
            <span className="absolute -right-1 -top-1 h-[10px] w-[10px] rounded-full bg-izk-hand shadow-[0_0_10px_rgba(255,230,109,0.8)] izk-breathe" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-[14px] font-bold tracking-[-0.015em] text-izk-ink">
            Voice, character and hands-free controls
          </h2>
          <p className="mt-0.5 text-[11px] leading-snug text-izk-muted">
            {settings.voice_wake_enabled
              ? voice.error === "no-wake-word"
                ? "Hands-free needs a wake word — add one below. Until then, hold the talk key."
                : voice.active
                  ? "Listening for your wake word — just say it, no key needed."
                  : "Starting the microphone…"
              : "Hands-free is off. Hold the talk key, type in the chat, or turn it on below."}
          </p>
        </div>
      </div>

      <div className="relative mt-3.5">
        <Row
          label="How do you start talking?"
          hint={
            settings.voice_wake_enabled
              ? 'Say your wake word (like "Hey Nova") from anywhere — the orb pops up and you keep talking, back and forth. Holding the talk key works too.'
              : `Hold ${prettyKeys(settings.hotkey_voice)} and talk — a little waveform under your mouse moves with your voice. Let go: it sends, and the orb answers. The mic is only on while you hold it — "Hey Nova" doesn't work in this mode.`
          }
          icon={<Sparkles size={14} strokeWidth={2.3} />}
        >
          <Segmented
            value={settings.voice_wake_enabled ? "wake" : "key"}
            onChange={(v) => patch({ voice_wake_enabled: v === "wake" })}
            size="sm"
            options={[
              { value: "wake", label: "Say “Hey Nova”" },
              { value: "key", label: "Hold a key" },
            ]}
          />
        </Row>

        {settings.voice_wake_enabled && <WakeWords />}
        {/* Shown whatever mode you're in: hiding it behind hands-free meant
            nobody knew Izuki could learn their voice at all. */}
        <WakeSpeakers handsFree={settings.voice_wake_enabled} />
        {settings.voice_wake_enabled && (
          <Row
            label="Wake-up strictness"
            hint="Waking up on words that only sound like your wake word? Pick Strict. Not hearing you? Pick Relaxed."
          >
            <Segmented
              value={settings.wake_sensitivity ?? "normal"}
              onChange={(v) => patch({ wake_sensitivity: v })}
              size="sm"
              options={[
                { value: "relaxed", label: "Relaxed" },
                { value: "normal", label: "Normal" },
                { value: "strict", label: "Strict" },
              ]}
            />
          </Row>
        )}
        <MicPicker />

        <Group>The Island</Group>
        <Row
          label="Island at the top of the screen"
          hint="A little pill that shows what I'm doing, what's playing and your next reminder. Push your mouse to the top of the screen to open it."
          icon={<PanelTop size={14} strokeWidth={2.3} />}
        >
          <Toggle checked={settings.island_enabled} onChange={(v) => patch({ island_enabled: v })} />
        </Row>
        {settings.island_enabled && (
          <Row
            label="Suggest help by itself"
            hint='When an error pops up, or you are on a question or a video, the Island briefly offers help ("Explain this video?"). Never more than once per page.'
          >
            <Toggle checked={settings.island_suggestions} onChange={(v) => patch({ island_suggestions: v })} />
          </Row>
        )}
        {settings.island_enabled && (
          <Row
            label="Character reacts on the Island"
            hint="When your companion is a character (Settings → Character), it pops up beside the Island for a few seconds: it points at what needs you and cheers when a task or your missions finish."
          >
            <Toggle checked={settings.island_reactions ?? false} onChange={(v) => patch({ island_reactions: v })} />
          </Row>
        )}
        {settings.island_enabled && <QuietHoursRow value={settings.quiet_hours ?? ""} onChange={(v) => patch({ quiet_hours: v })} />}
        {settings.island_enabled && (
          <Row label="Island Shape Studio" hint="Pick the Island's shape live — no restart. The screen notch hangs from the top middle like a laptop's notch, its top corners curving out into the screen edge, and stays hidden until your mouse reaches the top middle; Float is a detached glass pill. Classic, Nova and the other looks are unchanged.">
            <div className="flex flex-wrap justify-end gap-1">
              {([["nova", "✨ Nova"], ["default", "Classic"], ["notch", "Screen notch"], ["float", "Float"], ["windows", "Windows bar"], ["dot", "Tiny dot"], ["strip", "Wide strip"], ["glass", "Glass"], ["bubble", "Bubble"], ["squircle", "Squircle"], ["outline", "Neon outline"], ["aero", "Aero (classic)"]] as const).map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={(settings.island_style ?? "default") === k}
                  onClick={() => patch({ island_style: k })}
                  className={`izk-pill izk-no-drag px-2 py-0.5 text-[10.5px] ${(settings.island_style ?? "default") === k ? "border-izk-teal/70 bg-izk-teal/15" : ""}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </Row>
        )}
        {settings.island_enabled && (
          <Row label="Glass opacity" hint="How solid the Island's glass is. Lower lets more of your desktop through; the text stays readable.">
            <Slider label="Glass opacity" value={settings.island_opacity ?? 94} min={50} max={100} onChange={(v) => patch({ island_opacity: v })} suffix="%" />
          </Row>
        )}
        {settings.island_enabled && (
          <Row label="Glass blur" hint="0 is the low-power default. A little blur softens the desktop behind the Island; it costs more on integrated graphics.">
            <Slider label="Glass blur" value={settings.island_blur ?? 0} min={0} max={24} onChange={(v) => patch({ island_blur: v })} suffix=" px" />
          </Row>
        )}
        {settings.island_enabled && ["notch", "float"].includes(settings.island_style ?? "default") && (
          <Row label="Light glass" hint="A brighter, frostier slate glass on the Screen notch and Float. Off is smoked black.">
            <Toggle label="Light glass" checked={!!settings.island_light_glass} onChange={(v) => patch({ island_light_glass: v })} />
          </Row>
        )}
        {settings.island_enabled && (
          <Row label="Accent" hint="The rim and glow colour on the Notch and Float shapes. Classic keeps its original white rim.">
            <div className="flex flex-wrap justify-end gap-1.5">
              {(["#22d3ee", "#a78bfa", "#f472b6", "#fbbf24", "#94a3b8"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Accent ${c}`}
                  aria-pressed={(settings.island_accent ?? "#22d3ee") === c}
                  onClick={() => patch({ island_accent: c })}
                  className={`h-6 w-6 rounded-full border-2 ${(settings.island_accent ?? "#22d3ee") === c ? "border-white" : "border-transparent"}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </Row>
        )}
        {settings.island_enabled && (
          <Row label="Expand while a task runs" hint="Off: the compact notch shows live progress while you keep working. On: it opens into the live task panel when a task starts, with Stop and Take Over ready.">
            <Toggle label="Expand while a task runs" checked={!!settings.island_auto_expand} onChange={(v) => patch({ island_auto_expand: v })} />
          </Row>
        )}
        {settings.island_enabled && (
          <Row label="Shadow" hint="A soft drop shadow lifts the Island off the desktop. Off is flatter and cheaper to draw.">
            <Toggle label="Shadow" checked={settings.island_shadow ?? true} onChange={(v) => patch({ island_shadow: v })} />
          </Row>
        )}
        {settings.island_enabled && (
          <Row label="Calm motion" hint="Turn off the springy expansion and decorative drift for a still, low-power Island. Reduced-motion settings always win.">
            <Toggle label="Calm motion" checked={!(settings.island_motion ?? true)} onChange={(v) => patch({ island_motion: !v })} />
          </Row>
        )}
        {settings.island_enabled && (
          <Row label="Always show the Island" hint="Off (the default): nothing at all until your mouse touches the top of the screen, then it slides down; it also appears while something's happening (music, listening, answering, timers). On: a small sliver always sits at the top. The Screen notch always hides until the top middle.">
            <Toggle checked={settings.island_always ?? false} onChange={(v) => patch({ island_always: v })} />
          </Row>
        )}
        {settings.island_enabled && (
          <Row label="Move it anywhere" hint="Drag the Island anywhere on your screen by its handle. Off: it stays along the top.">
            <Toggle checked={!!settings.island_free} onChange={(v) => patch({ island_free: v })} />
          </Row>
        )}
        {settings.island_enabled && (
          <Row label="Island size and place" hint="Bigger or smaller, and where along the top of the screen it sits (you can also drag it).">
            <div className="flex flex-wrap justify-end gap-1">
              {(["small", "normal", "large"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={(settings.island_size ?? "normal") === k}
                  onClick={() => patch({ island_size: k })}
                  className={`izk-pill izk-no-drag px-2 py-0.5 text-[10.5px] ${(settings.island_size ?? "normal") === k ? "border-izk-teal/70 bg-izk-teal/15" : ""}`}
                >
                  {k === "small" ? "Small" : k === "normal" ? "Normal" : "Large"}
                </button>
              ))}
              <span className="mx-1 self-center text-izk-muted">·</span>
              {([["left", "⇤ Left"], ["center", "Top centre"], ["right", "Right ⇥"]] as const).map(([k, l]) => (
                <button key={k} type="button" onClick={() => void emit(EV.islandPlace, { where: k })} className="izk-pill izk-no-drag px-2 py-0.5 text-[10.5px]">
                  {l}
                </button>
              ))}
            </div>
          </Row>
        )}
        {settings.island_enabled && (
          <Row label="Island waveform" hint="How the Island moves with your music. Auto gives each song its own look.">
            <div className="flex flex-wrap justify-end gap-1">
              {(["auto", "pillars", "silk", "bars", "mirror", "neon", "dots"] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  aria-pressed={(settings.island_wave ?? "auto") === w}
                  onClick={() => patch({ island_wave: w })}
                  className={`izk-pill izk-no-drag px-2 py-0.5 text-[10.5px] capitalize ${(settings.island_wave ?? "auto") === w ? "border-izk-teal/70 bg-izk-teal/15" : ""}`}
                >
                  {w === "pillars" ? "Vertical" : w}
                </button>
              ))}
            </div>
          </Row>
        )}

        <Group>On its own</Group>
        <Row
          label="Speak up by itself (buddy mode)"
          hint="Like a friend at your desk: I'll tell you about an important email (a job, money, a deadline), a meeting coming up, the battery getting low, the internet dropping — and say “welcome back” with what you missed. Never over a film or game unless it's urgent, and quiet at night. While you're away, important things go to your phone too."
        >
          <Toggle checked={settings.buddy_speaks} onChange={(v) => patch({ buddy_speaks: v })} />
        </Row>
        {settings.buddy_speaks && (
          <>
            <Row
              label="Handle small things on my own"
              hint="Undoable things only, and I'll always say what I did — like switching on battery saver when the battery's nearly empty (it switches back when you plug in)."
            >
              <Toggle checked={settings.buddy_acts} onChange={(v) => patch({ buddy_acts: v })} />
            </Row>
            <Row label="Remind me to take breaks" hint="A friendly nudge after about two and a half hours without a break.">
              <Toggle checked={settings.buddy_breaks} onChange={(v) => patch({ buddy_breaks: v })} />
            </Row>
          </>
        )}
        <Row
          label="Dance with my music"
          hint="When music plays on this PC, the orb comes up and flows with it. Close it any time with ×. (Only the volume is read — nothing is recorded.)"
        >
          <Toggle checked={settings.music_visuals} onChange={(v) => patch({ music_visuals: v })} />
        </Row>
        <Group>Memory</Group>
        <Row
          label="Screen time"
          hint="Ask “how long was I on YouTube today?” — Izuki counts minutes per app and big site (only names and minutes, never what was on screen), on this PC, for two weeks. It's on the status screen too."
        >
          <Toggle checked={settings.screen_time_enabled} onChange={(v) => patch({ screen_time_enabled: v })} />
        </Row>
        <Row label="Your town or city" hint="For the weather and anything local. Until it knows, Izuki asks rather than guessing.">
          <input
            value={settings.home_city}
            onChange={(e) => patch({ home_city: e.target.value })}
            placeholder="e.g. Lagos"
            className="izk-field izk-no-drag w-[140px] py-1 text-[12px]"
          />
        </Row>
        <Row label="Learn my city from chat" hint="When you say where you are, check that place with Open-Meteo and remember it here. Only the place name is sent. Off until you turn it on.">
          <Toggle checked={settings.learn_city} onChange={(v) => patch({ learn_city: v })} />
        </Row>
        <Row
          label="Recall (what was on my screen)"
          hint="Ask “what was that site I was on this morning?” or “what was I doing at 3?”. Izuki notes only the titles of the windows you had open — never what's in them, never private or sign-in windows — keeps a week, on this PC only. Off until you turn it on."
        >
          <Toggle checked={settings.recall_enabled} onChange={(v) => patch({ recall_enabled: v })} />
        </Row>
        {settings.recall_enabled && (
          <div className="-mt-1 flex justify-end">
            <button type="button" className="izk-pill izk-no-drag px-2.5 py-1 text-[11px]" onClick={() => void api.recallForget()}>
              Forget everything Recall noted
            </button>
          </div>
        )}
        <Group>Desktop chat and action hand</Group>
        <Row
          label="Floating chat bubble"
          hint="Keep the chat button available on the desktop. It does not add a hand to your pointer."
          icon={<MessageCircle size={14} strokeWidth={2.3} />}
        >
          <Toggle
            checked={settings.follow_mode_enabled}
            onChange={(v) => patch({ follow_mode_enabled: v })}
          />
        </Row>

        <Row label="Show hand during screen actions" hint="An optional pointer while Izuki points or acts on screen. Hidden when idle, stopped or you switch windows. Air gestures and automation work with this off.">
          <Toggle checked={settings.action_hand_enabled} onChange={(v) => patch({ action_hand_enabled: v })} />
        </Row>

        <AnimatePresence initial={false}>
          {(settings.action_hand_enabled || settings.follow_mode_enabled) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              {settings.action_hand_enabled && <Row label="Hand size" hint="The optional pointer during a screen action.">
                <Slider
                  value={settings.follow_hand_size}
                  min={10}
                  max={48}
                  suffix="px"
                  onChange={(v) => patch({ follow_hand_size: v })}
                />
              </Row>}
              {settings.follow_mode_enabled && <Row
                label="Lost the chat bubble?"
                hint='Puts it back in the corner — or just say "bring back the chat".'
              >
                <button
                  type="button"
                  onClick={() => void emit(EV.resetFloating)}
                  className="izk-pill izk-no-drag h-[30px] px-3 text-[11.5px]"
                >
                  <RotateCcw size={12} strokeWidth={2.4} />
                  Reset
                </button>
              </Row>}
            </motion.div>
          )}
        </AnimatePresence>

        <Group>Answers and voice</Group>
        <Row
          label="Chat instead of speaking"
          hint="Keep a text box here — type a command, press Enter, watch it run."
          icon={<Keyboard size={14} strokeWidth={2.3} />}
        >
          <Toggle checked={settings.chat_mode} onChange={(v) => patch({ chat_mode: v })} />
        </Row>

        <div className="izk-divider" />

        <Row
          label="While it works"
          icon={<MousePointer2 size={14} strokeWidth={2.3} />}
          hint={
            settings.execution_mode === "focus"
              ? "Focus — watch each step on your live screen. Your mouse stays yours while it thinks."
              : "Background — no freeze, Izuki only takes the cursor for the instant it needs it."
          }
        >
          <Segmented<"background" | "focus">
            size="sm"
            value={settings.execution_mode}
            onChange={(v) => patch({ execution_mode: v })}
            options={[
              { value: "focus", label: "Focus" },
              { value: "background", label: "Background" },
            ]}
          />
        </Row>

        <div className="izk-divider" />

        <Row
          label="Show live captions"
          hint="A caption of what Izuki says, right next to the hand while it works."
          icon={<Captions size={14} strokeWidth={2.3} />}
        >
          <Toggle checked={settings.show_captions} onChange={(v) => patch({ show_captions: v })} />
        </Row>
        {settings.show_captions && (
          <Row
            label="Keep my last answer on screen"
            hint="Izuki's answer stays up after the orb goes, so you can read it again (or copy it). Close it with ×."
          >
            <Toggle checked={settings.keep_reply} onChange={(v) => patch({ keep_reply: v })} />
          </Row>
        )}

        <div className="izk-divider" />

        <Row
          label="Show my words as I talk"
          hint="Your words appear live while you speak — so you can see Izuki is really hearing you."
          icon={<AudioLines size={14} strokeWidth={2.3} />}
        >
          <Toggle
            checked={settings.show_transcript}
            onChange={(v) => patch({ show_transcript: v })}
          />
        </Row>

        <div className="izk-divider" />

        <Row
          label="Interrupt by talking"
          hint="Just start talking while Izuki answers and it stops to listen, like ChatGPT. On Bluetooth headphones its voice sounds like a phone call while this is on."
          icon={<Hand size={14} strokeWidth={2.3} />}
        >
          <Toggle checked={settings.barge_in} onChange={(v) => patch({ barge_in: v })} />
        </Row>

        <div className="izk-divider" />

        <Row
          label="Send what I say straight away"
          hint="On: a spoken request goes the moment it is heard — hands-free, nothing to press. Off: your words land in the chat box first, so a name it misheard is a quick fix before anything is sent."
          icon={<Send size={14} strokeWidth={2.3} />}
        >
          <Toggle
            checked={settings.dictation_autosend}
            onChange={(v) => patch({ dictation_autosend: v })}
          />
        </Row>

        <Row
          label="Lower media while we talk"
          hint="Music and videos get quieter while you or Izuki speaks, then return to their previous volume."
          icon={<Volume1 size={14} strokeWidth={2.3} />}
        >
          <Toggle
            checked={settings.duck_while_listening}
            onChange={(v) => patch({ duck_while_listening: v })}
          />
        </Row>

        <div className="izk-divider" />

        <Row
          label="Sharper hearing"
          hint="Also checks your words with a big cloud model using your Gemini (or Groq) key — gets song and artist names right and ignores background music. Falls back to this PC instantly if it's slow or offline."
          icon={<Ear size={14} strokeWidth={2.3} />}
        >
          <Toggle checked={settings.cloud_ears} onChange={(v) => patch({ cloud_ears: v })} />
        </Row>

        <div className="izk-divider" />

        <Row
          label="Language I speak"
          hint="Auto detects it. Pick Nigerian English, Pidgin or a language when Izuki keeps mishearing your accent or words."
          icon={<AudioLines size={14} strokeWidth={2.3} />}
        >
          <select
            value={settings.speech_language}
            onChange={(e) => patch({ speech_language: e.target.value })}
            className="izk-field izk-no-drag h-[32px] max-w-[142px] py-0 text-[11.5px]"
            aria-label="Language Izuki should hear"
          >
            <option value="auto">Auto</option>
            <option value="nigerian">Nigerian English</option>
            <option value="pidgin">Nigerian Pidgin</option>
            <option value="english">English</option>
            <option value="yoruba">Yoruba</option>
            <option value="igbo">Igbo</option>
            <option value="hausa">Hausa</option>
            <option value="french">French</option>
            <option value="spanish">Spanish</option>
            <option value="arabic">Arabic</option>
            <option value="hindi">Hindi</option>
            <option value="swahili">Swahili</option>
            <option value="german">German</option>
            <option value="japanese">Japanese</option>
          </select>
        </Row>

        <div className="izk-divider" />

        <FollowUpPicker />

        <div className="izk-divider" />

        <Row
          label="Speak responses"
          hint="Off for captions with no voice at all."
          icon={<Volume2 size={14} strokeWidth={2.3} />}
        >
          <Toggle
            checked={settings.speak_responses}
            onChange={(v) => patch({ speak_responses: v })}
          />
        </Row>

        <div id="draw-voice">{settings.speak_responses && <VoicePicker />}</div>


        <AnimatePresence>
          {(voice.lastHeard || voice.error) && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className={cx(
                "mt-2.5 truncate rounded-[12px] border px-3 py-2 text-[11.5px]",
                voice.error
                  ? "border-izk-danger/25 bg-izk-danger/8 text-izk-danger"
                  : "border-izk-teal/25 bg-izk-teal/8 text-izk-teal"
              )}
            >
              {voice.error ?? `Heard: “${voice.lastHeard}”`}
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-2.5 text-[10px] leading-relaxed text-izk-muted/70">
          Say <b className="text-izk-muted">hide</b>, <b className="text-izk-muted">show
          yourself</b>, <b className="text-izk-muted">stop</b> or <b className="text-izk-muted">
          chat</b> any time — those run instantly, no thinking required. Say <b className="text-izk-muted">
          remember that…</b> and Izuki keeps it for next time.
        </p>

        {settings.voice_engine === "system" && settings.voice_wake_enabled && !naturalVoice && (
          <button
            type="button"
            onClick={openVoiceSettings}
            className="izk-no-drag mt-2.5 flex w-full items-center gap-2.5 rounded-[14px] border border-izk-teal/20 bg-izk-teal/8 p-2.5 text-left transition-colors duration-200 hover:bg-izk-teal/12"
          >
            <AudioLines size={15} strokeWidth={2.2} className="shrink-0 text-izk-teal" />
            <span className="min-w-0 flex-1 text-[10.5px] leading-relaxed text-izk-muted">
              <span className="font-semibold text-izk-teal">Sounds a bit robotic?</span> Windows
              has free natural voices — two clicks in Settings, no download by Izuki.
            </span>
          </button>
        )}
      </div>
    </Section>
  );
}

/** 5 seconds … 30 minutes. */
const MIN_SECS = 5;
const MAX_SECS = 30 * 60;
const PRESETS: Array<[string, number]> = [
  ["10 s", 10],
  ["30 s", 30],
  ["1 min", 60],
  ["5 min", 300],
  ["30 min", MAX_SECS],
];

/**
 * How long a "Hey Nova" conversation keeps listening for you before it
 * closes by itself — so you don't have to call it again every time you
 * pause to think. "That's all" / "bye" still closes it straight away.
 */
/** A heading over a run of related rows, so a long card reads in parts. */
function Group({ children }: { children: string }) {
  return <h3 className="mt-3 border-t border-white/[0.06] pt-4 pb-0.5 text-[12px] font-semibold tracking-[-0.01em] text-izk-ink/85">{children}</h3>;
}

function FollowUpPicker() {
  const secs = useIzuki((s) => s.settings.follow_up_secs) || MAX_SECS;
  const patch = useIzuki((s) => s.patchSettings);
  const inMinutes = secs >= 60 && secs % 60 === 0;
  const [unit, setUnit] = useState<"s" | "min">(inMinutes ? "min" : "s");
  const shown = unit === "min" ? secs / 60 : secs;
  /** What's being typed — only while the box is being edited. */
  const [draft, setDraft] = useState<string | null>(null);
  const set = (value: number, u = unit) => {
    if (!Number.isFinite(value) || value <= 0) return;
    const next = Math.round(u === "min" ? value * 60 : value);
    patch({ follow_up_secs: Math.min(MAX_SECS, Math.max(MIN_SECS, next)) });
  };
  const label = secs >= 60 ? `${Math.round((secs / 60) * 10) / 10} min` : `${secs} s`;

  return (
    <div className="py-1">
      <Row
        label="Keep listening after I stop talking"
        hint={`The conversation stays open ${label} after Izuki answers, waiting for you — say “that's all” to close it sooner. Up to 30 minutes.`}
        icon={<Timer size={14} strokeWidth={2.3} />}
      >
        <div className="flex items-center gap-1">
          <input
            type="number"
            min={1}
            value={draft ?? (Number.isInteger(shown) ? shown : Number(shown.toFixed(1)))}
            onChange={(e) => {
              setDraft(e.target.value);
              set(Number(e.target.value));
            }}
            onBlur={() => setDraft(null)}
            className="izk-no-drag h-[30px] w-[58px] rounded-[10px] border border-white/10 bg-white/6 px-2 text-right text-[12px] text-izk-ink outline-none"
          />
          <select
            value={unit}
            onChange={(e) => {
              const u = e.target.value as "s" | "min";
              setUnit(u);
              set(shown, u);
            }}
            className="izk-no-drag h-[30px] rounded-[10px] border border-white/10 bg-white/6 px-1.5 text-[12px] text-izk-ink outline-none"
          >
            <option value="s" className="bg-[#1b2230]">sec</option>
            <option value="min" className="bg-[#1b2230]">min</option>
          </select>
        </div>
      </Row>
      <div className="mt-1 flex flex-wrap gap-1.5 pl-[30px]">
        {PRESETS.map(([name, value]) => (
          <button
            key={name}
            type="button"
            onClick={() => {
              setUnit(value >= 60 ? "min" : "s");
              patch({ follow_up_secs: value });
            }}
            className={
              "izk-pill izk-no-drag h-[24px] px-2.5 text-[11px]" + (secs === value ? " text-izk-teal" : "")
            }
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

/** "Ctrl+Super+Space" → "Ctrl + Windows + Space", in words people know. */
function prettyKeys(combo: string): string {
  return (combo || "Ctrl+Super+Space")
    .split("+")
    .map((k) => (/^(super|meta|win|cmd)$/i.test(k.trim()) ? "Windows" : k.trim()))
    .join(" + ");
}
