import { useRef, useState } from "react";
import { BookOpen, Check, Loader2, Square, CheckSquare } from "lucide-react";
import { api, type SemesterBook } from "../lib/ipc";
import { Section, Toggle } from "./ui";

/**
 * Save my books (semester.rs + bookcapture.rs): anytime, and again later,
 * find every textbook and lab on the course pages, tick the ones to keep,
 * and Izuki saves them to Notes one after another, asking before each one
 * unless told "yes to all". It works in its own browser: the PC stays yours.
 */
type Row = SemesterBook & { pick: boolean; result?: { ok: boolean; text: string } };
type Answer = "yes" | "skip" | "all";

export function SaveSemester() {
  const [books, setBooks] = useState<Row[] | null>(null);
  const [finding, setFinding] = useState(false);
  const [ask, setAsk] = useState(true);
  const [running, setRunning] = useState(false);
  const [now, setNow] = useState<{ book: Row; waiting: boolean } | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const answer = useRef<((a: Answer) => void) | null>(null);
  const stopped = useRef(false);

  const find = async () => {
    setFinding(true);
    setSaid(null);
    try {
      const found = await api.semesterFind();
      setBooks(found.map((b) => ({ ...b, pick: b.sure })));
      if (!found.length) setSaid("No textbooks or labs on this page or its courses. Open your course list (or one course) in the Izuki browser, then try again.");
    } catch (e) {
      setSaid(String(e));
    } finally {
      setFinding(false);
    }
  };

  const saveAll = async () => {
    if (!books) return;
    setRunning(true);
    stopped.current = false;
    let askEach = ask;
    const list = [...books];
    for (let i = 0; i < list.length; i++) {
      const book = list[i];
      if (!book.pick || stopped.current) continue;
      if (askEach) {
        const a = await new Promise<Answer>((resolve) => {
          answer.current = resolve;
          setNow({ book, waiting: true });
        });
        if (stopped.current) break;
        if (a === "skip") {
          list[i] = { ...book, result: { ok: true, text: "Skipped." } };
          setBooks([...list]);
          continue;
        }
        if (a === "all") askEach = false;
      }
      setNow({ book, waiting: false });
      try {
        list[i] = { ...book, result: { ok: true, text: await api.bookSave(book.url) } };
      } catch (e) {
        list[i] = { ...book, result: { ok: false, text: String(e) } };
      }
      setBooks([...list]);
    }
    setNow(null);
    setRunning(false);
    setSaid(stopped.current ? "Stopped. Everything saved so far is in your Notes." : "All done. Your books are in Notes, chapter by chapter.");
  };

  // One capture at a time: everything else waits (and Stop shows) until it ends.
  const saveOpen = async () => {
    setRunning(true);
    stopped.current = false;
    setSaid(null);
    try {
      setSaid(await api.bookSave(null));
    } catch (e) {
      setSaid(String(e));
    } finally {
      setRunning(false);
    }
  };

  const stop = () => {
    stopped.current = true;
    answer.current?.("skip");
    void api.bookStop();
  };

  const picked = books?.filter((b) => b.pick).length ?? 0;
  return (
    <Section
      id="notes-semester"
      title="Save my books"
      hint="Anytime in the semester: Izuki finds every textbook and lab on your course pages and saves them to Notes, word for word, chapter by chapter. Run it again whenever you like; only new pages are added, never duplicates. Izuki reads what each link is for (its words, its section, its row), not just its address: anything that looks like a quiz, test or assignment is never opened, and anything unclear is left unticked for you to decide."
      right={<BookOpen size={14} className="text-izk-muted" />}
    >
      <ol className="mb-3 flex list-decimal flex-col gap-1 pl-5 text-[11.5px] leading-snug text-izk-muted">
        <li>
          <button type="button" onClick={() => void api.browserShow()} className="izk-no-drag font-semibold text-izk-ink underline decoration-white/30 underline-offset-2">
            Open the Izuki browser
          </button>
          , go to Blackboard (or your school's site) and sign in once. Izuki never types passwords.
        </li>
        <li>Open your course list there, then come back and press Find my books.</li>
        <li>Untick what you don't want and press Save. Keep using your PC; leave the Izuki browser alone while it saves.</li>
      </ol>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={finding || running} onClick={find} className="izk-btn-primary izk-no-drag inline-flex h-[34px] items-center gap-1.5 px-3.5 text-[12px] font-semibold disabled:opacity-50">
          {finding ? <Loader2 size={14} className="animate-spin" /> : <BookOpen size={14} />} {finding ? "Looking in your courses…" : "Find my books"}
        </button>
        {running ? (
          <button type="button" onClick={stop} className="izk-pill izk-no-drag inline-flex items-center gap-1.5 px-3 py-1.5 text-[11.5px]">
            <Loader2 size={13} className="animate-spin" /> Saving… Stop
          </button>
        ) : (
          <button type="button" disabled={finding} onClick={saveOpen} className="izk-pill izk-no-drag px-3 py-1.5 text-[11.5px] disabled:opacity-50">
            Save the book open now
          </button>
        )}
      </div>

      {books && books.length > 0 && (
        <div className="mt-3 flex flex-col gap-1.5">
          {books.map((b, i) => (
            <div key={b.url} className="flex items-start gap-2 rounded-[12px] border border-white/10 bg-white/[0.03] px-2.5 py-2">
              <button
                type="button"
                disabled={running}
                aria-label={b.pick ? `Don't save ${b.name}` : `Save ${b.name}`}
                onClick={() => setBooks(books.map((x, j) => (j === i ? { ...x, pick: !x.pick } : x)))}
                className="izk-no-drag mt-[1px] text-izk-ink disabled:opacity-50"
              >
                {b.pick ? <CheckSquare size={15} /> : <Square size={15} className="text-izk-muted" />}
              </button>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12px] font-semibold text-izk-ink">{b.name}</div>
                <div className="truncate text-[10.5px] text-izk-muted">{b.course || new URL(b.url).hostname}</div>
                {!b.sure && <div className="mt-0.5 text-[10.5px] text-amber-200/90">Not sure this is a book ({b.why}). Tick it only if it is.</div>}
                {b.result && <div className={b.result.ok ? "mt-0.5 text-[10.5px] text-izk-muted" : "mt-0.5 text-[10.5px] text-izk-danger"}>{b.result.text}</div>}
              </div>
              {now?.book.url === b.url && !now.waiting && <Loader2 size={14} className="mt-[2px] animate-spin text-izk-muted" />}
              {b.result?.ok && b.result.text !== "Skipped." && <Check size={14} className="mt-[2px] text-izk-muted" />}
            </div>
          ))}
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-[11.5px] text-izk-muted">
              <Toggle checked={ask} onChange={setAsk} /> Ask me before each book
            </label>
            {!running ? (
              <button type="button" disabled={!picked} onClick={saveAll} className="izk-btn-primary izk-no-drag ml-auto px-3.5 py-1.5 text-[12px] font-semibold disabled:opacity-40">
                Save {picked} {picked === 1 ? "book" : "books"}
              </button>
            ) : (
              <button type="button" onClick={stop} className="izk-pill izk-no-drag ml-auto px-3 py-1.5 text-[12px]">
                Stop
              </button>
            )}
          </div>
        </div>
      )}

      {now?.waiting && (
        <div role="alertdialog" aria-label="Save this book?" className="mt-3 rounded-[14px] border border-white/15 bg-white/[0.06] p-3">
          <div className="text-[12.5px] text-izk-ink">
            Next: <b>{now.book.name}</b>
            {now.book.course ? ` (${now.book.course})` : ""}. Save it?
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["yes", "skip", "all"] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => answer.current?.(a)}
                className={a === "yes" ? "izk-btn-primary izk-no-drag px-3 py-1.5 text-[12px] font-semibold" : "izk-pill izk-no-drag px-3 py-1.5 text-[12px]"}
              >
                {a === "yes" ? "Yes" : a === "skip" ? "Skip" : "Yes to all"}
              </button>
            ))}
          </div>
        </div>
      )}

      {said && (
        <div role="status" className="mt-2 text-[11.5px] leading-snug text-izk-muted">
          {said} If a book saved only a page or two, open its first chapter in the Izuki browser and press Save the book open now.
        </div>
      )}
    </Section>
  );
}
