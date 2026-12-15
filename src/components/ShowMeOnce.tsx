import { useEffect, useMemo, useState } from "react";
import { Eye, Pause, Play, ShieldCheck, X } from "lucide-react";
import { api } from "../lib/ipc";
import { useIzuki } from "../lib/store";
import {
  checkTitle,
  combineWatchSegments,
  defaultPinnedApp,
  looksLikeStopClick,
  parseWatchLines,
  savePlan,
  scopeChoices,
} from "../lib/watchSteps";

type Stage = "idle" | "watching" | "paused" | "review";

const WATCHING_PREFIX = "Watching: ";

function errorText(e: unknown): string {
  return String(e instanceof Error ? e.message : e).replace(/^Error:\s*/, "");
}

/**
 * Show me once (watch.rs): do a task while Izuki watches; read the steps it
 * saw, pin the app they belong to, name the task, and save it.
 *
 * The recording is reviewed before saving: steps from other apps are dropped,
 * one `in <app>` line is kept (replay.rs::plan refuses mixed apps), and the
 * checked outcome is shown separately from one-off steps.
 */
export function ShowMeOnce() {
  const [stage, setStage] = useState<Stage>("idle");
  // Each watch_stop result is a segment (Pause/Resume creates more than one).
  const [segments, setSegments] = useState<string[][]>([]);
  // Apps named by live "Watching: in <app>" status events while still recording.
  const [liveApps, setLiveApps] = useState<string[]>([]);
  const [lastStep, setLastStep] = useState("");
  const [task, setTask] = useState("");
  const [pinned, setPinned] = useState("");
  const [removed, setRemoved] = useState<Set<number>>(() => new Set<number>());
  const [keepCheck, setKeepCheck] = useState(true);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);

  const status = useIzuki((s) => s.status);

  const parsed = useMemo(() => parseWatchLines(combineWatchSegments(segments)), [segments]);
  const appChoices = useMemo(() => scopeChoices(parsed), [parsed]);
  const plan = useMemo(() => savePlan(parsed, pinned, removed, keepCheck), [parsed, pinned, removed, keepCheck]);

  // The live status line carries the last step watch.rs pushed. Use it only to
  // show scope and progress while recording; the store's STATUS toast is
  // cleared as soon as this card leaves the watching stages.
  useEffect(() => {
    if (stage !== "watching" || !status) return;
    const message = status.message.trim();
    if (!message.startsWith(WATCHING_PREFIX)) return;
    const step = message.slice(WATCHING_PREFIX.length).trim();
    if (!step) return;
    setLastStep(step);
    if (step.startsWith("in ")) {
      const app = step.slice(3).trim();
      if (app) {
        setLiveApps((prev) => (prev.some((a) => a.toLowerCase() === app.toLowerCase()) ? prev : [...prev, app]));
      }
    }
  }, [status, stage]);

  const clearWatchStatus = () => {
    const state = useIzuki.getState();
    const message = state.status?.message.trim() ?? "";
    // watch.rs sends these as "info", which the store never auto-clears.
    if (/^(?:Izuki is watching|Watching:)/i.test(message)) state.setStatus(null);
  };

  const dropReviewState = () => {
    setSegments([]);
    setLiveApps([]);
    setLastStep("");
    setPinned("");
    setRemoved(new Set<number>());
    setKeepCheck(true);
  };

  const start = async () => {
    if (busy) return;
    setSaid(null);
    setBusy(true);
    try {
      await api.watchStart();
      dropReviewState();
      setStage("watching");
    } catch (e) {
      // Still watching from before this card was closed: carry on from there.
      if (/already watching/i.test(String(e))) {
        setLiveApps([]);
        setLastStep("");
        setStage("watching");
      } else {
        setSaid({ ok: false, text: errorText(e) });
      }
    } finally {
      setBusy(false);
    }
  };

  /** Pause ends this capture segment; Resume starts a fresh one. */
  const pause = async () => {
    if (busy || stage !== "watching") return;
    setSaid(null);
    setBusy(true);
    try {
      const seen = await api.watchStop();
      clearWatchStatus();
      setSegments((prev) => [...prev, seen]);
      setLiveApps([]);
      setLastStep("");
      setStage("paused");
    } catch (e) {
      setSaid({ ok: false, text: errorText(e) });
    } finally {
      setBusy(false);
    }
  };

  const resume = async () => {
    if (busy || stage !== "paused") return;
    setSaid(null);
    setBusy(true);
    try {
      await api.watchStart();
      setLastStep("");
      setStage("watching");
    } catch (e) {
      if (/already watching/i.test(String(e))) {
        setStage("watching");
      } else {
        setSaid({ ok: false, text: errorText(e) });
      }
    } finally {
      setBusy(false);
    }
  };

  const done = async () => {
    if (busy || stage === "idle" || stage === "review") return;
    setSaid(null);
    setBusy(true);
    try {
      const collected = stage === "watching" ? [...segments, await api.watchStop()] : segments;
      // Done (or Pause) stopped the backend; the global status toast must not
      // keep saying "Watching..." afterwards.
      clearWatchStatus();
      const combined = combineWatchSegments(collected);
      const next = parseWatchLines(combined);
      setSegments(combined.length ? [combined] : []);
      setLiveApps([]);
      setLastStep("");
      setPinned(defaultPinnedApp(next));
      setRemoved(new Set<number>());
      setKeepCheck(!!next.check);
      setStage("review");
    } catch (e) {
      setSaid({ ok: false, text: errorText(e) });
    } finally {
      setBusy(false);
    }
  };

  const discard = async () => {
    if (busy || stage === "idle") return;
    setSaid(null);
    setBusy(true);
    try {
      if (stage === "watching") await api.watchStop();
      clearWatchStatus();
      dropReviewState();
      setTask("");
      setStage("idle");
    } catch (e) {
      setSaid({ ok: false, text: errorText(e) });
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (busy) return;
    const name = task.trim();
    const current = savePlan(parsed, pinned, removed, keepCheck);
    if (!name || !current.kept.length) return;
    setBusy(true);
    setSaid(null);
    try {
      await api.watchSave(name, current.app, current.steps);
      const steps = `${current.kept.length} ${current.kept.length === 1 ? "step" : "steps"}`;
      setSaid({
        ok: true,
        text: current.check
          ? `Saved “${name}”: ${steps} and 1 checked outcome. Izuki checks the window title each run.`
          : `Saved “${name}”: ${steps}, no checked outcome. Izuki can repeat them, but cannot prove the task worked.`,
      });
      dropReviewState();
      setTask("");
      setStage("idle");
    } catch (e) {
      setSaid({ ok: false, text: errorText(e) });
    } finally {
      setBusy(false);
    }
  };

  const watching = stage === "watching";
  const paused = stage === "paused";
  const review = stage === "review";
  const seenApps = useMemo(() => {
    const all = [...parsed.apps];
    for (const app of liveApps) {
      if (!all.some((known) => known.toLowerCase() === app.toLowerCase())) all.push(app);
    }
    return all;
  }, [parsed.apps, liveApps]);
  const scopeText =
    seenApps.length === 0
      ? "all apps until you pick one"
      : seenApps.length === 1
        ? seenApps[0]
        : `${seenApps.join(", ")} — pick one app when you stop`;
  const showing = parsed.actions
    .map((action, index) => ({ action, index }))
    .filter(({ action, index }) => !removed.has(index) && (!pinned || action.app.toLowerCase() === pinned.toLowerCase()));
  const droppedOther = pinned
    ? parsed.actions.filter((action) => action.app.toLowerCase() !== pinned.toLowerCase()).length
    : 0;

  return (
    <div id="apps-show-me" className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="min-w-0 flex-1 basis-[220px]">
          <div className="flex flex-wrap items-center gap-2 text-[12.5px] font-semibold text-izk-ink">
            Show me once
            {(watching || paused) && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium text-izk-muted">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${watching ? "animate-pulse bg-emerald-400" : "bg-amber-300"}`}
                  aria-hidden
                />
                {watching ? "Recording" : "Paused"}
              </span>
            )}
          </div>
          <div className="mt-0.5 text-[11px] leading-snug text-izk-muted">
            {watching
              ? "Do the task in its app. Come back here and press Done. You will pin the app before saving."
              : paused
                ? "Recording is paused. Resume when you are ready, or press Done to review what was kept."
                : review
                  ? "Check the pinned app, the steps and the checked outcome before you save."
                  : "Do a task yourself while Izuki watches. It keeps the buttons you press and what you type in boxes (never a password), you check the steps, and next time it does it for you."}
          </div>
        </div>
        {stage === "idle" && (
          <button
            type="button"
            onClick={start}
            disabled={busy}
            className="izk-btn-primary izk-no-drag inline-flex min-h-[34px] items-center gap-1.5 px-3.5 text-[12px] font-semibold disabled:opacity-50"
          >
            <Eye size={14} /> Watch me
          </button>
        )}
      </div>

      {(watching || paused) && (
        <div className="flex min-w-0 flex-col gap-2 rounded-[14px] border border-white/10 bg-white/[0.04] p-2.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-izk-muted">Scope</span>
            <span
              data-watch-scope
              className={`min-w-0 max-w-full break-words rounded-full border px-2 py-0.5 text-[11px] ${
                seenApps.length > 1
                  ? "border-amber-400/30 bg-amber-400/10 text-amber-100"
                  : "border-white/10 bg-white/[0.06] text-izk-ink"
              }`}
            >
              {scopeText}
            </span>
          </div>
          <p className="text-[10.5px] leading-snug text-izk-muted">
            {watching
              ? "Every click in any app is recorded until you stop. Other apps' steps are left out when you pin your app in the next step."
              : "Nothing new is recorded while paused."}
          </p>
          <div data-watch-last className="min-h-[16px] break-words text-[11px] leading-snug text-izk-muted" aria-live="polite">
            {lastStep ? (
              <>
                Last recorded: <span className="text-izk-ink">{lastStep}</span>
              </>
            ) : watching ? (
              "No clicks recorded yet."
            ) : (
              "Paused."
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {watching ? (
              <button
                type="button"
                onClick={pause}
                disabled={busy}
                className="izk-pill izk-no-drag inline-flex min-h-[34px] items-center gap-1.5 px-3 text-[12px] disabled:opacity-50"
              >
                <Pause size={13} /> Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={resume}
                disabled={busy}
                className="izk-pill izk-no-drag inline-flex min-h-[34px] items-center gap-1.5 px-3 text-[12px] disabled:opacity-50"
              >
                <Play size={13} /> Resume
              </button>
            )}
            <button
              type="button"
              onClick={done}
              disabled={busy}
              className="izk-btn-primary izk-no-drag inline-flex min-h-[34px] items-center gap-1.5 px-3.5 text-[12px] font-semibold disabled:opacity-50"
            >
              {watching && <span className="h-2 w-2 animate-pulse rounded-full bg-white" aria-hidden />} Done
            </button>
            <button
              type="button"
              onClick={discard}
              disabled={busy}
              className="izk-pill izk-no-drag inline-flex min-h-[34px] items-center px-3 text-[12px] disabled:opacity-50"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {review && (
        <div
          role="group"
          aria-label="Review recording"
          className="flex min-w-0 flex-col gap-2.5 rounded-[14px] border border-white/10 bg-white/[0.04] p-3"
        >
          {parsed.actions.length === 0 ? (
            <div role="status" className="text-[11.5px] leading-snug text-izk-muted">
              No steps were recorded. Nothing was saved. Press Watch me and try again.
            </div>
          ) : (
            <>
              <div className="flex min-w-0 flex-col gap-1.5">
                <div className="text-[11px] font-semibold text-izk-ink">Pin the app to keep</div>
                {appChoices.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pinned app">
                    {appChoices.map(({ app, count }) => {
                      const active = app.toLowerCase() === pinned.toLowerCase();
                      return (
                        <button
                          key={app}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setPinned(app);
                            setRemoved(new Set<number>());
                          }}
                          className={`izk-no-drag inline-flex min-h-[30px] max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] ${
                            active
                              ? "border-emerald-400/50 bg-emerald-400/15 text-izk-ink"
                              : "border-white/10 bg-white/[0.04] text-izk-muted hover:text-izk-ink"
                          }`}
                        >
                          <span className="min-w-0 truncate">{app}</span>{" "}
                          <span className="shrink-0 text-[10px] opacity-70">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <span className="text-[11.5px] text-izk-muted">No app was named in this recording.</span>
                )}
                <p className="text-[10.5px] leading-snug text-izk-muted">
                  {appChoices.length > 1
                    ? `Only steps from ${pinned || "the pinned app"} are saved. ${droppedOther} ${
                        droppedOther === 1 ? "step" : "steps"
                      } from other apps will be left out.`
                    : "Only steps from this app are kept. The checked outcome is saved separately, not as a step."}
                </p>
              </div>

              <div className="flex min-w-0 flex-col gap-1.5">
                <div className="flex flex-wrap items-center justify-between gap-x-2 text-[11px]">
                  <span className="font-semibold text-izk-ink">Steps</span>
                  <span className="text-izk-muted">
                    {showing.length} of {parsed.actions.length} recorded steps kept
                  </span>
                </div>
                {showing.length === 0 ? (
                  <p className="text-[11.5px] leading-snug text-izk-muted">
                    No steps kept for {pinned || "this app"}. Pick the app whose steps you want, or remove fewer steps.
                  </p>
                ) : (
                  <ol className="flex min-w-0 flex-col gap-1">
                    {showing.map(({ action, index }, n) => (
                      <li
                        key={index}
                        className="flex min-w-0 flex-col gap-1 rounded-[10px] border border-white/[0.06] bg-white/[0.03] px-2 py-1.5"
                      >
                        <div className="flex min-w-0 items-start gap-2 text-[11.5px] text-izk-ink">
                          <span className="w-4 shrink-0 pt-[1px] text-right text-[10.5px] text-izk-muted">{n + 1}.</span>
                          <span className="min-w-0 flex-1 break-words">{action.line}</span>
                          <button
                            type="button"
                            aria-label={`Remove step ${n + 1}`}
                            onClick={() => setRemoved((prev) => new Set(prev).add(index))}
                            className="izk-no-drag shrink-0 rounded-full p-1 text-izk-muted hover:bg-white/10 hover:text-izk-ink"
                          >
                            <X size={12} />
                          </button>
                        </div>
                        {looksLikeStopClick(action.line) && (
                          <p className="pl-6 text-[10.5px] leading-snug text-amber-200/90">
                            This looks like the Done button in Izuki that stopped the recording. Remove it if it is not
                            part of your task.
                          </p>
                        )}
                      </li>
                    ))}
                  </ol>
                )}
                {droppedOther > 0 && (
                  <p className="text-[10.5px] leading-snug text-izk-muted">
                    Left out: {droppedOther} {droppedOther === 1 ? "step" : "steps"} recorded in other apps.
                  </p>
                )}
              </div>

              {parsed.check ? (
                <div
                  role="group"
                  aria-label="Checked outcome"
                  className="flex min-w-0 flex-col gap-1.5 rounded-[12px] border border-emerald-400/30 bg-emerald-400/[0.08] p-2.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-izk-ink">
                      <ShieldCheck size={14} className="text-emerald-300" /> Checked outcome
                    </span>
                    <span className="rounded-full border border-emerald-400/30 px-2 py-0.5 text-[10px] text-emerald-200">
                      Checked when Izuki runs it
                    </span>
                    <label className="ml-auto inline-flex min-h-[26px] cursor-pointer items-center gap-1.5 text-[11px] text-izk-muted">
                      <input
                        type="checkbox"
                        checked={keepCheck}
                        onChange={(e) => setKeepCheck(e.target.checked)}
                        className="accent-emerald-400"
                      />
                      Keep check
                    </label>
                  </div>
                  <div className="break-words text-[11.5px] text-izk-ink">
                    Window title must say: <span className="font-semibold">“{checkTitle(parsed.check) ?? parsed.check}”</span>
                  </div>
                  <p className="text-[10.5px] leading-snug text-izk-muted">
                    {keepCheck
                      ? "This is a check, not a click or typing step. Izuki reads the window title after running the steps to prove it worked."
                      : "The check will not be saved. Izuki can repeat the steps, but the run cannot count as verified."}
                  </p>
                </div>
              ) : (
                <div
                  role="group"
                  aria-label="No checked outcome"
                  className="flex min-w-0 flex-col gap-1 rounded-[12px] border border-amber-400/30 bg-amber-400/[0.08] p-2.5"
                >
                  <span className="text-[11.5px] font-semibold text-amber-200">No checked outcome</span>
                  <p className="text-[10.5px] leading-snug text-amber-100/80">
                    Izuki can repeat the steps, but cannot prove they worked. A run without a check never counts as
                    verified.
                  </p>
                </div>
              )}
            </>
          )}
          <input
            value={task}
            onChange={(e) => setTask(e.target.value.slice(0, 120))}
            placeholder="What is this task? e.g. “save my shopping list”"
            aria-label="Name this task"
            disabled={busy}
            className="izk-field izk-no-drag py-1.5 text-[12px]"
          />
          <div className="sticky bottom-0 z-10 -mx-1 mt-0.5 flex flex-wrap items-center gap-2 rounded-[12px] border border-white/10 bg-[#12141d]/95 p-2 shadow-lg backdrop-blur">
            <button
              type="button"
              disabled={busy || !task.trim() || plan.kept.length === 0}
              onClick={save}
              className="izk-btn-primary izk-no-drag min-h-[34px] px-3.5 text-[12px] font-semibold disabled:opacity-40"
            >
              Save
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={discard}
              className="izk-pill izk-no-drag min-h-[34px] px-3 text-[12px] disabled:opacity-40"
            >
              Discard
            </button>
            <span className="min-w-0 text-[10.5px] leading-snug text-izk-muted">
              {plan.kept.length} {plan.kept.length === 1 ? "step" : "steps"}
              {plan.check ? " + 1 checked outcome" : " · no checked outcome"}
            </span>
          </div>
        </div>
      )}

      {said && (
        <div
          role="status"
          className={`break-words text-[11.5px] leading-snug ${said.ok ? "text-izk-muted" : "text-izk-danger"}`}
        >
          {said.text}
        </div>
      )}
    </div>
  );
}
