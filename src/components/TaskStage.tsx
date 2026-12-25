import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useDragControls, useMotionValue } from "motion/react";
import { Check, ChevronDown, ChevronUp, Eye, Hand, Pause, Play, RotateCcw, ShieldCheck, Square } from "lucide-react";
import { api, EV, on } from "../lib/ipc";
import { useIzuki } from "../lib/store";
import { lockHit, unlockHit } from "../lib/hitTest";
import type { StatusEvent } from "../lib/types";

type Step = { current: number; total: number; before: boolean; waiting: boolean };
type Pending = "pause" | "resume" | "stop" | "rerun" | "turn" | null;
type TrailItem = { n: number; label: string; at: number };

/** Where the person dragged the stage to, kept for the next task (this PC only). */
const SPOT_KEY = "izk-task-stage-spot";
function savedSpot(): { x: number; y: number } {
  try {
    const spot = JSON.parse(localStorage.getItem(SPOT_KEY) ?? "");
    return Number.isFinite(spot?.x) && Number.isFinite(spot?.y) ? spot : { x: 0, y: 0 };
  } catch {
    return { x: 0, y: 0 };
  }
}

function clock(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function totalFrom(status: StatusEvent | null): number {
  if (!status) return 0;
  const hit = /(\d+)\s+steps?\s+ready/i.exec(`${status.message} ${status.detail ?? ""}`);
  return hit ? Math.max(1, Number.parseInt(hit[1], 10) || 1) : 0;
}

/** Same quiet step grammar the status card uses ("Step 2 of 5"). */
export function readStep(status: StatusEvent | null): Step | null {
  if (!status) return null;
  // Accept both "Step 2 of 5" and the compact "Step 1/4" form.
  const hit = /step\s+(\d+)\s*(?:of|\/)\s*(\d+)/i.exec(`${status.message} ${status.detail ?? ""}`);
  if (!hit) return null;
  const total = Math.max(1, Number.parseInt(hit[2], 10) || 1);
  const current = Math.min(total, Math.max(1, Number.parseInt(hit[1], 10) || 1));
  const words = `${status.message} ${status.detail ?? ""}`;
  return {
    current,
    total,
    before: /(?:before|then)\s+step\s+\d+/i.test(words),
    waiting: /your turn/i.test(words),
  };
}

/** A status that means there is no task left to show. */
export function ended(status: StatusEvent): boolean {
  return (
    status.kind === "success" ||
    status.kind === "error" ||
    /^(stopped|nothing|no active|you took over)\b/i.test(status.message.trim())
  );
}

/** True while a real task is running (working or between numbered steps). */
export function workingNow(status: StatusEvent | null): boolean {
  if (!status || ended(status)) return false;
  return status.kind === "working" || !!readStep(status);
}

/**
 * A small, contained view of a real desktop task.
 *
 * It is deliberately a view, not a separate desktop: Izuki still drives the
 * actual PC underneath it. The glass stage just keeps the plan, the current
 * step and the stop controls in one place — and stays out of the way when no
 * task is running.
 */
export function TaskStage({ onActiveChange }: { onActiveChange?: (active: boolean) => void }) {
  const settings = useIzuki((s) => s.settings);
  const workMode = settings.execution_mode;
  const workModeLabel = workMode === "background" ? "Focus Lock" : "Focus";
  const [status, setStatus] = useState<StatusEvent | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [total, setTotal] = useState(0);
  // Kept across "Pausing…"/"Continuing…" lines, which carry no step number.
  const [step, setStep] = useState<Step | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [trail, setTrail] = useState<TrailItem[]>([]);
  const [startedAt, setStartedAt] = useState(0);
  const [clockMs, setClockMs] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  // A live picture of Izuki's own window while the task works there (Rust: state::task_shot).
  const [shot, setShot] = useState("");
  const startedRef = useRef(0);
  const lastNumber = useRef(0);
  const lastTotal = useRef(0);
  const liveRef = useRef(false);
  // The person pressed Stop: once the task says it stopped, the stage goes.
  const stopAsked = useRef(false);

  useEffect(() => {
    let alive = true;
    let off: (() => void) | undefined;
    void on<StatusEvent>(EV.status, (next) => {
      if (alive) setStatus(next);
    }).then((stop) => {
      off = stop;
      if (!alive) stop();
    });
    return () => {
      alive = false;
      off?.();
    };
  }, []);

  useEffect(() => {
    let alive = true;
    let off: (() => void) | undefined;
    void on<string>(EV.taskShot, (s) => { if (alive) setShot(typeof s === "string" && s.startsWith("data:image/") ? s : ""); }).then((stop) => {
      off = stop;
      if (!alive) stop();
    });
    return () => { alive = false; off?.(); };
  }, []);

  // The overlay can finish loading just after "Task Stage is ready" was sent.
  // Ask for the last task line; an event that arrived first wins.
  useEffect(() => {
    let alive = true;
    void api.taskStatus().then((last) => {
      if (alive && last) setStatus((prev) => prev ?? last);
    }).catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!status) setCollapsed(false);
  }, [status]);

  // The stage keeps the steps it has already finished, so a long task reads
  // as a short plan rather than a single line that replaces itself. This is
  // built only from real per-step results — nothing here is invented.
  useEffect(() => {
    const reset = () => {
      setTrail([]);
      startedRef.current = 0;
      setStartedAt(0);
      lastNumber.current = 0;
      lastTotal.current = 0;
    };
    if (!status) { reset(); return; }
    const numbered = readStep(status);
    const announced = totalFrom(status);
    if (numbered?.before) {
      if (!lastTotal.current || lastTotal.current !== numbered.total || lastNumber.current > 0) {
        setTrail([]);
        lastNumber.current = 0;
      }
      lastTotal.current = numbered.total;
      if (!startedRef.current) {
        startedRef.current = Date.now();
        setStartedAt(startedRef.current);
      }
      return;
    }
    if (announced && !numbered) {
      lastTotal.current = announced;
      if (!startedRef.current) {
        startedRef.current = Date.now();
        setStartedAt(startedRef.current);
      }
      return;
    }
    if (!numbered) return;
    // "Your turn · step 2 of 4" is waiting, not completed: keep it out of
    // the trail and the progress count until the person presses "I did it".
    if (numbered.waiting) {
      lastTotal.current = numbered.total;
      if (!startedRef.current) {
        startedRef.current = Date.now();
        setStartedAt(startedRef.current);
      }
      return;
    }
    if (!lastTotal.current || lastTotal.current !== numbered.total) {
      setTrail([]);
      lastNumber.current = 0;
    }
    lastTotal.current = numbered.total;
    if (!startedRef.current) {
      startedRef.current = Date.now();
      setStartedAt(startedRef.current);
    }
    if (numbered.current > lastNumber.current) {
      const label = (status.detail || status.message || "").trim();
      if (label && !/^step\s+\d+\s*$/i.test(label)) {
        setTrail((previous) => [
          ...previous.filter((item) => item.n !== numbered.current),
          { n: numbered.current, label, at: Date.now() },
        ].slice(-24));
      }
      lastNumber.current = numbered.current;
    }
  }, [status]);

  // Keep the last real progress while a short status ("Pausing after this
  // step…", "Continuing…") has no numbers of its own. The final step stays
  // visible on the completion card, so only "nothing at all" clears it.
  useEffect(() => {
    if (!status) {
      setTotal(0);
      setStep(null);
      return;
    }
    if (ended(status)) {
      const finalStep = readStep(status);
      if (finalStep) {
        setStep(finalStep);
        setTotal(finalStep.total);
      }
      return;
    }
    const numbered = readStep(status);
    if (numbered) {
      setStep(numbered);
      setTotal(numbered.total);
      return;
    }
    const announced = totalFrom(status);
    if (announced && announced !== total) {
      setTotal(announced);
      // The start event names the plan before the first click; this is what
      // lets the stage appear while Izuki is still taking its first look.
      setStep({ current: 1, total: announced, before: true, waiting: false });
    }
  }, [status, total]);

  // A new status answers the last button press; do not leave it disabled.
  useEffect(() => {
    setPending(null);
  }, [status]);

  // Only a task that was actually live on this stage gets a finish card: an
  // old final line replayed when the overlay mounts is not a new completion.
  useEffect(() => {
    if (!status) {
      liveRef.current = false;
      stopAsked.current = false;
      setDismissed(false);
      return;
    }
    if (!ended(status)) {
      liveRef.current = true;
      setDismissed(false);
    }
  }, [status]);

  const pausing = !!status && /^pausing\b/i.test(status.message.trim());
  const paused = !!status && /^(pausing|paused)\b/i.test(status.message.trim());
  const working = !!status && status.kind === "working";
  const continuing = !!status && /^(resuming|continuing)\b/i.test(status.message.trim());
  const finished = !!status && ended(status) && total > 0 && liveRef.current && !dismissed;
  const complete = !!status && status.kind === "success" && finished;
  const active = !!status && total > 0 && (working || paused || continuing || finished);

  // Stopped (by the button, by voice, or you took over): nothing to show, it just goes.
  const quiet = stopAsked.current || (!!status && /^(stopped|you took over)\b/i.test(status.message.trim()));
  // A finished or failed task shrinks to the small pill at once, so it never
  // keeps covering the top of the app you're using; tap it to see the result.
  useEffect(() => {
    if (finished && !quiet) setCollapsed(true);
  }, [finished, quiet]);
  useEffect(() => {
    if (!finished) return;
    const timer = window.setTimeout(() => {
      stopAsked.current = false;
      setDismissed(true);
      setStatus(null);
    }, quiet ? 900 : collapsed ? 15_000 : 30_000);
    return () => window.clearTimeout(timer);
  }, [finished, status, quiet, collapsed]);

  useEffect(() => {
    if (!active) return;
    setClockMs(Date.now());
    const timer = window.setInterval(() => setClockMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [active]);

  // A task that ended without saying so (a newer ask replaced it, the brains
  // ran out) left its last "working…" line up for good: ask what's really running.
  useEffect(() => {
    if (!active || finished) return;
    let idle = 0;
    const timer = window.setInterval(() => {
      void api.doingNow().then((now) => {
        idle = now.startsWith("Nothing right now") ? idle + 1 : 0;
        if (idle >= 2) setStatus(null);
      }).catch(() => undefined);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [active, finished]);

  useEffect(() => {
    onActiveChange?.(active);
    return () => onActiveChange?.(false);
  }, [active, onActiveChange]);

  // Drag by the header (or the collapsed pill) to move it; double-click puts it back.
  const bounds = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();
  const [start] = useState(savedSpot);
  const x = useMotionValue(start.x);
  const y = useMotionValue(start.y);
  const keepSpot = () => {
    try {
      localStorage.setItem(SPOT_KEY, JSON.stringify({ x: x.get(), y: y.get() }));
    } catch {
      // Private or blocked storage: it just starts centred next time.
    }
  };
  const grab = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragControls.start(e);
  };
  const putBack = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    x.set(0);
    y.set(0);
    keepSpot();
  };

  if (!active) return null;

  const done = complete ? total : step ? Math.max(0, step.before || step.waiting ? step.current - 1 : step.current) : 0;
  const percent = complete ? 100 : Math.max(0, Math.min(100, Math.round((done / total) * 100)));
  const currentLabel = finished
    ? complete
      ? `All ${total} steps finished`
      : "Task ended"
    : step
      ? step.before
        ? `Ready for step ${step.current}`
        : step.waiting
          ? `Waiting for step ${step.current}`
          : `Step ${step.current}`
      : "Preparing the first step";
  // Before the first action the step is "ready" but not done, so the count
  // and the bar agree at zero. After it, the step number is complete.
  const elapsed = startedAt ? clock(clockMs - startedAt) : "0:00";
  const countLabel = `${done}/${total}${startedAt ? ` · ${elapsed}` : ""}`;
  const recentTrail = trail.slice(-4);

  // Practical mode: a step that's the person's (practical.rs).
  const yourTurn = /^your turn\b/i.test(status?.message ?? "");
  const run = (kind: Exclude<Pending, null>, command: () => Promise<unknown>) => {
    if (pending) return;
    setPending(kind);
    void command().finally(() => setPending(null));
  };

  const dismiss = () => {
    setDismissed(true);
    setStatus(null);
  };
  const rerun = () => {
    if (pending) return;
    setPending("rerun");
    void api.rerunTask()
      .then((ok) => { if (ok) { setDismissed(true); setStatus(null); } })
      .finally(() => setPending(null));
  };

  return (
    <div data-izk-task className="pointer-events-none fixed inset-x-0 top-[58px] z-[70] flex justify-center px-3">
      <div ref={bounds} aria-hidden className="pointer-events-none fixed inset-0" />
      <motion.div
        drag
        dragListener={false}
        dragControls={dragControls}
        dragMomentum={false}
        dragElastic={0}
        dragConstraints={bounds}
        onDragStart={() => lockHit(true)}
        onDragEnd={() => {
          unlockHit();
          keepSpot();
        }}
        style={{ x, y }}
      >
      <AnimatePresence initial={false}>
        {collapsed ? (
          <motion.div
            key="pill"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            data-izk-hit
            className="izk-task-pill pointer-events-auto"
            onPointerDown={grab}
            onDoubleClick={putBack}
            title="Drag to move · double-click to put it back"
          >
            <span className="izk-task-live-dot" aria-hidden />
            <span className="izk-task-pill-text">Task Stage · {finished ? (complete ? "complete" : "ended") : step ? `${step.current}/${total}` : "working"}</span>
            <button type="button" aria-label="Expand Task Stage" title="Expand" onClick={() => setCollapsed(false)}>
              <ChevronDown size={13} />
            </button>
          </motion.div>
        ) : (
          <motion.section
            key="stage"
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            data-izk-hit
            data-finished={finished ? "true" : undefined}
            aria-label="Izuki Task Stage"
            className="izk-task-stage pointer-events-auto"
          >
            <header className="izk-task-head izk-task-grab" onPointerDown={grab} onDoubleClick={putBack} title="Drag to move · double-click to put it back">
              <span className="izk-task-mark" aria-hidden><i /><i /><i /></span>
              <div className="izk-task-heading">
                <b>Task Stage</b>
                <span>{finished ? (complete ? "Finished on your desktop" : "This task ended") : pausing ? "Pausing after this step" : paused ? "Paused. Press Resume to carry on" : step ? (step.before ? `Ready for step ${step.current}` : "Working on your desktop") : "Getting the first step ready"}</span>
              </div>
              <span className="izk-task-state" data-paused={paused || pausing ? "true" : undefined} data-finished={finished ? "true" : undefined} data-ended={finished && !complete ? "true" : undefined}>
                <i aria-hidden />
                {finished ? (complete ? "Complete" : "Ended") : pausing ? "Pausing" : paused ? "Paused" : "Live"}
              </span>
              <span
                className="izk-task-mode"
                data-mode={workMode}
                title={
                  workMode === "background"
                    ? "Focus Lock: Izuki works through the page or the app itself; your mouse, keys and window stay yours."
                    : "Focus: Izuki works on screen with you watching; your mouse stays yours while it thinks."
                }
              >
                {workMode === "background" ? <ShieldCheck size={9} aria-hidden /> : workMode === "focus" ? <Eye size={9} aria-hidden /> : null}
                {workModeLabel}
              </span>
              <button
                type="button"
                data-izk-hit
                aria-label="Collapse Task Stage"
                title="Collapse"
                onClick={() => setCollapsed(true)}
                className="izk-task-collapse"
              >
                <ChevronUp size={13} />
              </button>
            </header>

            <div aria-live="polite" aria-atomic="true">
              <div className="izk-task-message">{finished && complete ? "Complete" : status?.message}</div>
              {status?.detail && <p className="izk-task-detail">{status.detail}</p>}
            </div>

            {shot && !finished && (
              <figure className="izk-task-live" aria-label="Izuki's own window, live">
                <img src={shot} alt="What Izuki's window shows right now" />
                <figcaption><span className="izk-task-live-dot" />Working in its own window. Your screen is yours.</figcaption>
              </figure>
            )}

            {recentTrail.length > 0 && (
              <div className="izk-task-trail" aria-label="Completed steps">
                <span className="izk-task-trail-label">{finished ? "Finished steps" : "Plan so far"}</span>
                <ol>
                  {recentTrail.map((item) => (
                    <li key={item.n}>
                      <span className="tick" aria-hidden>✓</span>
                      <span className="label">{item.label}</span>
                      <time>{startedAt ? clock(item.at - startedAt) : ""}</time>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className="izk-task-progress-wrap">
              <div className="izk-task-progress-label">
                <span>{currentLabel}</span>
                <span>{countLabel}</span>
              </div>
              <div
                className="izk-task-progress"
                role="progressbar"
                aria-label={step ? `Step ${step.current} of ${step.total}` : `${total} steps ready`}
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={done}
              >
                <span style={{ width: `${percent}%` }} />
              </div>
            </div>

            <div className="izk-task-actions">
              {yourTurn && (
                <>
                  <button
                    type="button"
                    data-izk-hit
                    className="izk-task-button primary"
                    disabled={pending !== null}
                    onClick={() => run("turn", () => api.practicalTurn(true))}
                  >
                    <Check size={11} /> I did it
                  </button>
                  <button
                    type="button"
                    data-izk-hit
                    className="izk-task-button"
                    disabled={pending !== null}
                    onClick={() => run("turn", () => api.practicalTurn(false))}
                  >
                    <Hand size={11} /> Do it for me
                  </button>
                </>
              )}
              {finished ? (
                <>
                  {complete && (
                    <button
                      type="button"
                      data-izk-hit
                      className="izk-task-button primary"
                      disabled={pending !== null}
                      onClick={rerun}
                    >
                      <RotateCcw size={11} /> {pending === "rerun" ? "Starting…" : "Run it again"}
                    </button>
                  )}
                  <button type="button" data-izk-hit className="izk-task-button" onClick={dismiss}>
                    <Check size={11} /> Done
                  </button>
                </>
              ) : paused && !pausing ? (
                <button
                  type="button"
                  data-izk-hit
                  className="izk-task-button primary"
                  disabled={pending !== null}
                  onClick={() => run("resume", () => api.resumeTask())}
                >
                  <Play size={11} fill="currentColor" /> {pending === "resume" ? "Resuming…" : "Resume"}
                </button>
              ) : (
                <button
                  type="button"
                  data-izk-hit
                  className="izk-task-button primary"
                  disabled={pausing || pending !== null}
                  onClick={() => run("pause", () => api.pauseTask())}
                  title="Izuki finishes the step it's on, then waits for you. Press Resume to carry on."
                >
                  <Pause size={11} fill="currentColor" /> {pausing || pending === "pause" ? "Pausing…" : "Pause"}
                </button>
              )}
              {!finished && (
                <button
                  type="button"
                  data-izk-hit
                  className="izk-task-button danger"
                  disabled={pending === "stop"}
                  onClick={() => {
                    stopAsked.current = true;
                    run("stop", () => api.cancelTask());
                  }}
                  title="Stop this task and take the mouse yourself"
                >
                  <Square size={10} fill="currentColor" /> {pending === "stop" ? "Stopping…" : "Stop"}
                </button>
              )}
            </div>

            <p className="izk-task-foot">
              {finished
                ? "This closes by itself in 30 seconds."
                : workMode === "background"
                  ? "Focus Lock is on: your mouse, keys and window stay yours. Move your mouse anytime to take over · drag the top to move this."
                  : "Move your mouse anytime to take over. Drag the top to move this, or the corner to resize it."}
            </p>
          </motion.section>
        )}
      </AnimatePresence>
      </motion.div>
    </div>
  );
}
