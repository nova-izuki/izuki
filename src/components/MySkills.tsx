import { useEffect, useMemo, useState } from "react";
import { Download, Play, Search, Trash2, Undo2, X, ListChecks } from "lucide-react";
import { api, type Skill, type SkillReplay } from "../lib/ipc";
import { timeAgo } from "../lib/chatHistory";
import { TRUST, skillBroken as broken, skillRuns as runs, skillTrusted as trusted } from "../lib/skills";
import { sendChatCommand } from "./VoiceEngine";
import { Section } from "./ui";

/**
 * My Skills (recipes.rs): what Izuki has learned to do on this PC, with its
 * real record (checked successes, failures and where, times you stepped in).
 * Search, fix one step, test, undo, export or delete. Kept on this PC only.
 */

function health(s: Skill): { tone: "good" | "warn" | "new"; text: string; note?: string } {
  if (!runs(s)) return { tone: "new", text: "Taught, not tried yet" };
  if (broken(s)) return { tone: "warn", text: "Needs a look", note: `Went wrong ${s.fail_note}` };
  if (trusted(s)) return { tone: "good", text: `Trusted: worked ${s.wins} of ${runs(s)}` };
  return { tone: "new", text: `Learning: worked ${s.wins} of ${runs(s)}` };
}

/** A no-AI test run in plain words. Doing every step is not proof it worked. */
function replayLine(r: SkillReplay): string {
  const note = r.evidence?.note ?? "";
  const said = note ? note.charAt(0).toUpperCase() + note.slice(1) : "";
  const how = r.modelCalls ? "with one quick AI look" : "with no AI";
  if (r.status === "verified" && r.repaired) return `Worked, and the check passed. “${r.repaired.from}” is called “${r.repaired.to}” now, so Izuki found it with one quick AI look and saved the fix as a new version.`;
  if (r.status === "verified") return "Worked, and the check passed. No AI used.";
  if (r.status === "needs_repair") return `${said}. Fix that step above, save, then press Test again.`;
  if (r.status === "blocked") return `${said || "You said no"}. Nothing after that ran.`;
  // A stop is always the last step listed, so all passed means every step ran.
  const n = r.steps?.length ?? 0;
  const missed = r.checks?.find((c) => !c.passed);
  if (n && r.steps?.every((x) => x.status === "passed")) {
    if (missed) return `Did all ${n} steps ${how}, but the check didn't pass: ${missed.observed}.`;
    return `Did all ${n} steps ${how}. Izuki has nothing to check the result against yet, so it doesn't count as worked.`;
  }
  return said || "It didn't work.";
}

const TONE = {
  good: "bg-[rgba(var(--izk-c),0.14)] text-izk-ink",
  warn: "bg-amber-400/15 text-amber-200",
  new: "bg-white/[0.07] text-izk-muted",
};

