import { useEffect, useState } from "react";
import { ShieldCheck, Trash2 } from "lucide-react";
import { api } from "../lib/ipc";
import { useIzuki } from "../lib/store";
import type { ApprovalEntry, ApprovalGrant, ApprovalKind, ApprovalScope } from "../lib/types";
import { Row, Section, Segmented } from "./ui";

/** Plain names for the kinds a permission can cover (always-ask kinds can't be granted). */
const KINDS: Array<{ value: ApprovalKind | ""; label: string }> = [
  { value: "", label: "Anything allowed" },
  { value: "send", label: "Send messages and emails" },
  { value: "publish", label: "Post or publish" },
  { value: "share", label: "Share or invite" },
  { value: "submit", label: "Submit forms" },
  { value: "agreement", label: "Accept terms" },
  { value: "delete", label: "Delete to the Recycle Bin" },
  { value: "command", label: "Run commands" },
  { value: "install", label: "Install or uninstall apps" },
  { value: "unsubscribe", label: "Unsubscribe" },
];
const kindName = (k: ApprovalKind | null) => KINDS.find((x) => x.value === (k ?? ""))?.label ?? k ?? "Anything allowed";

const MODES = {
  manual: "Asks before every action that sends, posts, submits, deletes, pays or changes something. Never uses remembered choices.",
  smart: "Does the everyday steps by itself and asks before anything that matters. Tick “Don't ask again” on a card to skip it next time in that app.",
  auto: "Also does the things you allow below without asking: only in the apps, websites or kinds you choose.",
} as const;

function scopeText(g: ApprovalGrant) {
  if (g.scope === "session") return "until Izuki restarts";
  if (g.scope === "until" && g.until) return `until ${new Date(g.until).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" })}`;
  return "always";
}

/** Settings → Izuki's permissions (approvals.rs; docs/APPROVALS.md section 4). */
export function PermissionsCard() {
  const settings = useIzuki((s) => s.settings);
  const patch = useIzuki((s) => s.patchSettings);
  const [grants, setGrants] = useState<ApprovalGrant[]>([]);
  const [history, setHistory] = useState<ApprovalEntry[]>([]);
  const [kind, setKind] = useState<ApprovalKind | "">("send");
  const [where, setWhere] = useState("");
  const [scope, setScope] = useState<"session" | "8" | "always">("session");
  const [error, setError] = useState("");

  const refresh = () => {
    void api.approvalGrants().then(setGrants).catch(() => undefined);
    void api.approvalHistory(30).then(setHistory).catch(() => undefined);
  };
  useEffect(refresh, []);

  const add = () => {
    const w = where.trim();
    if (!kind && !w) {
      setError("Pick what it may do, or name an app or website.");
      return;
    }
    // "node.exe" is a program (matched as "node"), "example.com" a website.
    const program = /\.exe$/i.test(w);
    const site = !program && /[./]/.test(w) ? w : null;
    const app = site ? null : w.replace(/\.exe$/i, "") || null;
    const sc: ApprovalScope = scope === "8" ? "until" : scope;
    void api
      .approvalGrantAdd({ kind: kind || null, app, site, scope: sc, hours: scope === "8" ? 8 : undefined })
      .then(() => {
        setError("");
        setWhere("");
        refresh();
      })
      // Not saved, but allowed for now: the list shows it, the error says why.
      .catch((e) => (setError(String(e)), refresh()));
  };

  const mode = settings.approval_mode ?? "smart";
  return (
    <Section id="settings-permissions" title="Izuki's permissions" group="Screen control" foldable hint="When Izuki stops to ask you before doing something that matters.">
      <Row label="How much to ask" hint={MODES[mode]}>
        <Segmented
          size="sm"
          value={mode}
          onChange={(v) => patch({ approval_mode: v })}
          options={[
            { value: "manual", label: "Manual" },
            { value: "smart", label: "Smart" },
            { value: "auto", label: "Auto-Approve" },
          ]}
        />
      </Row>
      <p className="mt-1 flex items-start gap-1.5 text-[11px] text-izk-muted">
        <ShieldCheck size={13} className="mt-[1px] flex-none text-izk-teal" />
        Always asks, in every mode: payments, passwords and codes, deleting for good, security changes, and handing in school work.
      </p>

      <div className="izk-divider" />
      <p className="text-[12px] font-semibold">Allowed without asking</p>
      {grants.length === 0 ? (
        <p className="mt-1 text-[11px] text-izk-muted">Nothing yet. {mode === "manual" ? "Manual mode asks every time anyway." : "Tick “Don't ask again” on a card, or add one below."}</p>
      ) : (
        <ul className="mt-1 flex flex-col gap-1">
          {grants.map((g) => (
            <li key={g.id} className="flex items-center gap-2 text-[12px]">
              <span className="min-w-0 flex-1">
                {kindName(g.kind)}
                {g.app || g.site ? <> in <b>{g.site || g.app}</b></> : null} <span className="text-izk-muted">· {scopeText(g)}{g.uses ? ` · used ${g.uses}×` : ""}</span>
              </span>
              <button type="button" aria-label="Remove this permission" className="izk-pill p-1.5" onClick={() => void api.approvalRevoke(g.id).then(() => (setError(""), refresh()), (e) => (setError(String(e)), refresh()))}>
                <Trash2 size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {mode === "auto" && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <select aria-label="What Izuki may do" className="izk-field py-1 text-[11.5px]" value={kind} onChange={(e) => setKind(e.target.value as ApprovalKind | "")}>
            {KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
          <input aria-label="App or website" className="izk-field min-w-0 flex-1 px-2 py-1 text-[11.5px]" placeholder="In which app or website (optional)" value={where} onChange={(e) => setWhere(e.target.value)} />
          <select aria-label="For how long" className="izk-field py-1 text-[11.5px]" value={scope} onChange={(e) => setScope(e.target.value as typeof scope)}>
            <option value="session">Until Izuki restarts</option>
            <option value="8">For 8 hours</option>
            <option value="always">Always</option>
          </select>
          <button type="button" className="izk-pill px-2 py-1 text-[11.5px]" onClick={add}>
            Allow
          </button>
        </div>
      )}
      {error && <p role="alert" className="mt-1 text-[11px] text-izk-danger">{error}</p>}
      {grants.length > 0 && (
        <button type="button" className="izk-pill mt-2 px-2 py-1 text-[11.5px]" onClick={() => void api.approvalReset().then(() => (setError(""), refresh()), (e) => (setError(String(e)), refresh()))}>
          Reset all permissions
        </button>
      )}

      <details className="mt-3" onToggle={refresh}>
        <summary className="cursor-pointer text-[11.5px] text-izk-muted">Recent decisions</summary>
        {history.length === 0 ? (
          <p className="mt-1 text-[11px] text-izk-muted">Nothing yet.</p>
        ) : (
          <ul className="mt-1 flex max-h-[180px] flex-col gap-0.5 overflow-auto text-[11px]">
            {history.map((h, i) => (
              <li key={`${h.at}-${i}`} className="flex gap-2">
                <span className="flex-none text-izk-muted">{new Date(h.at).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
                <span className="min-w-0 flex-1 truncate">
                  {h.decision}
                  {h.target ? ` · “${h.target}”` : ""}
                  {h.app || h.site ? ` · ${h.site || h.app}` : ""}
                  {h.by ? ` · ${h.by}` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </details>
    </Section>
  );
}
