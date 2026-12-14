import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, GripVertical, Mic, MicOff, PenLine, Square, X } from "lucide-react";
import { api, emit, EV, on } from "../lib/ipc";
import { useDictation } from "../hooks/useDictation";
import { useIzuki } from "../lib/store";
import { sendChatCommand } from "./VoiceEngine";
import { FRAME_MS, LevelHistory, smoothLevel } from "../lib/audioVisual";
import { PILLAR_COLORS, drawPillars } from "../../docs/app/pillars.js";
import type { DesktopBounds, Settings, StatusEvent } from "../lib/types";
import { handOffMark } from "../lib/quickTouchBridge";
import { lockHit, unlockHit } from "../lib/hitTest";
import { workArea } from "../lib/floating";

type Phase =
  | "listening"
  | "transcribing"
  | "thinking"
  | "working"
  | "speaking"
  | "sent"
  | "muted"
  | "idle";
type TouchPoint = { x: number; y: number };
type TouchContext = {
  x: number;
  y: number;
  app: string;
  title: string;
  control: string;
  control_rect?: { x: number; y: number; w: number; h: number } | null;
  selection: string;
};


/** Izuki's own overlay is never useful context: the person was looking at
 *  the app behind it, and captioning Izuki itself would send its own UI. */
function ownWindow(app?: string | null): boolean {
  return /izuki|webview2?|msedgewebview/i.test(app || "");
}