export function MySkills() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const [draft, setDraft] = useState<{ task: string; steps: string[] } | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [sure, setSure] = useState(false);

  const load = () => void api.skillsList().then(setSkills, () => {});
  useEffect(() => {
    load();
    // A test run finishes while you're elsewhere: fresh numbers when you're back.
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, []);

  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return skills.filter((s) => words.every((w) => `${s.task} ${s.app} ${s.steps.join(" ")}`.toLowerCase().includes(w)));
  }, [skills, q]);

  const tried = skills.filter((s) => runs(s) > 0);
  const wins = tried.reduce((n, s) => n + s.wins, 0);
  const all = tried.reduce((n, s) => n + runs(s), 0);
  const look = skills.filter((s) => health(s).tone === "warn").length;
  const trustedN = skills.filter(trusted).length;
  const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

  const pick = (s: Skill) => {
    setSaid(null);
    if (open === s.id) return setOpen(null);
    setOpen(s.id);
    setDraft({ task: s.task, steps: [...s.steps] });
  };
  const replace = (s: Skill) => setSkills((list) => list.map((x) => (x.id === s.id ? s : x)));
  const act = async (f: () => Promise<unknown>, ok: string) => {
    try {
      await f();
      if (ok) setSaid(ok);
    } catch (e) {
      setSaid(String(e));
    }
  };

  return (
    <Section
      id="apps-skills"
      className="izk-liquid"
      title="My Skills"
      hint="Learned on this PC. Fix one step, test it, undo or delete."
      right={<ListChecks size={14} className="text-izk-muted" />}
    >
      <div className="mb-3 grid grid-cols-3 gap-2">
        {[
          { n: `${trustedN} of ${skills.length}`, l: `trusted (worked ${TRUST}+ times, checked)`, level: pct(trustedN, skills.length), tone: "good" },
          // A percentage of two runs says nothing: show the count until there are five.
          { n: all >= 5 ? `${Math.round((wins / all) * 100)}%` : all ? `${wins} of ${all}` : "–", l: all ? "checked runs that worked" : "no runs yet", level: pct(wins, all), tone: "good" },
          { n: String(look), l: look === 1 ? "needs a look" : "need a look", level: pct(look, skills.length), tone: "warn" },
        ].map((t) => (
          <div key={t.l} data-tone={t.tone} className="izk-liquid-tile min-w-0 rounded-[14px] border border-white/10 px-3 py-2">
            <span aria-hidden className="izk-liquid-fill" style={{ height: `${t.level}%` }} />
            <div className="relative text-[18px] font-semibold leading-tight text-izk-ink">{t.n}</div>
            <div className="relative truncate text-[10.5px] leading-snug text-izk-muted">{t.l}</div>
          </div>
        ))}
      </div>
      {all > 0 && <p className="-mt-1.5 mb-2 text-[10.5px] leading-snug text-izk-muted">{wins} of {all} checked {all === 1 ? "run" : "runs"} worked.</p>}

      {skills.length === 0 ? (
        <p className="text-[11.5px] leading-snug text-izk-muted">
          No skills yet. Izuki keeps one when it finishes a task and checks that it worked, or when you use Watch me above.
        </p>
      ) : (
        <>
          <label className="relative mb-2 block">
            <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-izk-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search skills"
              aria-label="Search skills"
              className="izk-field izk-field-icon izk-no-drag w-full py-1.5 pl-8 text-[12px]"
            />
          </label>
          <div className="flex flex-col gap-1.5">
            {shown.map((s) => {
              const h = health(s);
              const isOpen = open === s.id && draft;
              return (
                <div key={s.id} className="rounded-[14px] border border-white/10 bg-white/[0.03]">
                  <button type="button" onClick={() => pick(s)} aria-expanded={!!isOpen} className="izk-no-drag flex w-full items-start gap-2 px-3 py-2 text-left">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-semibold text-izk-ink">{s.task}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-izk-muted">
                        <span className={`whitespace-nowrap rounded-full px-2 py-[1px] ${TONE[h.tone]}`}>{h.text}</span>
                        {s.app && <span>{s.app.replace(/\.exe$/i, "")}</span>}
                        {s.at > 0 && <span>· last worked {timeAgo(s.at).toLowerCase()}</span>}
                        {s.version > 1 && <span>· v{s.version}</span>}
                      </div>
                      {h.note && <div className="mt-1 truncate text-[10.5px] leading-snug text-amber-200/80" title={h.note}>{h.note}</div>}
                    </div>
                    <span className="text-[10.5px] text-izk-muted">{s.steps.length} steps</span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/10 px-3 pb-3 pt-2">
                      <input
                        value={draft.task}
                        onChange={(e) => setDraft({ ...draft, task: e.target.value })}
                        aria-label="What you say to start it"
                        className="izk-field izk-no-drag mb-2 w-full py-1.5 text-[12px]"
                      />
                      <ol className="flex flex-col gap-1">
                        {draft.steps.map((step, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span className="w-4 text-right text-[10.5px] text-izk-muted">{i + 1}</span>
                            <input
                              value={step}
                              onChange={(e) => setDraft({ ...draft, steps: draft.steps.map((x, j) => (j === i ? e.target.value : x)) })}
                              aria-label={`Step ${i + 1}`}
                              className="izk-field izk-no-drag flex-1 py-1 text-[11.5px]"
                            />
                            <button
                              type="button"
                              aria-label={`Remove step ${i + 1}`}
                              onClick={() => setDraft({ ...draft, steps: draft.steps.filter((_, j) => j !== i) })}
                              className="izk-no-drag text-izk-muted hover:text-izk-ink"
                            >
                              <X size={13} />
                            </button>
                          </li>
                        ))}
                      </ol>
                      <button type="button" onClick={() => setDraft({ ...draft, steps: [...draft.steps, ""] })} className="izk-no-drag mt-1 pl-5 text-[11px] text-izk-muted underline-offset-2 hover:underline">
                        + Add a step
                      </button>
                      {h.tone === "warn" && (
                        <p className="mt-2 text-[11px] leading-snug text-amber-200/90">Fix just that step above, save, then press Test. The rest stays as it is.</p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void act(async () => {
                              const r = await api.skillReplay(s.id);
                              // A checked repair is saved as a new version: show its steps.
                              const fresh = r.status === "verified" && r.repaired ? (await api.skillsList()).find((x) => x.id === s.id) : undefined;
                              if (fresh) {
                                replace(fresh);
                                setDraft({ task: fresh.task, steps: [...fresh.steps] });
                              }
                              if (r.status !== "unsupported") return setSaid(replayLine(r));
                              await sendChatCommand(s.task);
                              setSaid("Some steps don't name a control, so Izuki is doing this one with the AI.");
                            }, "")
                          }
                          className="izk-btn-primary izk-no-drag inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold"
                        >
                          <Play size={13} /> Test
                        </button>
                        <button
                          type="button"
                          onClick={() => void act(async () => replace(await api.skillEdit(s.id, draft.task, draft.steps)), "Saved as a new version. Press Test to try it.")}
                          className="izk-pill izk-no-drag px-3 py-1.5 text-[12px]"
                        >
                          Save changes
                        </button>
                        {s.older.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              void act(async () => {
                                const r = await api.skillUndo(s.id);
                                replace(r);
                                setDraft({ task: r.task, steps: [...r.steps] });
                              }, "Put back the steps from before.")
                            }
                            className="izk-pill izk-no-drag inline-flex items-center gap-1 px-3 py-1.5 text-[12px]"
                          >
                            <Undo2 size={12} /> Undo last change
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            void act(async () => {
                              await api.skillForget(s.id);
                              setSkills((list) => list.filter((x) => x.id !== s.id));
                              setOpen(null);
                            }, "Deleted.")
                          }
                          aria-label={`Delete ${s.task}`}
                          className="izk-no-drag ml-auto inline-flex items-center gap-1 text-[11.5px] text-izk-muted hover:text-izk-ink"
                        >
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                      <p className="mt-1.5 text-[10.5px] leading-snug text-izk-muted">
                        Test runs it for real in the app you're using, with your usual approvals. Steps that name a control run with no AI. It only counts as worked once Izuki checks the result.
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
            {shown.length === 0 && <p className="text-[11.5px] text-izk-muted">No skill matches “{q}”.</p>}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-[11.5px]">
            <button
              type="button"
              onClick={() => void act(async () => setSaid(`Saved to ${await api.skillsExport()}`), "")}
              className="izk-no-drag inline-flex items-center gap-1 text-izk-muted hover:text-izk-ink"
            >
              <Download size={12} /> Export all
            </button>
            <button
              type="button"
              onClick={() => {
                if (!sure) return setSure(true);
                setSure(false);
                void act(async () => {
                  await api.skillForget(null);
                  setSkills([]);
                }, "Every skill is deleted.");
              }}
              onBlur={() => setSure(false)}
              className="izk-no-drag inline-flex items-center gap-1 text-izk-muted hover:text-izk-ink"
            >
              <Trash2 size={12} /> {sure ? "Sure? Press again to delete all" : "Delete all"}
            </button>
          </div>
        </>
      )}
      {said && (
        <div role="status" className="mt-2 text-[11.5px] text-izk-muted">
          {said}
        </div>
      )}
    </Section>
  );
}
