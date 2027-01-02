import { useEffect, useRef, useState } from "react";
import { api } from "../lib/ipc";

/** Clear only the locally recorded Recall window titles, not browser history. */
export function ForgetRecallButton({
  label,
  className,
  noteBeside = false,
}: {
  label: string;
  className: string;
  /** Show status beside the button in Talk. */
  noteBeside?: boolean;
}) {
  const [state, setState] = useState<"idle" | "confirm" | "busy" | "done" | "failed">("idle");
  const busy = useRef(false);
  const mounted = useRef(false);
  const until = useRef(0);
  const timer = useRef<number | null>(null);
  const clearTimer = () => {
    if (timer.current != null) window.clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; clearTimer(); };
  }, []);
  const cancel = () => {
    until.current = 0;
    clearTimer();
    setState("idle");
  };
  useEffect(() => {
    if (state !== "confirm") return;
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") cancel(); };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [state]);
  const ask = () => {
    if (busy.current) return;
    if (state === "confirm") { cancel(); return; }
    clearTimer();
    until.current = Date.now() + 10000;
    setState("confirm");
    timer.current = window.setTimeout(cancel, 10000);
  };
  const forget = () => {
    if (busy.current || state !== "confirm" || Date.now() >= until.current) return;
    busy.current = true;
    until.current = 0;
    clearTimer();
    setState("busy");
    void api.recallForget().then(() => {
      if (!mounted.current) return;
      setState("done");
      timer.current = window.setTimeout(() => setState("idle"), 4000);
    }).catch(() => {
      if (mounted.current) setState("failed");
    }).finally(() => { busy.current = false; });
  };
  const note = state === "done" ? "Recall history cleared." :
    state === "failed" ? "Couldn't clear Recall history — it may still be stored. Try again." : "";
  return (
    <div className={noteBeside ? "flex max-w-full flex-wrap items-center justify-end gap-2" : "max-w-full"}>
      {note && <span role="status" className="text-[11px] text-izk-muted">{note}</span>}
      <button type="button" disabled={state === "busy"} aria-expanded={state === "confirm"} className={className} onClick={ask}>
        {label}
      </button>
      {state === "confirm" && (
        <div className="w-full rounded-xl border border-izk-line bg-white/[.04] p-2 text-[11px] leading-relaxed">
          <p>Delete the window titles saved by Recall on this PC? This cannot be undone. Your chats, browser history and screen-time totals are not changed. If Recall is on, it may note new windows.</p>
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={cancel} className="izk-pill izk-no-drag px-2.5 py-1">Cancel</button>
            <button type="button" onClick={forget} className="izk-pill izk-no-drag px-2.5 py-1 text-izk-danger">Clear Recall history</button>
          </div>
        </div>
      )}
    </div>
  );
}
