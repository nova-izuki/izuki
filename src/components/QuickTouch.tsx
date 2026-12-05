import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Mic, MicOff, X } from "lucide-react";
import { api, emit, EV, on } from "../lib/ipc";
import { useDictation } from "../hooks/useDictation";
import { useIzuki } from "../lib/store";
import { sendChatCommand } from "./VoiceEngine";
import { FRAME_MS, LevelHistory, smoothLevel } from "../lib/audioVisual";
import { PILLAR_COLORS, drawPillars } from "../../docs/app/pillars.js";
import type { DesktopBounds } from "../lib/types";

type Phase = "listening" | "transcribing" | "thinking" | "sent" | "idle";
type TouchPoint = { x: number; y: number };

const W = 112;
const H = 32;
const BARS = 9;

/**
 * Quick Touch: the whole assistant in a strip smaller than a browser tab.
 *
 * It opens beside the pointer, records through the existing dictation
 * pipeline, and sends through the same chat/screen agent as every other
 * surface. There is deliberately no second model or second executor here.
 * Click-to-record is the default; hold and continuous are settings, not
 * different code paths.
 */
export function QuickTouch({ desktop }: { desktop: DesktopBounds }) {
  const calm = useReducedMotion();
  const settings = useIzuki((s) => s.settings);
  const recording = settings.quick_touch_recording ?? "click";
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [point, setPoint] = useState<TouchPoint>({ x: 0, y: 0 });
  const [context, setContext] = useState<{ app: string; title: string; control: string; selection: string } | null>(null);
  const [draft, setDraft] = useState("");
  const [partial, setPartial] = useState("");
  const [error, setError] = useState("");
  const level = useRef(0);
  const openRef = useRef(false);
  const phaseRef = useRef<Phase>("idle");
  const expandedRef = useRef(false);
  const startedAt = useRef(0);
  const closeTimer = useRef<number | undefined>(undefined);
  const cancelled = useRef(false);
  /** One id per open capsule: a late reply from the last one must never
   *  close or draft into the next one. */
  const session = useRef(0);
  const sending = useRef(false);
  const beginRef = useRef<(p: TouchPoint) => void>(() => {});
  const finishRef = useRef<() => void>(() => {});
  const closeRef = useRef<() => void>(() => {});

  openRef.current = open;
  phaseRef.current = phase;
  expandedRef.current = expanded;

  const close = () => {
    session.current += 1;
    sending.current = false;
    window.clearTimeout(closeTimer.current);
    cancelled.current = true;
    dictation.cancel();
    setOpen(false);
    setExpanded(false);
    setPhase("idle");
    setDraft("");
    setPartial("");
    setError("");
    void emit(EV.quickTouchActive, false);
    void api.setOverlayInteractive(false).catch(() => undefined);
  };

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || sending.current || phaseRef.current === "thinking") return;
    const id = session.current;
    sending.current = true;
    setError("");
    setPhase("thinking");
    let ok = false;
    try {
      ok = await sendChatCommand(t);
    } catch {
      ok = false;
    }
    if (session.current !== id) return;
    sending.current = false;
    if (!ok) {
      setPhase("idle");
      setError("No answer came back — try again.");
      return;
    }
    // The instruction is sent; do not leave it in the box where a second
    // click could send it again.
    setDraft("");
    setPartial("");
    setPhase("sent");
    if (recording === "continuous") {
      // Continuous keeps the capsule in place. It does not reopen the mic
      // while Izuki may still be speaking; the person taps once for the
      // next turn, so the microphone is never live without intent.
      closeTimer.current = window.setTimeout(() => setPhase("idle"), 1400);
      return;
    }
    closeTimer.current = window.setTimeout(() => {
      if (openRef.current) close();
    }, 1400);
  };

  const onFinal = (text: string) => {
    if (cancelled.current) return;
    const t = text.trim();
    if (!t) {
      setPhase("idle");
      setError("I didn't catch that. Try again or type it.");
      return;
    }
    setPartial(t);
    setDraft(t);
    if (expandedRef.current) {
      setPhase("idle");
      return;
    }
    void send(t);
  };

  const dictation = useDictation(onFinal, {
    onLevel: (value) => {
      level.current = Math.max(0, Math.min(1, Number(value) || 0));
    },
    onPartialText: (text) => {
      setPartial(text);
      if (expandedRef.current) setDraft(text);
    },
    onNothing: (why) => {
      if (why === "cancelled") return;
      setPhase("idle");
      setError(why === "silence" ? "No speech heard. Try again or type it." : "I couldn't make that out. Try again or type it.");
    },
  });

  useEffect(() => {
    if (open && dictation.error) {
      setError(dictation.error);
      setPhase("idle");
    }
  }, [dictation.error, open]);

  const begin = (p: TouchPoint) => {
    session.current += 1;
    sending.current = false;
    window.clearTimeout(closeTimer.current);
    cancelled.current = false;
    startedAt.current = Date.now();
    setPoint(p);
    setOpen(true);
    void emit(EV.quickTouchActive, true);
    setPhase("listening");
    setError("");
    setDraft("");
    setPartial("");
    setContext(null);
    void api
      .quickTouchContext()
      .then((c) => {
        setContext(c);
        setPoint({ x: c.x, y: c.y });
      })
      .catch(() => undefined);
    if (!dictation.available) {
      setPhase("idle");
      setExpanded(true);
      setError("The microphone is unavailable. Type the instruction instead.");
      return;
    }
    dictation.start(recording === "hold" ? { hold: true } : { noSpeechMs: 20_000 });
  };

  const sendNow = () => {
    // Sending stops the microphone first: a late final must not send the
    // same instruction a second time.
    dictation.cancel();
    if (draft.trim() || partial.trim()) void send(draft || partial);
  };

  const finish = () => {
    if (phaseRef.current === "thinking" || phaseRef.current === "sent") return;
    if (dictation.listening || dictation.transcribing) {
      setPhase("transcribing");
      dictation.stop();
      return;
    }
    if (draft.trim() || partial.trim()) {
      void send(draft || partial);
    } else {
      close();
    }
  };

  // The event listener is installed once per recording mode, so it must not
  // close over a render from before the microphone started. These refs always
  // point at the latest session functions; this is what makes release in hold
  // mode actually stop/transcribe instead of closing an empty capsule.
  beginRef.current = begin;
  finishRef.current = finish;
  closeRef.current = close;

  // Rust wakes the overlay and sends press/release. Click mode uses only the
  // press as a toggle; hold mode uses both edges. A second press while the
  // capsule is already listening finishes it, so a shortcut can stop a
  // recording too.
  useEffect(() => {
    const sub = on<{ phase: string; source: string; x: number; y: number }>(EV.quickTouch, (p) => {
      if (!p || typeof p.phase !== "string") return;
      if (p.phase === "cancel") {
        if (openRef.current) closeRef.current();
        return;
      }
      if (p.phase === "release") {
        if (openRef.current && recording === "hold") finishRef.current();
        return;
      }
      if (p.phase !== "press") return;
      const now = Date.now();
      if (openRef.current) {
        if (recording === "hold") return;
        if (now - startedAt.current < 300) return;
        finishRef.current();
        return;
      }
      beginRef.current({ x: Number(p.x) || 0, y: Number(p.y) || 0 });
    });
    return () => void sub.then((stop) => stop());
  }, [recording, dictation.available]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // The compact capsule is clickable through the normal hit-test, so the
  // desktop stays usable all around it. Only an expanded text box takes the
  // whole overlay interactive — and only while the person is typing.
  useEffect(() => {
    if (!expanded) return;
    void api.setOverlayInteractive(true).catch(() => undefined);
    return () => void api.setOverlayInteractive(false).catch(() => undefined);
  }, [expanded]);

  // Rust sends screen coordinates; the overlay is one canvas across the
  // virtual desktop, so translate through the same scale overlay hit-testing
  // uses. Without this the capsule lands on the wrong monitor at a different
  // DPI.
  const scaleX = desktop.w > 0 ? window.innerWidth / desktop.w : 1;
  const scaleY = desktop.h > 0 ? window.innerHeight / desktop.h : 1;
  const px = desktop.w > 0 ? (point.x - desktop.x) * scaleX : point.x;
  const py = desktop.h > 0 ? (point.y - desktop.y) * scaleY : point.y;
  const cardW = expanded ? 306 : W;
  const cardH = expanded ? 210 : H;
  const left = Math.max(8, Math.min(window.innerWidth - cardW - 8, px + 14));
  const top =
    py + 18 + cardH > window.innerHeight - 8
      ? Math.max(8, Math.min(py - cardH - 14, window.innerHeight - cardH - 8))
      : py + 18;

  const status =
    phase === "listening"
      ? "Listening"
      : phase === "transcribing"
        ? "Working it out"
        : phase === "thinking"
          ? "Working"
          : phase === "sent"
            ? "Sent"
            : "Ready";

  const appLabel = (context?.app || "").replace(/\.exe$/i, "");
  const contextLine = [appLabel, context?.control].filter(Boolean).join(" · ");
  const selection = context?.selection?.trim() || "";

  return (
    <>
      {!open && settings.quick_touch_floating && settings.quick_touch_activation !== "hey" && (
        <button
          type="button"
          data-izk-hit
          onClick={() => void api.quickTouchShow().catch(() => undefined)}
          aria-label="Open Quick Touch"
          title="Quick Touch"
          className="fixed bottom-5 right-5 z-[2147482350] grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-[#090d14]/90 text-izk-teal shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-xl transition-transform hover:scale-105"
        >
          <Mic size={15} strokeWidth={2.2} />
        </button>
      )}
      <AnimatePresence>
      {open && (
        <motion.div
          key="quick-touch"
          className="fixed z-[2147482400]"
          style={{ left, top }}
          data-izk-hit
          initial={calm ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={calm ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 520, damping: 34 }}
        >
          <div
            className={`pointer-events-auto overflow-hidden border border-white/12 bg-[#090d14]/94 text-izk-ink shadow-[0_12px_34px_rgba(0,0,0,0.42)] backdrop-blur-xl ${
              expanded ? "rounded-[18px]" : "rounded-full"
            }`}
            style={{ width: expanded ? 306 : W, height: expanded ? undefined : H }}
          >
            {expanded ? (
              <div className="p-2.5">
                <div className="mb-1.5 flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 rounded-full ${phase === "listening" ? "bg-izk-teal izk-breathe" : phase === "thinking" ? "bg-amber-300" : "bg-white/35"}`} />
                  <span className="text-[10.5px] font-semibold tracking-[0.01em] text-izk-muted">{status}</span>
                  {contextLine && (
                    <span
                      className="ml-auto max-w-[158px] truncate text-[10px] text-white/35"
                      title={context?.title || contextLine}
                    >
                      {contextLine}
                    </span>
                  )}
                </div>
                <textarea
                  autoFocus
                  rows={2}
                  value={draft || partial}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    setPartial(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendNow();
                    }
                  }}
                  placeholder={phase === "listening" ? "Speak, or type here…" : "What should I do?"}
                  className="izk-no-drag w-full resize-none rounded-xl border border-white/10 bg-white/[0.035] px-2.5 py-2 text-[12px] leading-5 text-izk-ink outline-none placeholder:text-white/25 focus:border-izk-teal/45"
                />
                {selection && (
                  <div className="mt-1.5 line-clamp-2 rounded-lg bg-white/[0.035] px-2 py-1 text-[10px] leading-4 text-white/45">
                    “{selection.slice(0, 180)}{selection.length > 180 ? "…" : ""}”
                  </div>
                )}
                {error && <div className="mt-1.5 text-[10px] leading-4 text-rose-300/90">{error}</div>}
                <div className="mt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={close}
                    className="rounded-full px-2 py-1 text-[10.5px] text-white/45 transition-colors hover:text-white/80"
                  >
                    Cancel
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => (dictation.listening ? dictation.stop() : begin(point))}
                      className="grid h-7 w-7 place-items-center rounded-full border border-white/10 text-white/55 transition-colors hover:text-white"
                      aria-label={dictation.listening ? "Finish recording" : "Start recording"}
                    >
                      {dictation.listening ? <MicOff size={13} /> : <Mic size={13} />}
                    </button>
                    <button
                      type="button"
                      onClick={sendNow}
                      className="rounded-full bg-izk-teal px-3 py-1.5 text-[10.5px] font-semibold text-[#04110e] transition-transform hover:scale-[1.03]"
                    >
                      Send
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-full items-center gap-0.5 pl-1.5 pr-0.5">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    phase === "listening" ? "bg-izk-teal izk-breathe" : phase === "thinking" ? "bg-amber-300" : phase === "sent" ? "bg-emerald-300" : "bg-white/30"
                  }`}
                  aria-hidden
                />
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="flex h-full min-w-0 flex-1 items-center justify-center"
                  aria-label="Expand Quick Touch"
                  title={error || status}
                >
                  <MicBars level={level} phase={phase} calm={!!calm} />
                </button>
                <button
                  type="button"
                  onClick={close}
                  className="grid h-7 w-5 shrink-0 place-items-center text-white/35 transition-colors hover:text-white/80"
                  aria-label="Cancel"
                >
                  <X size={11} />
                </button>
                <button
                  type="button"
                  onClick={finish}
                  className="grid h-7 w-5 shrink-0 place-items-center text-izk-teal transition-colors hover:text-white"
                  aria-label="Finish"
                >
                  <Check size={12} />
                </button>
              </div>
            )}
          </div>
          {!expanded && error && (
            <div className="pointer-events-none mt-1 max-w-[220px] rounded-lg bg-[#090d14]/94 px-2 py-1 text-[10px] leading-4 text-rose-300/90 shadow-lg">
              {error}
            </div>
          )}
        </motion.div>
      )}
      </AnimatePresence>
    </>
  );
}

function MicBars({ level, phase, calm }: { level: React.RefObject<number>; phase: Phase; calm: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const history = useRef(new LevelHistory(24));
  const state = useRef<{ env?: Float32Array }>({});

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = 52;
    const height = 18;
    element.width = Math.round(width * dpr);
    element.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let shown = 0;
    let raf = 0;
    let last = 0;
    const draw = (now = 0) => {
      raf = 0;
      if (now - last < FRAME_MS) {
        raf = requestAnimationFrame(draw);
        return;
      }
      last = now;
      const alive = phase === "listening";
      shown = smoothLevel(shown, alive ? level.current ?? 0 : 0, FRAME_MS);
      history.current.push(shown);
      drawPillars(ctx, {
        width,
        height,
        count: BARS,
        barWidth: 2.6,
        sample: (lag: number) => history.current.sample(1 - lag),
        colors: PILLAR_COLORS,
        live: alive,
        thinking: phase === "thinking" || phase === "transcribing",
        muted: phase === "sent",
        gain: 1.5,
        time: now / 1000,
        state: state.current,
        reduced: calm,
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [phase, calm]);

  return <canvas ref={canvas} style={{ width: 52, height: 18 }} aria-hidden />;
}
