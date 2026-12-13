import { useState } from "react";
import { Eye, X } from "lucide-react";
import { api } from "../lib/ipc";

/**
 * Show me once (watch.rs): do a task while Izuki watches; read the steps it
 * saw, name the task, and save it. Next time Izuki does it the same way.
 */
export function ShowMeOnce() {
  const [stage, setStage] = useState<"idle" | "watching" | "review">("idle");
  const [steps, setSteps] = useState<string[]>([]);
  const [task, setTask] = useState("");
  // The app it was shown in, kept even if that step is removed.
  const [app, setApp] = useState("");
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);

  const start = async () => {
    setSaid(null);
    try {
      await api.watchStart();
      setStage("watching");
    } catch (e) {
      // Still watching from before this card was closed: carry on from there.
      if (/already watching/i.test(String(e))) setStage("watching");
      else setSaid({ ok: false, text: String(e) });
    }
  };
  const done = async () => {
    const seen = await api.watchStop().catch(() => []);
    setSteps(seen);
    setApp(seen.find((s) => s.startsWith("in "))?.slice(3) ?? "");
    setStage("review");
  };
  const save = async () => {
    try {
      await api.watchSave(task, app, steps);
      setSaid({ ok: true, text: `Saved. Next time you ask “${task.trim()}”, Izuki does it this way.` });
      setStage("idle");
      setSteps([]);
      setTask("");
    } catch (e) {
      setSaid({ ok: false, text: String(e) });
    }
  };
  const discard = () => {
    setStage("idle");
    setSteps([]);
  };

  return (
    <div id="apps-show-me" className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-[12.5px] font-semibold text-izk-ink">Show me once</div>
          <div className="mt-0.5 text-[11px] leading-snug text-izk-muted">
            Do a task yourself while Izuki watches. It keeps the buttons you press and what you type in boxes (never a password), you check the steps, and next time it does it for you.
          </div>
        </div>
        {stage === "idle" && (
          <button type="button" onClick={start} className="izk-btn-primary izk-no-drag inline-flex h-[34px] items-center gap-1.5 px-3.5 text-[12px] font-semibold">
            <Eye size={14} /> Watch me
          </button>
        )}
        {stage === "watching" && (
          <button type="button" onClick={done} className="izk-btn-primary izk-no-drag inline-flex h-[34px] items-center gap-1.5 px-3.5 text-[12px] font-semibold">
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" aria-hidden /> Done
          </button>
        )}
      </div>
      {stage === "watching" && (
        <div role="status" className="text-[11.5px] text-izk-muted">
          Izuki is watching. Do the task in its app, then come back here and press Done.
        </div>
      )}
      {stage === "review" && (
        <div className="flex flex-col gap-2 rounded-[14px] border border-white/10 bg-white/[0.04] p-3">
          {steps.length === 0 ? (
            <div className="text-[11.5px] text-izk-muted">Izuki didn't see any steps. Press Watch me and try again.</div>
          ) : (
            <ol className="flex flex-col gap-1">
              {steps.map((s, i) => (
                <li key={i} className="flex items-center gap-2 text-[11.5px] text-izk-ink">
                  <span className="w-4 text-right text-izk-muted">{i + 1}.</span>
                  <span className="min-w-0 flex-1">{s}</span>
                  <button
                    type="button"
                    aria-label={`Remove step ${i + 1}`}
                    onClick={() => setSteps(steps.filter((_, j) => j !== i))}
                    className="izk-no-drag rounded-full p-1 text-izk-muted hover:bg-white/10 hover:text-izk-ink"
                  >
                    <X size={12} />
                  </button>
                </li>
              ))}
            </ol>
          )}
          {steps.some((s) => s.startsWith("then the window says")) && (
            <div className="text-[11px] leading-snug text-izk-muted">
              The last line is how Izuki checks it worked: the window&apos;s name at the end. If that name changes every time, remove it.
            </div>
          )}
          <input
            value={task}
            onChange={(e) => setTask(e.target.value.slice(0, 120))}
            placeholder="What is this task? e.g. “save my shopping list”"
            aria-label="Name this task"
            className="izk-field izk-no-drag py-1.5 text-[12px]"
          />
          <div className="flex gap-2">
            <button type="button" disabled={!task.trim() || !steps.length} onClick={save} className="izk-btn-primary izk-no-drag px-3.5 py-1.5 text-[12px] font-semibold disabled:opacity-40">
              Save
            </button>
            <button type="button" onClick={discard} className="izk-pill izk-no-drag px-3 py-1.5 text-[12px]">
              Throw away
            </button>
          </div>
        </div>
      )}
      {said && <div role="status" className={said.ok ? "text-[11.5px] text-izk-muted" : "text-[11.5px] text-izk-danger"}>{said.text}</div>}
    </div>
  );
}
