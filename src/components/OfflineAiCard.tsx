import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Cpu,
  Download,
  HardDrive,
  Loader2,
  MemoryStick,
  WifiOff,
} from "lucide-react";
import { api, on, type LocalAiCheck, type LocalAiProgress } from "../lib/ipc";

/**
 * Offline AI: one tap reads this PC and picks the AI model that will be
 * quick and accurate on it; a second tap installs Ollama (free) and
 * downloads that model. After that, Izuki thinks with it whenever the
 * internet is down (localai.rs, brain.rs `with_offline_local`).
 */

// Setup keeps going if this card is closed; a reopened card follows the same job.
type Said = { ok: boolean; text: string };
let job: Promise<Said> | null = null;
let lastProgress: LocalAiProgress | null = null;

const gb = (n: number) => `${n >= 10 ? Math.round(n) : n.toFixed(1)} GB`;

export function OfflineAiCard({ compact = false }: { compact?: boolean }) {
  const [check, setCheck] = useState<LocalAiCheck | null>(null);
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(!!job);
  const [progress, setProgress] = useState<LocalAiProgress | null>(
    lastProgress,
  );
  const [said, setSaid] = useState<Said | null>(null);

  const finish = async (r: Said) => {
    setSaid(r);
    setBusy(false);
    setProgress(null);
    try {
      setCheck(await api.localAiCheck());
    } catch {
      /* keep the last check */
    }
  };

  useEffect(() => {
    let alive = true;
    void job?.then((r) => {
      if (alive) void finish(r);
    });
    let stop: (() => void) | undefined;
    void on<LocalAiProgress>("izuki://local-ai", (p) => {
      lastProgress = p;
      setProgress(p);
    }).then((s) => (stop = s));
    return () => {
      alive = false;
      stop?.();
    };
  }, []);

  const look = async () => {
    setChecking(true);
    setSaid(null);
    try {
      setCheck(await api.localAiCheck());
    } catch (e) {
      setSaid({ ok: false, text: String(e) });
    } finally {
      setChecking(false);
    }
  };

  const setUp = async () => {
    if (!check?.pick) return;
    const j: Promise<Said> = api.localAiSetup(check.pick.model).then(
      (text) => ({ ok: true, text }),
      (e) => ({ ok: false, text: String(e) }),
    );
    job = j;
    void j.then(() => {
      job = null;
      lastProgress = null;
    });
    setBusy(true);
    setSaid(null);
    await finish(await j);
  };

  const pct =
    progress && progress.total > 0
      ? Math.min(100, Math.round((progress.done / progress.total) * 100))
      : null;
  const ready = !!check?.has_pick;

  return (
    <div
      id={compact ? undefined : "settings-offline-ai"}
      className="izk-offline-ai flex flex-col gap-2.5 rounded-[16px] border border-white/10 bg-white/[0.04] p-3"
    >
      <div className="flex items-start gap-2.5">
        <span className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[10px] border border-white/10 text-izk-teal">
          <WifiOff size={16} strokeWidth={2.2} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold text-izk-ink">
            Offline AI on this PC
          </div>
          <p className="mt-0.5 text-[11.5px] leading-snug text-izk-muted">
            {compact
              ? "No key, no account, and it keeps working without internet."
              : "For when there's no internet. Izuki checks your PC, picks the AI that runs fast and accurately on it, and sets it up. Your online AI and web search still work whenever you're online."}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 pl-[42px]">
        {check && (
          <div
            className="flex flex-wrap gap-1.5 text-[11px] text-izk-muted"
            aria-label="This PC"
          >
            <span className="izk-chip inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-[3px]">
              <MemoryStick size={12} aria-hidden /> {gb(check.pc.ram_gb)} memory
            </span>
            <span className="izk-chip inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-[3px]">
              <Cpu size={12} aria-hidden />{" "}
              {check.pc.vram_gb >= 4.5
                ? `${check.pc.gpu} · ${gb(check.pc.vram_gb)}`
                : "No strong graphics card"}
            </span>
            <span className="izk-chip inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-[3px]">
              <HardDrive size={12} aria-hidden /> {gb(check.pc.free_disk_gb)}{" "}
              free
            </span>
          </div>
        )}

        {check?.pick && (
          <div className="rounded-[12px] border border-izk-teal/25 bg-izk-teal/[0.07] p-2.5">
            <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-izk-ink">
              {ready && (
                <CheckCircle2 size={14} className="text-izk-good" aria-hidden />
              )}
              Best for your PC:{" "}
              <span className="font-mono text-[12px]">{check.pick.model}</span>
            </div>
            <p className="mt-0.5 text-[11px] leading-snug text-izk-muted">
              {check.pick.why}
            </p>
          </div>
        )}

        {check?.problem && (
          <p className="text-[11.5px] leading-snug text-izk-danger">
            {check.problem}
          </p>
        )}

        {busy && (
          <div
            className="flex flex-col gap-1.5"
            role="status"
            aria-live="polite"
          >
            <div className="flex items-center justify-between gap-2 text-[11.5px] text-izk-ink">
              <span className="min-w-0 truncate">
                {progress?.text ?? "Getting ready…"}
              </span>
              {pct !== null && (
                <span className="shrink-0 tabular-nums text-izk-muted">
                  {pct}%
                </span>
              )}
            </div>
            <div className="h-[6px] overflow-hidden rounded-full bg-white/8">
              <div
                className="h-full rounded-full bg-izk-teal transition-[width] duration-300"
                style={{ width: `${pct ?? 4}%` }}
              />
            </div>
            {progress && progress.total > 0 && (
              <span className="text-[10.5px] text-izk-muted">
                {gb(progress.done / 1e9)} of {gb(progress.total / 1e9)}. You can
                keep using Izuki.
              </span>
            )}
          </div>
        )}

        {said && (
          <p
            className={`text-[11.5px] leading-snug ${said.ok ? "text-izk-good" : "text-izk-danger"}`}
          >
            {said.text}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {busy ? (
            <button
              type="button"
              onClick={() => void api.localAiCancel()}
              className="izk-pill izk-no-drag h-[32px] px-3 text-[11.5px]"
            >
              Stop
            </button>
          ) : !check ? (
            <button
              type="button"
              disabled={checking}
              onClick={() => void look()}
              className={`${compact ? "izk-pill h-[32px] px-3 text-[12px]" : "izk-btn-primary h-[34px] px-4 text-[12.5px]"} izk-no-drag inline-flex items-center gap-1.5 disabled:opacity-60`}
            >
              {checking ? (
                <Loader2 size={13} className="animate-spin" aria-hidden />
              ) : (
                <Cpu size={13} aria-hidden />
              )}
              {checking ? "Checking your PC…" : "Check my PC"}
            </button>
          ) : check.pick && !ready ? (
            <>
              <button
                type="button"
                onClick={() => void setUp()}
                className="izk-btn-primary izk-no-drag inline-flex h-[34px] items-center gap-1.5 px-4 text-[12.5px]"
              >
                <Download size={13} aria-hidden /> Set it up (
                {gb(check.pick.size_gb)})
              </button>
              <span className="text-[10.5px] leading-snug text-izk-muted">
                {check.ollama_installed
                  ? "Downloads the model into Ollama."
                  : "Also installs Ollama, the free app that runs it."}
              </span>
            </>
          ) : (
            <button
              type="button"
              disabled={checking}
              onClick={() => void look()}
              className="izk-pill izk-no-drag h-[32px] px-3 text-[11.5px]"
            >
              {checking ? "Checking…" : "Check again"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