function within<T>(p: Promise<T | null>, fallback: T | null, ms = 1200): Promise<T | null> {
  return Promise.race([
    p.catch(() => fallback),
    new Promise<T | null>((resolve) => window.setTimeout(() => resolve(fallback), ms)),
  ]);
}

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
export function QuickTouch({
  desktop,
  onOpenChange,
  pendingPress,
  onPendingPress,
  onMounted,
}: {
  desktop: DesktopBounds;
  /** The overlay must hit-test while the capsule is up, even when it was
   *  shown for Quick Touch alone (see Quick Touch's own overlay). */
  onOpenChange?: (open: boolean) => void;
  /** A press the overlay caught while this capsule was still mounting. */
  pendingPress?: { x: number; y: number; source: string; released: boolean } | null;
  onPendingPress?: () => void;
  /** True once this capsule's listener is actually receiving events. */
  onMounted?: (mounted: boolean) => void;
}) {
  const calm = useReducedMotion();
  // The overlay window deliberately keeps the shared store on placeholders:
  // its `settingsLoaded` flag is what routes a send through the config
  // window. Read the real settings directly instead of hydrating that store.
  const storeSettings = useIzuki((s) => s.settings);
  const [liveSettings, setLiveSettings] = useState<Settings | null>(null);
  const settings = liveSettings ?? storeSettings;
  const recording = settings.quick_touch_recording ?? "click";
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [point, setPoint] = useState<TouchPoint>({ x: 0, y: 0 });
  const [placed, setPlaced] = useState<TouchPoint | null>(null);
  const [cardSize, setCardSize] = useState({ w: W, h: H });
  // The overlay covers the whole desktop, taskbar included. Keep the
  // floating button inside the work area so it is not on the clock, and
  // give it a 44 px tap target: the old 36 px corner button was easy to
  // miss with a finger.
  const [desk, setDesk] = useState(() => workArea());
  useEffect(() => {
    const refit = () => setDesk(workArea());
    refit();
    window.addEventListener("resize", refit);
    return () => window.removeEventListener("resize", refit);
  }, []);
  const cardRef = useRef<HTMLDivElement>(null);
  const [context, setContext] = useState<TouchContext | null>(null);
  const [draft, setDraft] = useState("");
  const [partial, setPartial] = useState("");
  const [error, setError] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const level = useRef(0);
  const aliveTimer = useRef<number | undefined>(undefined);
  const openRef = useRef(false);
  const phaseRef = useRef<Phase>("idle");
  const expandedRef = useRef(false);
  const startedAt = useRef(0);
  const closeTimer = useRef<number | undefined>(undefined);
  const followTimer = useRef<number | undefined>(undefined);
  /** This session ends on its release (a held pointer or shortcut), not on a second press. */
  const heldSession = useRef(false);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  /** We hold the shared hit-test lock, and the safety timer for a lost release. */
  const dragLocked = useRef(false);
  const dragTimer = useRef<number | undefined>(undefined);
  const followingUp = useRef(false);
  const ending = useRef(false);
  /** The person started typing while a follow-up listen was open. */
  const typing = useRef(false);
  const cancelled = useRef(false);
  /** One id per open capsule: a late reply from the last one must never
   *  close or draft into the next one. */
  const session = useRef(0);
  const sending = useRef(false);
  const beginRef = useRef<(p: TouchPoint, hold?: boolean) => void>(() => {});
  const finishRef = useRef<() => void>(() => {});
  const closeRef = useRef<() => void>(() => {});
  const resumeRef = useRef<(force?: boolean) => void>(() => {});
  const speakingRef = useRef(false);
  const contextReady = useRef<Promise<TouchContext | null> | null>(null);

  useEffect(() => {
    const load = () => {
      void api
        .getSettings()
        .then((next) => setLiveSettings(next))
        .catch(() => undefined);
    };
    load();
    const off = on<void>(EV.settingsChanged, load);
    return () => void off.then((stop) => stop());
  }, []);

  openRef.current = open;
  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);
  // Unmounted while open (another shortcut switched the overlay): the parent
  // must not keep thinking a capsule is up.
  const openChangeRef = useRef(onOpenChange);
  openChangeRef.current = onOpenChange;
  useEffect(() => () => openChangeRef.current?.(false), []);
  phaseRef.current = phase;
  expandedRef.current = expanded;
  speakingRef.current = speaking;

  const close = () => {
    session.current += 1;
    sending.current = false;
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(followTimer.current);
    window.clearTimeout(dragTimer.current);
    drag.current = null;
    if (dragLocked.current) {
      dragLocked.current = false;
      unlockHit();
    }
    followingUp.current = false;
    ending.current = false;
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
    typing.current = false;
    setError("");
    setPhase("thinking");
    // Capture the context now, not only at open: the person may have moved
    // to another app while recording, and that app is the relevant one. If
    // the focused window is our own overlay (the expanded box), keep the
    // context captured at activation instead of captioning Izuki itself.
    // Typing in the capsule focuses it: the app read now is still the one
    // behind it, but its selection is the capsule's, so the one captured at
    // activation stands.
    const typedHere = document.hasFocus();
    const atOpen = await within(contextReady.current ?? Promise.resolve(context), context);
    if (session.current !== id) return;
    const fresh = typedHere ? null : await within(api.quickTouchContext(), atOpen);
    if (session.current !== id) return;
    const next = fresh && fresh.app && !ownWindow(fresh.app) ? fresh : atOpen || context;
    if (next) setContext(next);
    let ok = false;
    try {
      ok = await sendChatCommand(t, next ?? undefined);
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
    // Only the words that were sent: anything typed meanwhile is the next request.
    setDraft((d) => (d.trim() === t ? "" : d));
    setPartial((d) => (d.trim() === t ? "" : d));
    setPhase(speakingRef.current ? "speaking" : "sent");
    if (recording === "continuous" && !ending.current) {
      // Continuous: after the answer has actually finished speaking, listen
      // again. `resumeContinuous` waits for the shared speaking event, so the
      // microphone does not open while Izuki is still talking.
      followTimer.current = window.setTimeout(() => {
        if (session.current === id && openRef.current) resumeRef.current();
      }, 350);
      return;
    }
    closeTimer.current = window.setTimeout(() => {
      if (openRef.current) close();
    }, ending.current ? 900 : 1400);
  };

  const onFinal = (text: string) => {
    if (cancelled.current) return;
    if (typing.current) {
      typing.current = false;
      return;
    }
    const t = text.trim();
    const wasFollowingUp = followingUp.current;
    if (!t) {
      followingUp.current = false;
      setPhase("idle");
      setError("I didn't catch that. Try again or type it.");
      return;
    }
    followingUp.current = false;
    setPartial(t);
    setDraft(t);
    // A manual voice start in the expanded box waits for the person to edit
    // and press Send. An automatic continuous follow-up is already a
    // deliberate spoken turn, so it sends even if the box is open.
    if (expandedRef.current && !wasFollowingUp) {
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
      if (typing.current) return;
      setPartial(text);
      if (expandedRef.current) setDraft(text);
    },
    onNothing: (why) => {
      if (why === "cancelled") return;
      if (followingUp.current) {
        followingUp.current = false;
        setPhase("idle");
        if (why === "silence") {
          // A continuous conversation ends quietly when the person stops
          // talking; the capsule stays briefly so the last answer is visible.
          closeTimer.current = window.setTimeout(() => {
            if (openRef.current) closeRef.current();
          }, 9000);
          return;
        }
        setError("I couldn't make that out. Try again or type it.");
        return;
      }
      setPhase("idle");
      setError(why === "silence" ? "No speech heard. Try again or type it." : "I couldn't make that out. Try again or type it.");
      if (recording === "continuous") {
        closeTimer.current = window.setTimeout(() => {
          if (openRef.current) closeRef.current();
        }, 9000);
      }
    },
  });

  /** Open the next microphone turn only after the shared speaking signal has
   *  gone quiet, so continuous mode never records Izuki's own answer. */
  const resumeContinuous = (force = false) => {
    if (!openRef.current || cancelled.current || recording !== "continuous") return;
    if (!force && (ending.current || dictation.listening || dictation.transcribing)) return;
    if (!dictation.available) {
      setPhase("muted");
      setError("The microphone is unavailable. Type the instruction instead.");
      return;
    }
    const waitForQuiet = () => {
      if (!openRef.current || cancelled.current || recording !== "continuous" || ending.current) return;
      if (!force && (dictation.listening || dictation.transcribing)) return;
      // Never open the microphone while Izuki is still speaking: a 15 s cap
      // let a longer answer be captured as a new request. Trust the shared
      // speaking signal; Escape closes a capsule whose signal went missing.
      if (speakingRef.current) {
        followTimer.current = window.setTimeout(waitForQuiet, 280);
        return;
      }
      followingUp.current = true;
      setPhase("listening");
      setError("");
      dictation.start({
        noSpeechMs: Math.max(6000, Math.min(1_800_000, (settings.follow_up_secs || 20) * 1000)),
      });
    };
    waitForQuiet();
  };
  resumeRef.current = resumeContinuous;

  useEffect(() => {
    if (open && dictation.error) {
      setError(dictation.error);
      setPhase("idle");
    }
  }, [dictation.error, open]);

  const begin = (p: TouchPoint, hold = recording === "hold") => {
    session.current += 1;
    heldSession.current = hold;
    sending.current = false;
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(followTimer.current);
    followingUp.current = false;
    ending.current = false;
    typing.current = false;
    cancelled.current = false;
    startedAt.current = Date.now();
    setPoint(p);
    setPlaced(null);
    setSpeaking(false);
    setOpen(true);
    void emit(EV.quickTouchActive, true);
    // Keep saying so while the capsule stays open: the wake detector pauses
    // on this signal and only resumes when it stops hearing from us (a real
    // close, unmount or crash), not while an idle capsule is still on screen.
    window.clearInterval(aliveTimer.current);
    aliveTimer.current = window.setInterval(() => {
      if (openRef.current) void emit(EV.quickTouchActive, true);
    }, 60_000);
    setPhase("listening");
    setError("");
    setDraft("");
    setPartial("");
    setContext(null);
    const mine = session.current;
    contextReady.current = api
      .quickTouchContext()
      .then((c) => {
        if (session.current !== mine) return null;
        // Showing the capsule can make our own overlay the foreground window;
        // that says nothing about what the person was doing.
        if (ownWindow(c.app)) {
          setContext(null);
          setPoint({ x: c.x, y: c.y });
          return null;
        }
        setContext(c);
        setPoint({ x: c.x, y: c.y });
        return c;
      })
      .catch(() => null);
    if (!dictation.available) {
      setPhase("idle");
      setExpanded(true);
      setError("The microphone is unavailable. Type the instruction instead.");
      return;
    }
    dictation.start(hold ? { hold: true } : { noSpeechMs: 20_000 });
  };

  const sendNow = () => {
    // Sending stops the microphone first: a late final must not send the
    // same instruction a second time.
    dictation.cancel();
    if (draft.trim() || partial.trim()) {
      void send(draft || partial);
      return;
    }
    // An empty Send in a continuous conversation means "listen again", not
    // a dead capsule with a closed microphone.
    if (recording === "continuous") {
      followingUp.current = false;
      // cancel() updates React state asynchronously; force past the stale
      // "listening" flag from this render.
      resumeRef.current(true);
    } else {
      close();
    }
  };

  /** Hand the current instruction to the existing draw overlay: circles,
   *  boxes, arrows, freehand, highlighting and multiple regions all stay in
   *  that one engine, and its commit goes through the same request pipeline. */
  const openMarks = () => {
    const said = (draft || partial).trim();
    // The draw prompt gets only the person's words; what was observed travels
    // beside them and is attached by OverlayCanvas at commit. A timestamp
    // prevents an abandoned hand-off from pre-filling a much later draw.
    handOffMark(said, context);
    close();
    void api.openOverlay().catch(() => undefined);
  };

  const finish = () => {
    if (phaseRef.current === "thinking" || phaseRef.current === "sent" || phaseRef.current === "speaking") return;
    if (dictation.listening || dictation.transcribing) {
      // Finish means finish the conversation, not start another turn.
      ending.current = true;
      followingUp.current = false;
      setPhase("transcribing");
      dictation.stop();
      return;
    }
    if (draft.trim() || partial.trim()) {
      ending.current = true;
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
        // The session's own kind, not today's setting: a hold that began before
        // Settings changed still ends on its release.
        if (openRef.current && heldSession.current) finishRef.current();
        return;
      }
      if (p.phase !== "press") return;
      const now = Date.now();
      if (openRef.current) {
        // A held session ends on its release; one started by wake, Settings
        // or the floating button (press only) is finished by the next press.
        if (heldSession.current) return;
        if (now - startedAt.current < 300) return;
        finishRef.current();
        return;
      }
      // Only the pointer routes send a matching release. Wake, Settings, the
      // floating button and hand activation send press only: in hold mode
      // they must use a click-to-finish session, or the recording would never
      // end.
      const held = recording === "hold"
        && ["ctrl_right", "middle_hold", "right_hold", "side1", "side2", "shortcut"].includes(p.source);
      beginRef.current({ x: Number(p.x) || 0, y: Number(p.y) || 0 }, held);
    });
    void sub.then((stop) => {
      onMounted?.(true);
      void stop;
    });
    return () => {
      onMounted?.(false);
      void sub.then((stop) => stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recording, dictation.available]);

  // A press that arrived while this capsule was mounting still starts the
  // session. If its release came too, in hold mode the hold was over before
  // there was anything to record, so it is dropped rather than left open.
  const consumedPress = useRef<typeof pendingPress>(null);
  useEffect(() => {
    if (!pendingPress || consumedPress.current === pendingPress) return;
    consumedPress.current = pendingPress;
    onPendingPress?.();
    // The live listener already started this one while it was being handed
    // over; never restart the session on a stale handoff.
    if (openRef.current) return;
    const held = recording === "hold"
      && ["ctrl_right", "middle_hold", "right_hold", "side1", "side2", "shortcut"].includes(pendingPress.source);
    if (pendingPress.released && held) return;
    beginRef.current({ x: pendingPress.x, y: pendingPress.y }, held);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPress, recording]);

  // Another shortcut can switch the overlay away while a request is still
  // running. End this session on unmount so a late completion cannot open an
  // invisible microphone or draft into the next capsule.
  useEffect(() => {
    return () => {
      session.current += 1;
      cancelled.current = true;
      window.clearTimeout(closeTimer.current);
      window.clearTimeout(followTimer.current);
      window.clearTimeout(dragTimer.current);
      window.clearInterval(aliveTimer.current);
      if (dragLocked.current) {
        dragLocked.current = false;
        unlockHit();
      }
      dictation.cancel();
      void emit(EV.quickTouchActive, false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The answer is spoken by the config window; follow its real speaking
  // signal so the capsule can show "speaking" without ever recording it.
  useEffect(() => {
    const offs = [
      on<boolean>(EV.speaking, (value) => {
        setSpeaking(!!value);
        if (!openRef.current) return;
        if (value) {
          if (phaseRef.current === "thinking" || phaseRef.current === "working" || phaseRef.current === "sent") {
            setPhase("speaking");
          }
        } else if (phaseRef.current === "speaking") {
          setPhase("sent");
        }
      }),
      on<StatusEvent>(EV.status, (status) => {
        if (openRef.current && status?.kind === "working" && phaseRef.current === "thinking") {
          setPhase("working");
        }
      }),
    ];
    return () => offs.forEach((off) => void off.then((stop) => stop()));
  }, []);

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

  useEffect(() => {
    // A compact drag position is not valid for the wider card; start the
    // expanded card from the intelligent anchor and let it be dragged again.
    if (expanded) setPlaced(null);
  }, [expanded]);

  useLayoutEffect(() => {
    const element = cardRef.current;
    if (!open || !element) return;
    const measure = () => setCardSize({ w: element.offsetWidth, h: element.offsetHeight });
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [expanded, open]);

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
  // A small, real control under the pointer is a better anchor than the
  // cursor: place the capsule beside the button rather than over it. Windows
  // and documents are too large to be useful anchors.
  const rect = context?.control_rect;
  const tight =
    !!rect &&
    rect.w > 0 &&
    rect.h > 0 &&
    rect.w < desktop.w * 0.55 &&
    rect.h < desktop.h * 0.55;
  const anchorX = tight && rect ? rect.x + rect.w : point.x;
  const anchorY = tight && rect ? rect.y + rect.h / 2 : point.y;
  const px = desktop.w > 0 ? (anchorX - desktop.x) * scaleX : anchorX;
  const py = desktop.h > 0 ? (anchorY - desktop.y) * scaleY : anchorY;
  const cardW = Math.max(W, cardSize.w || (expanded ? 306 : W));
  const cardH = Math.max(H, cardSize.h || H);
  // Prefer the empty space to the right; flip left instead of clamping over
  // the control when the right edge is close.
  const rightRoom = px + 14 + cardW <= window.innerWidth - 8;
  const left = placed?.x ?? Math.max(8, rightRoom ? px + 14 : px - cardW - 14);
  const top = placed?.y ?? (
    py - cardH / 2 + cardH > window.innerHeight - 8
      ? Math.max(8, Math.min(py - cardH / 2, window.innerHeight - cardH - 8))
      : Math.max(8, py - cardH / 2)
  );

  const startDrag = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    drag.current = { dx: e.clientX - left, dy: e.clientY - top };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    // A fast flick can outrun the cursor hit-test: hold the overlay clickable
    // for the whole gesture, and release it even if the pointer-up is lost.
    if (!dragLocked.current) {
      dragLocked.current = true;
      lockHit();
    }
    window.clearTimeout(dragTimer.current);
    dragTimer.current = window.setTimeout(endDrag, 10_000);
  };
  const moveDrag = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const nextX = Math.max(4, Math.min(window.innerWidth - cardW - 4, e.clientX - drag.current.dx));
    const nextY = Math.max(4, Math.min(window.innerHeight - cardH - 4, e.clientY - drag.current.dy));
    setPlaced({ x: nextX, y: nextY });
  };
  const endDrag = () => {
    drag.current = null;
    window.clearTimeout(dragTimer.current);
    if (dragLocked.current) {
      dragLocked.current = false;
      unlockHit();
    }
  };

  const status =
    phase === "listening"
      ? "Listening"
      : phase === "transcribing"
        ? "Working it out"
        : phase === "thinking"
          ? "Thinking"
          : phase === "working"
            ? "Working"
            : phase === "speaking"
              ? "Speaking"
              : phase === "sent"
                ? "Sent"
                : phase === "muted"
                  ? "Microphone unavailable"
                  : "Ready";

  /** Stop the answer or the task as well as the capsule — the same global
   *  Stop a takeover uses, so no invisible task keeps clicking after it. */
  const stopAll = () => {
    void emit(EV.stopSpeaking);
    // The native stop cancels the task, releases held Air/Eye or automated
    // input, clears the pen and closes the overlay. cancelTask alone left
    // those to their watchdogs and did not guarantee immediate control.
    void api.panic().catch(() => undefined);
    close();
  };
  const busy = phase === "thinking" || phase === "working" || phase === "speaking";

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
          style={{
            right: Math.max(16, window.innerWidth - desk.right + 24),
            bottom: Math.max(16, window.innerHeight - desk.bottom + 24),
          }}
          className="fixed z-[2147482350] grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-[#090d14]/90 text-izk-teal shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-xl transition-transform hover:scale-105"
        >
          <Mic size={18} strokeWidth={2.2} />
        </button>
      )}
      <AnimatePresence>
      {open && (
        <motion.div
          key="quick-touch"
          className="fixed z-[2147482400]"
          style={{ left, top }}
          data-izk-hit
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          initial={calm ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={calm ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 520, damping: 34 }}
        >
          <div
            ref={cardRef}
            className={`pointer-events-auto overflow-hidden border border-white/12 bg-[#090d14]/94 text-izk-ink shadow-[0_12px_34px_rgba(0,0,0,0.42)] backdrop-blur-xl ${
              expanded ? "max-h-[calc(100vh-16px)] overflow-y-auto rounded-[18px]" : "rounded-full"
            }`}
            style={{ width: expanded ? 306 : W, height: expanded ? undefined : H }}
          >
            {expanded ? (
              <div className="p-2.5">
                <div className="mb-1.5 flex items-center gap-2">
                  <span
                    data-drag
                    onPointerDown={startDrag}
                    title="Drag to move"
                    className={`h-1.5 w-1.5 cursor-grab touch-none rounded-full ${phase === "listening" ? "bg-izk-teal izk-breathe" : phase === "thinking" || phase === "working" ? "bg-amber-300" : phase === "speaking" ? "bg-emerald-300" : "bg-white/35"}`}
                  />
                  <span aria-live="polite" className="text-[10.5px] font-semibold tracking-[0.01em] text-izk-muted">{status}</span>
                  <GripVertical
                    data-drag
                    size={12}
                    onPointerDown={startDrag}
                    className="cursor-grab touch-none text-white/20"
                    aria-hidden
                  />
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
                    // Typing is deliberate: stop any live follow-up mic, cancel
                    // a pending transcription, and never let a late final
                    // replace these words.
                    window.clearTimeout(closeTimer.current);
                    window.clearTimeout(followTimer.current);
                    followingUp.current = false;
                    if (dictation.listening || dictation.transcribing) {
                      typing.current = true;
                      dictation.cancel();
                      setPhase("idle");
                    }
                    setDraft(e.target.value);
                    setPartial(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendNow();
                    }
                  }}
                  placeholder={
                    phase === "listening"
                      ? "Speak, or type here…"
                      : recording === "continuous"
                        ? "Speak naturally — I'll listen again after answering."
                        : "What should I do?"
                  }
                  className="izk-no-drag w-full resize-none rounded-xl border border-white/10 bg-white/[0.035] px-2.5 py-2 text-[12px] leading-5 text-izk-ink outline-none placeholder:text-white/25 focus:border-izk-teal/45"
                />
                {selection && (
                  <div className="mt-1.5 line-clamp-2 rounded-lg bg-white/[0.035] px-2 py-1 text-[10px] leading-4 text-white/45">
                    “{selection.slice(0, 180)}{selection.length > 180 ? "…" : ""}”
                  </div>
                )}
                {error && <div className="mt-1.5 text-[10px] leading-4 text-rose-300/90">{error}</div>}
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={close}
                      className="rounded-full px-2 py-1 text-[10.5px] text-white/45 transition-colors hover:text-white/80"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={openMarks}
                      title="Mark things on screen with the existing pen and shapes"
                      className="flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] text-white/45 transition-colors hover:text-izk-teal"
                    >
                      <PenLine size={11} /> Mark
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => (dictation.listening ? dictation.stop() : begin(point))}
                      className="grid h-7 w-7 place-items-center rounded-full border border-white/10 text-white/55 transition-colors hover:text-white"
                      aria-label={dictation.listening ? "Finish recording" : "Start recording"}
                    >
                      {dictation.listening ? <MicOff size={13} /> : <Mic size={13} />}
                    </button>
                    {busy ? (
                      <button
                        type="button"
                        data-izk-task
                        onClick={stopAll}
                        title="Stop the answer and release the mouse and keyboard"
                        className="flex items-center gap-1 rounded-full bg-rose-400/15 px-3 py-1.5 text-[10.5px] font-semibold text-rose-200 transition-colors hover:bg-rose-400/25"
                      >
                        <Square size={9} fill="currentColor" /> Stop
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={sendNow}
                        className="rounded-full bg-izk-teal px-3 py-1.5 text-[10.5px] font-semibold text-[#04110e] transition-transform hover:scale-[1.03]"
                      >
                        Send
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-full items-center gap-0.5 pl-1.5 pr-0.5">
                <span
                  data-drag
                  onPointerDown={startDrag}
                  title="Drag to move"
                  aria-label="Drag Quick Touch"
                  className="grid h-7 w-4 shrink-0 cursor-grab touch-none place-items-center"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      phase === "listening" ? "bg-izk-teal izk-breathe" : phase === "thinking" || phase === "working" ? "bg-amber-300" : phase === "speaking" ? "bg-emerald-300" : phase === "sent" ? "bg-emerald-300" : "bg-white/30"
                    }`}
                    aria-hidden
                  />
                </span>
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
                  data-izk-task={busy || undefined}
                  onClick={busy ? stopAll : finish}
                  className={`grid h-7 w-5 shrink-0 place-items-center transition-colors ${
                    busy ? "text-rose-300 hover:text-rose-200" : "text-izk-teal hover:text-white"
                  }`}
                  aria-label={busy ? "Stop" : "Finish"}
                  title={busy ? "Stop the answer and release the mouse and keyboard" : "Finish"}
                >
                  {busy ? <Square size={10} fill="currentColor" /> : <Check size={12} />}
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
      const talking = phase === "speaking";
      // The microphone is real; Izuki's own voice has no PCM here, so its
      // bars are a gentle synthetic cadence. It is never fed back as mic input.
      const voice = talking
        ? 0.48 + 0.22 * Math.sin(now / 74) + 0.12 * Math.sin(now / 31)
        : 0;
      shown = smoothLevel(shown, alive ? level.current ?? 0 : Math.max(0, voice), FRAME_MS);
      history.current.push(shown);
      drawPillars(ctx, {
        width,
        height,
        count: BARS,
        barWidth: 2.6,
        sample: (lag: number) => history.current.sample(1 - lag),
        colors: PILLAR_COLORS,
        live: alive || talking,
        thinking: phase === "thinking" || phase === "transcribing" || phase === "working",
        muted: phase === "sent" || phase === "muted" || phase === "idle",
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
