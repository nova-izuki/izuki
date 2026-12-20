import { useEffect, useRef, useState, type ReactNode } from "react";
import { BellRing, Check, CircleCheck, Gauge, Ghost, Loader2, RefreshCw, Rocket, ShieldCheck, Sparkles, Stethoscope, Trash2, TriangleAlert, Undo2, Wand2, Zap } from "lucide-react";
import { Row, Section, Toggle } from "./ui";
import { useIzuki } from "../lib/store";
import { api, emit, EV, IS_TAURI, type BackgroundService, type BoostHealth, type CareCheck, type CareReport, type DeepReport } from "../lib/ipc";

/**
 * PC Care: one clear status and one button that does what the PC needs, a row
 * of health chips (antivirus, firewall, drive, space, updates — each with its
 * one-tap fix), and one "Look after my PC by itself" switch. The rest sits
 * under "Choose what it does" and "More tools".
 *
 * The engine is unchanged: pccare.rs (health check + alerts), smartcare.rs
 * (what's slowing the PC and the safe fixes), boost.rs (temp files, background
 * helpers, bloat, startup, power plan). Never closes a window you're using.
 */
export function BoostCard() {
  const settings = useIzuki((s) => s.settings);
  const patch = useIzuki((s) => s.patchSettings);
  /** Still on screen (a check takes seconds; the card may close first). */
  const mounted = useRef(true);
  useEffect(() => () => void (mounted.current = false), []);

  const [health, setHealth] = useState<BoostHealth | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [report, setReport] = useState<DeepReport | null>(null);
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const [working, setWorking] = useState("");

  /** Smart Care's diagnosis (null until the first look), and the fix being run. */
  const [diag, setDiag] = useState<CareReport | null>(null);
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagFailed, setDiagFailed] = useState(false);
  const [fixing, setFixing] = useState("");
  const [fixSaid, setFixSaid] = useState("");

  /** The health check (null until read). */
  const [care, setCare] = useState<CareCheck[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [careFailed, setCareFailed] = useState(false);

  const runCare = async () => {
    setChecking(true);
    try {
      const fresh = await api.pcCareCheck();
      if (mounted.current) { setCare(fresh); setCareFailed(false); }
    } catch (e) {
      if (mounted.current) { setCareFailed(true); setResult(String(e)); }
    } finally {
      if (mounted.current) setChecking(false);
    }
  };

  const diagnose = async (keepSaid = false) => {
    setDiagnosing(true);
    if (!keepSaid) setFixSaid("");
    try {
      const r = await api.smartcareNow();
      if (mounted.current) { setDiag(r); setDiagFailed(false); }
    } catch (e) {
      if (mounted.current) { setDiagFailed(true); setFixSaid(String(e)); }
    } finally {
      if (mounted.current) setDiagnosing(false);
    }
  };

  const runFix = async (op: string) => {
    setFixing(op);
    setFixSaid("");
    try {
      const said = await api.smartcareFix(op);
      if (mounted.current) setFixSaid(said);
    } catch (e) {
      if (mounted.current) setFixSaid(String(e));
    } finally {
      if (mounted.current) setFixing("");
    }
    if (mounted.current) {
      // A fresh look shows whether the fix helped; keep its result line.
      void diagnose(true);
      void runCare();
    }
  };

  /** A health-check fix: an Island action, or a word to Chat when it needs one. */
  const applyCareFix = async (c: CareCheck) => {
    if (!c.fix) return;
    const op = c.fix[1];
    if (op.startsWith("ask:")) {
      emit(EV.runChat, { id: Date.now(), text: op.slice(4) });
      return;
    }
    setFixing("care");
    setFixSaid("");
    try {
      const said = await api.activityDo(op);
      if (mounted.current) setFixSaid(said || "Done.");
    } catch (e) {
      if (mounted.current) setFixSaid(String(e));
    } finally {
      if (mounted.current) setFixing("");
    }
    if (mounted.current) void runCare();
  };

  const recheckAll = async () => {
    setFixSaid("");
    await Promise.all([runCare(), diagnose(true)]);
    void api.boostHealth().then((h) => mounted.current && setHealth(h)).catch(() => undefined);
  };

  // The last health check at once; a fresh one if none has run yet. Also look
  // for what might be slowing the PC, so the top status knows the answer.
  useEffect(() => {
    void api.pcCareLast().then((last) => {
      if (!mounted.current) return;
      if (last) setCare(last);
      else void runCare();
    }).catch(() => {
      // If the saved check can't be read, run a fresh one instead of waiting forever.
      if (mounted.current) void runCare();
    });
    void diagnose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Background services worth turning off (null until looked for). */
  const [svcs, setSvcs] = useState<BackgroundService[] | null>(null);
  const [svcPick, setSvcPick] = useState<Record<string, boolean>>({});
  const [svcBusy, setSvcBusy] = useState(false);
  const findServices = async () => {
    setSvcBusy(true);
    try {
      const found = await api.servicesScan();
      if (!mounted.current) return;
      setSvcs(found);
      setSvcPick(Object.fromEntries(found.map((s) => [s.id, s.recommended])));
    } catch (e) {
      if (mounted.current) setResult(String(e));
    } finally {
      if (mounted.current) setSvcBusy(false);
    }
  };
  const quietServices = async () => {
    const ids = (svcs ?? []).filter((s) => svcPick[s.id]).map((s) => s.id);
    if (!ids.length) return;
    setSvcBusy(true);
    try {
      const said = await api.servicesQuiet(ids);
      if (mounted.current) setResult(said);
    } catch (e) {
      if (mounted.current) setResult(String(e));
    } finally {
      if (mounted.current) setSvcBusy(false);
    }
    void findServices();
  };
  const undoServices = async () => {
    setSvcBusy(true);
    try {
      const said = await api.servicesUndo();
      if (mounted.current) setResult(said);
    } catch (e) {
      if (mounted.current) setResult(String(e));
    } finally {
      if (mounted.current) setSvcBusy(false);
    }
  };

  /** 24/7 PC fast, live (refreshed while the card is open). */
  const [live, setLive] = useState<{ looked_secs_ago: number | null; done_secs_ago: number | null; done: string | null } | null>(null);
  useEffect(() => {
    const read = () => void api.boostLive().then((l) => mounted.current && setLive(l)).catch(() => undefined);
    read();
    const t = setInterval(read, 3000);
    return () => clearInterval(t);
  }, []);
  const ago = (s: number) => (s < 90 ? `${s}s ago` : s < 5400 ? `${Math.round(s / 60)} min ago` : `${Math.round(s / 3600)} h ago`);

  const [powerPlan, setPowerPlan] = useState("loading");
  const [powerBusy, setPowerBusy] = useState(false);
  const changingPower = useRef(false);
  const powerGeneration = useRef(0);

  // Read Windows itself; a saved checkbox is not proof of the active plan.
  useEffect(() => {
    let alive = true;
    const read = () => {
      if (changingPower.current) return;
      const generation = ++powerGeneration.current;
      void api.boostActivePowerPlan().then((plan) => {
        if (alive && generation === powerGeneration.current) {
          setPowerPlan(plan);
          patch({ pc_boost_power_plan: plan === "high" });
        }
      }).catch(() => {
        if (alive && generation === powerGeneration.current) setPowerPlan("unknown");
      });
    };
    read();
    window.addEventListener("focus", read);
    return () => { alive = false; window.removeEventListener("focus", read); };
  }, [patch]);

  const changePower = async (on: boolean) => {
    if (changingPower.current) return;
    changingPower.current = true;
    powerGeneration.current++;
    setPowerBusy(true);
    setResult("");
    try {
      const actual = await api.boostPowerPlan(on);
      setPowerPlan(actual);
      patch({ pc_boost_power_plan: actual === "high" });
      setResult(actual === "high" ? "Windows confirmed High Performance. This can use more battery and increase heat." : "Windows confirmed Balanced.");
    } catch (e) {
      setResult(String(e));
      try {
        const actual = await api.boostActivePowerPlan();
        setPowerPlan(actual);
        patch({ pc_boost_power_plan: actual === "high" });
      } catch { setPowerPlan("unknown"); }
    } finally {
      changingPower.current = false;
      setPowerBusy(false);
    }
  };

  // A live look while the card is open (two samples to measure the processor).
  useEffect(() => {
    let alive = true;
    const look = () =>
      void api
        .boostHealth()
        .then((h) => alive && setHealth(h))
        .catch(() => undefined);
    look();
    const t = setInterval(look, 4000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  // One button: the deep clean now, and the bloatware / startup apps it found.
  const boost = async () => {
    setBusy(true);
    setResult("");
    setReport(null);
    try {
      const r = await api.boostDeep();
      setReport(r);
      setResult(r.said);
      const p: Record<string, boolean> = {};
      for (const i of [...r.bloat, ...r.startup]) p[i.id] = i.recommended;
      setPicked(p);
      setHealth(await api.boostHealth());
    } catch (e) {
      setResult(String(e));
    } finally {
      setBusy(false);
    }
  };
  const chosen = (kind: "bloat" | "startup") => (report ? report[kind] : []).filter((i) => picked[i.id]).map((i) => i.id);
  const finish = async () => {
    setWorking("remove");
    try {
      setResult(await api.boostRemove(chosen("bloat"), chosen("startup")));
      setReport(null);
    } catch (e) {
      setResult(String(e));
    } finally {
      setWorking("");
    }
  };
  const deeper = async () => {
    setWorking("admin");
    try {
      setResult(await api.boostAdmin(chosen("startup")));
    } catch (e) {
      setResult(String(e));
    } finally {
      setWorking("");
    }
  };
  const undo = async () => {
    setWorking("undo");
    try {
      setResult(await api.boostUndoStartup());
    } catch (e) {
      setResult(String(e));
    } finally {
      setWorking("");
    }
  };
  const list = (title: string, items: DeepReport["bloat"]) =>
    items.length > 0 && (
      <div className="mt-2">
        <div className="mb-1 text-[11px] font-semibold text-izk-ink">{title}</div>
        <div className="flex flex-wrap gap-1">
          {items.map((i) => (
            <label key={i.id} className={`izk-pill izk-no-drag flex cursor-pointer items-center gap-1 px-2 py-0.5 text-[10.5px] ${picked[i.id] ? "border-izk-teal/60 bg-izk-teal/10" : ""}`} title={i.scope === "all" ? "For all users (asks for permission)" : undefined}>
              <input type="checkbox" checked={!!picked[i.id]} onChange={(e) => setPicked((p) => ({ ...p, [i.id]: e.target.checked }))} className="accent-izk-teal" />
              {i.name}{i.scope === "all" ? " 🔒" : ""}
            </label>
          ))}
        </div>
      </div>
    );

  const meter = (label: string, value: number) => (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex justify-between text-[11px] text-izk-muted">
        <span>{label}</span>
        <span className="text-izk-ink">{value}%</span>
      </div>
      <div className="h-[6px] overflow-hidden rounded-full bg-white/8">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${Math.max(2, value)}%`,
            background: value >= 88 ? "#f87171" : value >= 70 ? "#fbbf24" : "linear-gradient(90deg,#7c5cff,#4ecdc4)",
          }}
        />
      </div>
    </div>
  );

  // One clear status and one main button, chosen in the same order: what
  // Smart Care found comes first, then a failed health check, then a
  // struggling PC, and "healthy" only when everything is fine. The button
  // always does the fix for the problem the status names (or a full speed-up
  // when that problem has no one-tap fix).
  const failed = (care ?? []).filter((c) => !c.ok);
  const serious = (diag?.causes ?? []).filter((c) => c.key !== "fine" && (c.level === "bad" || c.level === "warn"));
  const topCause = serious.find((c) => c.level === "bad") ?? serious[0] ?? null;
  const causeFix = topCause?.fix ?? null;
  const careFix = failed.find((c) => c.fix) ?? null;
  const waiting = (care === null && checking) || (diag === null && diagnosing);

  let tone: "ok" | "warn" | "bad" | "wait" | "error" = "wait";
  let title = "Checking your PC…";
  let sub = "A quick look at speed and safety.";
  if (topCause) {
    tone = topCause.level === "bad" ? "bad" : "warn";
    title = topCause.title;
    sub = topCause.why;
  } else if (failed.length > 0) {
    const first = failed[0];
    tone = "warn";
    title = first.key.startsWith("space") ? `${first.label.replace(/^Space on\s+/i, "")} is nearly full` : `${first.label} needs attention`;
    sub = failed.length > 1 ? `${first.detail} And ${failed.length - 1} more to look at.` : first.detail;
  } else if (health?.lagging) {
    tone = "warn";
    title = "Your PC is struggling right now";
    sub = health.hogs.length > 0 ? `${health.hogs[0].name} is using the most memory.` : "Memory or the processor is under pressure.";
  } else if (care !== null && diag !== null) {
    tone = "ok";
    title = "Your PC is healthy";
    sub = "Antivirus, firewall, drive, space and updates look good. Nothing is slowing it down.";
  }
  if (waiting && tone === "wait") sub = "This takes a few seconds.";
  // A check that failed (and nothing else to show) must say so, never spin.
  if (!waiting && tone === "wait" && ((care === null && careFailed) || (diag === null && diagFailed))) {
    tone = "error";
    title = "Couldn't check your PC";
    sub = "Something went wrong. Press Check again.";
  }

  const hero: { ring: string; icon: ReactNode } =
    tone === "ok"
      ? { ring: "bg-izk-teal/15 text-izk-teal", icon: <CircleCheck size={18} strokeWidth={2.3} /> }
      : tone === "warn"
        ? { ring: "bg-amber-300/15 text-amber-300", icon: <TriangleAlert size={18} strokeWidth={2.3} /> }
        : tone === "bad" || tone === "error"
          ? { ring: "bg-izk-danger/15 text-izk-danger", icon: <TriangleAlert size={18} strokeWidth={2.3} /> }
          : { ring: "bg-white/10 text-izk-muted", icon: <Loader2 size={18} className="animate-spin" /> };

  // The one main button: the fix for the problem named above. If Smart Care's
  // top cause has no one-tap fix, it is a full speed-up instead of quietly
  // fixing something else.
  const mainAction: { kind: string; label: string; icon: ReactNode; spinning: boolean; disabled: boolean; run: () => Promise<void> | void } = causeFix
    ? {
        kind: "cause",
        label: fixing === causeFix.op ? "Fixing…" : causeFix.label,
        icon: <Sparkles size={13} strokeWidth={2.4} />,
        spinning: fixing === causeFix.op,
        disabled: !!fixing || busy,
        run: () => runFix(causeFix.op),
      }
    : topCause
      ? {
          kind: "boost",
          label: busy ? "Cleaning…" : "Make my PC fast",
          icon: <Rocket size={13} strokeWidth={2.4} />,
          spinning: busy,
          disabled: !!fixing || busy || working === "remove",
          run: boost,
        }
      : careFix
        ? {
            kind: "care",
            label: fixing === "care" ? "Fixing…" : careFix.fix![0],
            icon: <Sparkles size={13} strokeWidth={2.4} />,
            spinning: fixing === "care",
            disabled: !!fixing || busy,
            run: () => applyCareFix(careFix),
          }
        : {
            kind: "boost",
            label: busy ? "Cleaning…" : "Make my PC fast",
            icon: <Rocket size={13} strokeWidth={2.4} />,
            spinning: busy,
            disabled: !!fixing || busy || working === "remove",
            run: boost,
          };

  // "Look after my PC by itself" owns the PC-speed care only: Smart Care's
  // auto-care (`pc_boost_auto`) and closing helpers left behind
  // (`close_orphans_auto`). Duplicate downloads, old Recycle Bin items and
  // temp files belong to "Keep it clean by itself" on the Files tab, so the
  // two switches never fight over the same setting.
  const autoOn = settings.pc_boost_auto && settings.close_orphans_auto;
  const autoSome = settings.pc_boost_auto || settings.close_orphans_auto;
  const setAuto = (v: boolean) => patch({ pc_boost_auto: v, close_orphans_auto: v });

  return (
    <Section id="settings-boost" title="PC Care" hint="One button does what your PC needs. It never closes a window you're using or deletes your files.">
      {/* One clear status at the top. */}
      <div
        className={`izk-inset mb-2 rounded-[14px] p-3 ${tone === "ok" ? "border border-izk-teal/25" : tone === "warn" ? "border border-amber-300/25" : (tone === "bad" || tone === "error") ? "border border-izk-danger/30" : ""}`}
        data-izk-pc-status={tone}
      >
        <div className="flex items-start gap-2.5">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${hero.ring}`} aria-hidden>{hero.icon}</span>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold leading-snug text-izk-ink" data-izk-pc-title="">{title}</div>
            <div className="mt-0.5 text-[11.5px] leading-snug text-izk-muted">{sub}</div>
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void mainAction.run()}
            disabled={mainAction.disabled}
            data-izk-pc-main={mainAction.kind}
            className="izk-btn-primary izk-no-drag flex h-[32px] items-center gap-1.5 rounded-full px-3.5 text-[12px] disabled:opacity-50"
          >
            {mainAction.spinning ? <Loader2 size={13} className="animate-spin" /> : mainAction.icon}
            {mainAction.label}
          </button>
          <button type="button" onClick={() => void recheckAll()} disabled={checking || diagnosing} className="izk-pill izk-no-drag flex h-[30px] items-center gap-1.5 px-3 text-[11.5px] disabled:opacity-40">
            {checking || diagnosing ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} strokeWidth={2.4} />}
            Check again
          </button>
        </div>
        {fixSaid && <div className="mt-2 whitespace-pre-line text-[11.5px] leading-snug text-izk-ink" role="status">{fixSaid}</div>}
        {health && (
          <div className="mt-3 flex gap-3 border-t border-white/5 pt-2.5">
            {meter("Processor", health.cpu)}
            {meter("Memory", health.ram)}
          </div>
        )}
        {health && health.hogs.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {health.hogs.slice(0, 4).map((h) => (
              <span key={`${h.name}-${h.window}`} className="izk-inset rounded-full px-2 py-0.5 text-[10.5px] text-izk-muted">
                {h.window ? "🪟" : "⚙️"} {h.name} · {h.mem_mb >= 1024 ? `${(h.mem_mb / 1024).toFixed(1)} GB` : `${h.mem_mb} MB`}
                {h.cpu >= 5 ? ` · ${Math.round(h.cpu)}%` : ""}
              </span>
            ))}
          </div>
        )}
      </div>

      {result && <p className="mb-2 text-[11.5px] leading-snug text-izk-ink" role="status">{result}</p>}
      {report && (report.bloat.length > 0 || report.startup.length > 0) && (
        <div className="mb-2 rounded-[12px] border border-white/10 bg-white/5 p-2.5">
          {list("Bloatware (removed for you — reinstall from the Store any time)", report.bloat)}
          {list("Slowing your startup (switched off like Task Manager does — undo any time)", report.startup)}
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => void finish()} disabled={!!working || (chosen("bloat").length === 0 && chosen("startup").length === 0)} className="izk-btn-primary izk-no-drag flex h-[30px] items-center gap-1.5 rounded-full px-3 text-[11.5px] disabled:opacity-50">
              {working === "remove" ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />} Remove the ticked ones
            </button>
          </div>
        </div>
      )}

      {/* PC Care's checks: one chip each, with its one-tap fix. */}
      <div className="mb-2.5 flex flex-wrap items-center gap-1.5" role="group" aria-label="PC health checks" data-izk-pc-chips={care ? care.length : 0}>
        {care === null ? (
          <span className="text-[11px] text-izk-muted">{checking ? "Asking Windows…" : "Not checked yet."}</span>
        ) : (
          care.map((c) =>
            c.ok ? (
              <span key={c.key} title={c.detail} data-izk-pc-chip="ok" className="izk-pill flex items-center gap-1 px-2 py-1 text-[10.5px] text-izk-muted">
                <Check size={11} strokeWidth={2.6} className="text-izk-teal" aria-hidden /> {c.label}
              </span>
            ) : (
              <button
                key={c.key}
                type="button"
                title={c.detail}
                aria-label={c.fix ? `${c.label} ${c.fix[0]}` : c.label}
                disabled={!c.fix || !!fixing}
                onClick={() => void applyCareFix(c)}
                data-izk-pc-chip="fix"
                className="izk-pill izk-no-drag flex items-center gap-1 border-amber-300/40 bg-amber-300/10 px-2 py-1 text-[10.5px] font-medium text-amber-200 disabled:opacity-60"
              >
                {fixing === "care" ? <Loader2 size={11} className="animate-spin" aria-hidden /> : <TriangleAlert size={11} strokeWidth={2.4} aria-hidden />}
                {c.label}{c.fix ? ` · ${c.fix[0]}` : ""}
              </button>
            ),
          )
        )}
      </div>

      {/* The one everyday switch. */}
      <Row
        label="Look after my PC by itself"
        hint="Safe fixes on its own: closes a background updater that's hogging your PC, frees memory when it's short, and closes helpers left behind. Your own files are never deleted."
        icon={<Wand2 size={14} strokeWidth={2.3} />}
      >
        <Toggle checked={autoOn} label="Look after my PC by itself" onChange={setAuto} />
      </Row>
      {autoSome && !autoOn && (
        <div className="-mt-1 mb-1 pl-7 text-[10.5px] text-izk-muted">Partly on — choose what it does below.</div>
      )}
      {settings.pc_boost_auto && live && (
        <div className="-mt-1 mb-2 flex items-start gap-1.5 pl-7 text-[10.5px] leading-snug text-izk-muted">
          <span className={"mt-[3px] inline-block h-1.5 w-1.5 shrink-0 rounded-full " + (live.looked_secs_ago !== null && live.looked_secs_ago < 30 ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" : "bg-amber-400")} />
          <span>
            {live.looked_secs_ago === null ? "Starting up…" : live.looked_secs_ago < 30 ? `Running — checked ${live.looked_secs_ago}s ago` : "No recent check — it may be paused"}
            {live.done && live.done_secs_ago !== null ? ` · last clean ${ago(live.done_secs_ago)}: ${live.done.replace(/^Done — /, "").split(". ")[0]}` : " · nothing needed cleaning yet"}
          </span>
        </div>
      )}

      <details className="group izk-inset mb-2 rounded-[14px] px-2.5 py-1.5" data-izk-pc-choose="">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 py-1 text-[11.5px] font-semibold text-izk-ink [&::-webkit-details-marker]:hidden">
          <span aria-hidden className="text-[10px] text-izk-muted transition-transform group-open:rotate-90">▶</span>
          Choose what it does
        </summary>
        <div className="pb-1">
          <Row label="Smart Care: watch and explain" hint="Looks at speed every few seconds. When the PC stays slow, Izuki says why. Changes nothing by itself." icon={<Gauge size={14} strokeWidth={2.3} />}>
            <Toggle checked={settings.pc_boost} label="Smart Care: watch and explain" onChange={(v) => patch({ pc_boost: v })} />
          </Row>
          <Row label="Close helpers left behind" hint="A background helper with no window for ten minutes is closed. It starts again when needed." icon={<Ghost size={14} strokeWidth={2.3} />}>
            <Toggle checked={settings.close_orphans_auto} label="Close helpers left behind" onChange={(v) => patch({ close_orphans_auto: v })} />
          </Row>
          <Row label="Alert me when something needs attention" hint="Antivirus or firewall off, a drive failing, a restart waiting: the Island tells you, with the fix." icon={<BellRing size={14} strokeWidth={2.3} />}>
            <Toggle checked={settings.pc_care_alerts} label="Alert me when something needs attention" onChange={(v) => patch({ pc_care_alerts: v })} />
          </Row>
          <p className="mx-1 my-1.5 text-[10.5px] leading-snug text-izk-muted">
            Duplicate downloads, old Recycle Bin items and temp files are tidied by “Keep it clean by itself” in Free up space on the Files tab.
          </p>
        </div>
      </details>

      <details className="group izk-inset rounded-[14px] px-2.5 py-1.5" data-izk-pc-more="">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 py-1 text-[11.5px] font-semibold text-izk-ink [&::-webkit-details-marker]:hidden">
          <span aria-hidden className="text-[10px] text-izk-muted transition-transform group-open:rotate-90">▶</span>
          More tools
          <span className="ml-1 min-w-0 flex-1 truncate text-[10.5px] font-normal text-izk-muted">Why it's slow · Deep clean · Background services · Power plan</span>
        </summary>
        <div className="pb-1">
          <div className="border-b border-white/5 pb-2">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-izk-ink">
                <Stethoscope size={13} strokeWidth={2.3} className="text-izk-teal" /> What's slowing my PC?
              </span>
              <button type="button" onClick={() => void diagnose()} disabled={diagnosing} className="izk-pill izk-no-drag flex h-[26px] items-center gap-1 px-2.5 text-[11px] disabled:opacity-60">
                {diagnosing ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />} {diagnosing ? "Looking…" : "Look again"}
              </button>
            </div>
            {diag ? (
              diag.causes.map((c, i) => (
                <div key={`${c.key}-${i}`} className="flex items-start gap-2 border-t border-white/5 py-1.5 first:border-t-0">
                  <span className="mt-[1px] text-[12px]" aria-hidden>{c.level === "bad" ? "🔴" : c.level === "warn" ? "🟡" : c.key === "fine" ? "✅" : "ℹ️"}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11.5px] font-medium">{c.title}</div>
                    <div className="text-[10.5px] leading-snug text-izk-muted">{c.why}</div>
                  </div>
                  {c.fix && (
                    <button type="button" onClick={() => void runFix(c.fix!.op)} disabled={!!fixing} title={c.fix.risk === "look" ? "Only looks or opens a settings page" : c.fix.risk === "safe" ? "Undoes itself" : "Asks first"} className="izk-pill izk-no-drag flex h-[24px] shrink-0 items-center gap-1 px-2 text-[10.5px] font-semibold disabled:opacity-50">
                      {fixing === c.fix!.op ? <Loader2 size={11} className="animate-spin" /> : c.fix.label}
                    </button>
                  )}
                </div>
              ))
            ) : (
              <div className="py-1 text-[11px] text-izk-muted">{diagnosing ? "Looking at the disk, memory and apps…" : "Not looked yet."}</div>
            )}
            {diag && diag.readings.looks < 6 && (
              <p className="mt-1 text-[10.5px] leading-snug text-izk-muted">Smart Care hasn't watched for a minute yet, so the processor reading is a single look. Turn on Smart Care under Choose what it does for a steadier one.</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-b border-white/5 py-2">
            <button type="button" onClick={() => void deeper()} disabled={!!working || busy} title="Windows' own temp, old update downloads, delivery cache — Windows asks permission once" className="izk-pill izk-no-drag flex h-[30px] items-center gap-1.5 px-3 text-[11.5px] disabled:opacity-50">
              {working === "admin" ? <Loader2 size={12} className="animate-spin" /> : <ShieldCheck size={12} strokeWidth={2.4} />} Deeper clean
            </button>
            <span className="text-[10.5px] leading-snug text-izk-muted">Windows' own temp files and old update downloads. Windows asks once.</span>
          </div>

          <div className="border-b border-white/5 py-2">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-izk-ink">
                <ShieldCheck size={13} strokeWidth={2.3} className="text-izk-teal" /> Background services
              </span>
              <button type="button" onClick={() => void findServices()} disabled={svcBusy} className="izk-pill izk-no-drag flex h-[26px] items-center gap-1 px-2.5 text-[11px] disabled:opacity-60">
                {svcBusy ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />} {svcs ? "Look again" : "Find unneeded ones"}
              </button>
            </div>
            <p className="mb-1.5 text-[10.5px] leading-snug text-izk-muted">
              A background service you don't use is one more way in for an attacker. Izuki only touches a short, known list; each one starts again when something needs it.
            </p>
            {svcs && svcs.length === 0 && <div className="py-1 text-[11px] text-izk-muted">✅ Already lean — none of the usual unneeded services are running.</div>}
            {svcs?.map((s) => (
              <label key={s.id} className="flex cursor-pointer items-start gap-2 border-t border-white/5 py-1.5 first:border-t-0">
                <input type="checkbox" className="mt-[3px]" checked={!!svcPick[s.id]} onChange={(e) => setSvcPick((p) => ({ ...p, [s.id]: e.target.checked }))} />
                <div className="min-w-0 flex-1">
                  <div className="text-[11.5px] font-medium">
                    {s.name} <span className="text-[10px] font-normal text-izk-muted">· {s.kind}{s.running ? " · running" : ""}</span>
                  </div>
                  <div className="text-[10.5px] leading-snug text-izk-muted">{s.why}</div>
                  {s.only_if && <div className="text-[10.5px] leading-snug text-amber-300/90">{s.only_if}</div>}
                </div>
              </label>
            ))}
            {svcs && (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {svcs.length > 0 && (
                  <button type="button" onClick={() => void quietServices()} disabled={svcBusy || !svcs.some((s) => svcPick[s.id])} className="izk-pill izk-no-drag h-[28px] px-3 text-[11px] font-semibold disabled:opacity-50">
                    Turn off {svcs.filter((s) => svcPick[s.id]).length}
                  </button>
                )}
                <button type="button" onClick={() => void undoServices()} disabled={svcBusy} className="izk-pill izk-no-drag flex h-[28px] items-center gap-1 px-3 text-[11px] disabled:opacity-50">
                  <Undo2 size={12} /> Undo
                </button>
              </div>
            )}
          </div>

          {/* Power plan toggle */}
          <Row
            label="High Performance mode"
            hint="Manual Windows plan: on selects High Performance; off selects Balanced. May use more battery and produce more heat; speed gains depend on your PC."
            icon={<Zap size={14} strokeWidth={2.3} />}
          >
            <Toggle
              checked={powerPlan === "high"}
              label="High Performance mode"
              disabled={!IS_TAURI || powerBusy || powerPlan === "loading" || powerPlan === "unknown"}
              onChange={(v) => void changePower(v)}
            />
          </Row>
          <p className="mb-1 text-[10.5px] text-izk-muted" role="status">
            {powerBusy ? "Checking the Windows change…" : powerPlan === "loading" ? "Reading Windows power plan…" : powerPlan === "high" ? "Active plan: High Performance" : powerPlan === "balanced" ? "Active plan: Balanced" : powerPlan === "unknown" ? "Couldn't read the Windows power plan." : ""}
          </p>
          <button type="button" onClick={() => void undo()} disabled={!!working} className="mt-1 flex items-center gap-1 text-[10.5px] text-izk-muted underline-offset-2 hover:text-izk-ink hover:underline">
            <Undo2 size={11} /> Turn the startup apps I switched off back on
          </button>
        </div>
      </details>
    </Section>
  );
}
