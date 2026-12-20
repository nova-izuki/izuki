import { useEffect, useState } from "react";
import { HardDrive, Loader2, Sparkles, Trash2 } from "lucide-react";
import { Row, Section, Toggle } from "./ui";
import { useIzuki } from "../lib/store";
import { api, IS_TAURI } from "../lib/ipc";

const mb = (n: number) => (n >= 1024 ? `${(n / 1024).toFixed(1)} GB` : `${n} MB`);

/**
 * Free up space, at the top of the Files tab: how full C: is, one tap to clear
 * what's provably safe (old temp files, crash reports, old caches: storage.rs
 * `clear_safe`), the Recycle Bin (asked first), and one switch that keeps it
 * clean by itself. Never the owner's own files.
 */
export function SpaceCard() {
  const settings = useIzuki((s) => s.settings);
  const patch = useIzuki((s) => s.patchSettings);
  const [space, setSpace] = useState<{ free_gb: number; total_gb: number; safe_mb: number } | null>(null);
  const [bin, setBin] = useState<[number, number] | null>(null);
  const [busy, setBusy] = useState<"" | "clean" | "bin">("");
  const [said, setSaid] = useState("");

  const read = () => {
    void api.spaceOverview().then(setSpace).catch(() => undefined);
    void api.recycleBinInfo().then(setBin).catch(() => undefined);
  };
  useEffect(read, []);

  const clean = async () => {
    setBusy("clean");
    setSaid(await api.spaceClean().catch((e) => String(e)));
    setBusy("");
    read();
  };
  const emptyBin = async () => {
    // The size right now, not when the card opened.
    const [items, size] = (await api.recycleBinInfo().catch(() => bin)) ?? [0, 0];
    if (!items) return setSaid("The Recycle Bin is already empty.");
    if (!window.confirm(`Empty the Recycle Bin for good? ${items} item${items === 1 ? "" : "s"} (${mb(size)}) can't be restored after this.`)) return;
    setBusy("bin");
    setSaid(await api.recycleBinEmpty().catch((e) => String(e)));
    setBusy("");
    read();
  };

  const auto = settings.tidy_recycle_auto && settings.tidy_dupes_auto;
  const used = space && space.total_gb > 0 ? 1 - space.free_gb / space.total_gb : 0;
  const tight = !!space && space.total_gb > 0 && (space.free_gb < 5 || used > 0.92);
  const btn = "izk-pill izk-no-drag flex h-[30px] items-center gap-1.5 px-3 text-[11.5px] disabled:opacity-40";

  return (
    <Section title="Free up space" hint="Clears what's safe to lose. Your own files are never deleted.">
      <div className="flex flex-col gap-2.5 text-[12px] leading-snug text-izk-muted">
        {space && space.total_gb > 0 && (
          <div>
            <div className="mb-1 flex items-center gap-1.5 text-izk-ink">
              <HardDrive size={13} strokeWidth={2.3} />
              C: has <b>{space.free_gb.toFixed(1)} GB</b> free of {space.total_gb.toFixed(0)} GB
              {tight && <span className="text-izk-danger"> · nearly full</span>}
            </div>
            <div className="izk-inset h-1.5 overflow-hidden rounded-full" role="meter" aria-label="C: drive used" aria-valuenow={Math.round(used * 100)} aria-valuemin={0} aria-valuemax={100}>
              <div className={"h-full rounded-full " + (tight ? "bg-izk-danger" : "bg-izk-teal")} style={{ width: `${Math.round(used * 100)}%` }} />
            </div>
            <div className="mt-1 text-[11px]">
              {space.safe_mb > 0 ? `About ${mb(space.safe_mb)} of old temp files can go, plus crash reports and old caches.` : "No old temp files right now."}
              {bin && bin[0] > 0 ? ` Recycle Bin: ${bin[0]} item${bin[0] === 1 ? "" : "s"} (${mb(bin[1])}).` : ""}
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => void clean()} disabled={!IS_TAURI || busy !== ""} className={btn}>
            {busy === "clean" ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} strokeWidth={2.4} />}
            Free up space
          </button>
          <button type="button" onClick={() => void emptyBin()} disabled={!IS_TAURI || busy !== "" || !bin?.[0]} className={btn}>
            {busy === "bin" ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} strokeWidth={2.4} />}
            Empty Recycle Bin
          </button>
        </div>
        {said && <div className="text-[11.5px] text-izk-ink" role="status">{said}</div>}
        <Row
          label="Keep it clean by itself"
          hint="Once a day: extra copies of downloads go to the Recycle Bin, things in the Recycle Bin for 30 days are deleted, and when C: is nearly full, old temp files are cleared. You'll hear how much came back."
        >
          <Toggle checked={auto} label="Keep it clean by itself" onChange={(v) => patch({ tidy_recycle_auto: v, tidy_dupes_auto: v })} />
        </Row>
      </div>
    </Section>
  );
}
