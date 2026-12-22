import { useEffect, useRef, useState } from "react";
import { api } from "../lib/ipc";

/** "Forget what Recall noted": one click, then an honest note for a few seconds. */
export function ForgetRecallButton({
  label,
  className,
  noteBeside = false,
}: {
  label: string;
  className: string;
  /** Show the note next to the button (Talk tab) instead of as its text (Settings). */
  noteBeside?: boolean;
}) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "failed">("idle");
  const timer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timer.current != null) window.clearTimeout(timer.current);
    },
    []
  );
  const forget = () => {
    if (state === "busy") return;
    setState("busy");
    void api
      .recallForget()
      .then(() => {
        setState("done");
        if (timer.current != null) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setState("idle"), 4000);
      })
      .catch(() => setState("failed"));
  };
  const note =
    state === "done" ? "Forgotten — nothing kept." : state === "failed" ? "Couldn't forget — try again." : "";
  return (
    <>
      {noteBeside && note && (
        <span role="status" className="text-[11px] text-izk-muted">
          {note}
        </span>
      )}
      <button type="button" disabled={state === "busy"} className={className} onClick={forget}>
        {!noteBeside && note ? note : label}
      </button>
    </>
  );
}
