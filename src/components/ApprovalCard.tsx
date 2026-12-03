import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Hand, ShieldAlert } from "lucide-react";
import { api, EV, on } from "../lib/ipc";
import type { ApprovalRequest } from "../lib/types";

const KIND_LABEL: Record<string, string> = {
  send: "Send",
  publish: "Post",
  share: "Share",
  submit: "Submit",
  school_submit: "Hand in",
  agreement: "Accept terms",
  delete: "Delete",
  delete_forever: "Delete for good",
  command: "Run a command",
  install: "Change programs",
  unsubscribe: "Unsubscribe",
  purchase: "Payment",
  credential: "Password or code",
  security: "Security change",
};

/**
 * The one place Izuki asks for a yes (approvals.rs, docs/APPROVALS.md).
 * Several waiting requests show one at a time, oldest first, with "1 of 3".
 * The task waits at that exact step; Yes runs only that step and carries on.
 */
export function ApprovalCard() {
  const [all, setAll] = useState<ApprovalRequest[]>([]);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  // The first list is only a starting point: a newer event always wins.
  const heard = useRef(false);

  useEffect(() => {
    let alive = true;
    let off: (() => void) | undefined;
    void api.approvalsList().then((l) => alive && !heard.current && setAll(l)).catch(() => undefined);
    void on<ApprovalRequest[]>(EV.approvals, (l) => {
      heard.current = true;
      if (alive) setAll(Array.isArray(l) ? l : []);
    }).then((stop) => {
      off = stop;
      if (!alive) stop();
    });
    return () => {
      alive = false;
      off?.();
    };
  }, []);

  const waiting = useMemo(() => all.filter((a) => a.state === "waiting").sort((a, b) => a.at - b.at), [all]);
  const at = Math.min(index, Math.max(0, waiting.length - 1));
  const r = waiting[at];

  // A new request starts closed and without "remember".
  useEffect(() => {
    setOpen(false);
    setRemember(false);
  }, [r?.id]);

  // What was answered, for a moment after the card goes.
  useEffect(() => {
    if (!said) return;
    const t = window.setTimeout(() => setSaid(""), 2600);
    return () => window.clearTimeout(t);
  }, [said]);

  const decide = (yes: boolean) => {
    if (!r || busy) return;
    setBusy(true);
    void api
      .approvalAnswer(r.id, yes, yes && remember && r.rememberable)
      .then((text) => setSaid(text))
      .catch((e) => setSaid(String(e)))
      .finally(() => {
        setBusy(false);
        setAll((l) => l.filter((a) => a.id !== r.id));
      });
  };

  const where = r ? [r.app, r.site ? r.site.replace(/^https?:\/\/(www\.)?/, "").split("/")[0] : ""].filter(Boolean).join(" · ") : "";
  const always = r?.tier === "always_ask";
  const longDraft = (r?.draft ?? "").length > 220 || (r?.draft ?? "").split("\n").length > 4;

  return (
    <div data-izk-task className="pointer-events-none fixed bottom-6 right-6 z-[80] flex flex-col items-end gap-2">
      <AnimatePresence>
        {r && (
          <motion.section
            key={r.id}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            data-izk-hit
            role="alertdialog"
            aria-labelledby="izk-approval-title"
            className="izk-approval pointer-events-auto"
            data-always={always ? "true" : undefined}
          >
            <header className="izk-approval-head">
              <span className="izk-approval-icon" aria-hidden>
                {always ? <ShieldAlert size={15} /> : <Hand size={15} />}
              </span>
              <div className="min-w-0 flex-1">
                <b id="izk-approval-title">Izuki needs your yes</b>
                <span>{where || "On your PC"}</span>
              </div>
              {waiting.length > 1 && (
                <div className="izk-approval-pager">
                  <button type="button" data-izk-hit aria-label="Previous request" disabled={at === 0} onClick={() => setIndex(at - 1)}>
                    <ChevronLeft size={13} />
                  </button>
                  <span>
                    {at + 1} of {waiting.length}
                  </span>
                  <button type="button" data-izk-hit aria-label="Next request" disabled={at >= waiting.length - 1} onClick={() => setIndex(at + 1)}>
                    <ChevronRight size={13} />
                  </button>
                </div>
              )}
            </header>

            <div className="izk-approval-body">
              <p className="izk-approval-what">
                <span className="izk-approval-kind">{KIND_LABEL[r.kind] ?? "Action"}</span>
                {r.target ? <>“{r.target}”</> : null}
              </p>
              {r.draft && (
                <div className="izk-approval-draft" data-open={open ? "true" : undefined}>
                  <span className="izk-approval-label">What I prepared</span>
                  <pre>{r.draft}</pre>
                </div>
              )}
              {r.consequence && <p className="izk-approval-then">{r.consequence}</p>}
              {always && <p className="izk-approval-note">This kind always asks. It can't be switched off.</p>}
              {r.rememberable && (
                <label className="izk-approval-remember">
                  <input type="checkbox" data-izk-hit checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                  Don't ask again for this in {r.site ? "this website" : r.app || "this app"}
                </label>
              )}
            </div>

            <div className="izk-approval-actions">
              {r.draft && longDraft && (
                <button type="button" data-izk-hit className="izk-task-button" onClick={() => setOpen((o) => !o)}>
                  {open ? "Show less" : "Review all"}
                </button>
              )}
              <span className="flex-1" />
              <button type="button" data-izk-hit className="izk-task-button danger" disabled={busy} onClick={() => decide(false)}>
                No, cancel
              </button>
              <button type="button" data-izk-hit className="izk-task-button primary" disabled={busy} onClick={() => decide(true)}>
                {r.yes || "Yes, continue"}
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {said && (
          <motion.div
            key="said"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="izk-approval-said"
            role="status"
          >
            {said}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
