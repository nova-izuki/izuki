import { useEffect, useRef, useState } from "react";
import { AlertCircle, Check, ChevronDown, Copy, Keyboard, MonitorSmartphone, RotateCcw, Volume2 } from "lucide-react";
import { api, emit, EV } from "../lib/ipc";
import { cx } from "./ui";

/** Copy text, with a fallback for webviews where the clipboard API is
 *  blocked or missing. True only when the words really copied. */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall back below */
  }
  try {
    const hold = document.createElement("textarea");
    hold.value = text;
    hold.setAttribute("readonly", "");
    hold.style.position = "fixed";
    hold.style.top = "0";
    hold.style.left = "-9999px";
    hold.style.opacity = "0";
    document.body.appendChild(hold);
    try {
      hold.select();
      hold.setSelectionRange(0, text.length);
      return document.execCommand("copy");
    } finally {
      hold.remove();
    }
  } catch {
    return false;
  }
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState<"idle" | "done" | "fail">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      title={done === "done" ? "Copied" : done === "fail" ? "Couldn't copy — select the text and press Ctrl+C" : label}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        void copyText(text).then((ok) => {
          setDone(ok ? "done" : "fail");
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setDone("idle"), 1600);
        });
      }}
      className={cx("izk-copy-btn rounded p-1 hover:bg-white/10 hover:text-izk-ink", done === "done" ? "text-izk-teal" : done === "fail" ? "text-izk-danger" : "text-izk-muted")}
    >
      {done === "done" ? <Check size={11} /> : done === "fail" ? <AlertCircle size={11} /> : <Copy size={11} />}
      <span className="sr-only" role="status">{done === "done" ? "Copied" : done === "fail" ? "Couldn't copy" : ""}</span>
    </button>
  );
}

/** What you can do with a finished reply: copy it, hear it, put it on your
 *  PC, ask again, or open the More menu (shorter, simpler, more, translate,
 *  save to Notes, share). Plain words, plain feedback, works by keyboard. */
export function ReplyTools({ text, onRetry, onAsk, onDo, onType }: { text: string; onRetry?: () => void; onAsk?: (ask: string) => void; onDo?: () => void; onType?: () => void }) {
  const [copied, setCopied] = useState<"idle" | "done" | "fail">("idle");
  const [more, setMore] = useState(false);
  const [menuUp, setMenuUp] = useState(false);
  const [menuRight, setMenuRight] = useState(false);
  const [saved, setSaved] = useState<{ text: string; ok: boolean } | null>(null);
  const [lang, setLang] = useState<string | null>(null);
  const copyTimer = useRef<number | undefined>(undefined);
  const savedTimer = useRef<number | undefined>(undefined);
  const menu = useRef<HTMLSpanElement>(null);
  const moreBtn = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => () => {
    window.clearTimeout(copyTimer.current);
    window.clearTimeout(savedTimer.current);
  }, []);
  const flash = (next: { text: string; ok: boolean }) => {
    setSaved(next);
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(null), 4000);
  };
  useEffect(() => {
    if (!more) return;
    const away = (e: MouseEvent) => {
      if (!menu.current?.contains(e.target as Node)) setMore(false);
    };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [more]);
  useEffect(() => {
    if (!more) return;
    // Keyboard and screen readers land on the first choice.
    listRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
  }, [more]);
  const closeMenu = (refocus = true) => {
    setMore(false);
    if (refocus) moreBtn.current?.focus();
  };
  const closeLang = () => {
    setLang(null);
    moreBtn.current?.focus();
  };
  const copy = () => {
    void copyText(text).then((ok) => {
      setCopied(ok ? "done" : "fail");
      if (ok) {
        window.clearTimeout(savedTimer.current);
        setSaved(null);
      }
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied("idle"), 1800);
    });
  };
  const ask = (q: string) => {
    if (!onAsk) return;
    closeMenu();
    onAsk(q);
  };
  const saveNote = () => {
    closeMenu();
    void api
      .notesLesson(text)
      .then(() => flash({ text: "Saved to Notes", ok: true }))
      .catch(() => flash({ text: "Couldn't save to Notes — try again in the Izuki app.", ok: false }));
  };
  const share = () => {
    closeMenu();
    const nav = navigator as Navigator & { share?: (d: { text: string }) => Promise<void> };
    if (nav.share) {
      void nav
        .share({ text })
        .then(() => flash({ text: "Shared", ok: true }))
        .catch(() => undefined);
      return;
    }
    void copyText(text).then((ok) =>
      flash(ok ? { text: "Copied to share", ok: true } : { text: "Couldn't copy to share — select the reply and press Ctrl+C.", ok: false })
    );
  };
  const onMenuKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = [...(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])];
    if (!items.length) return;
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu();
    } else if (e.key === "Tab") {
      setMore(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(at + 1 + items.length) % items.length].focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(at - 1 + items.length) % items.length].focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0].focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1].focus();
    }
  };
  const showAsk = !!onAsk;
  const items: Array<{ label: string; run: () => void; ask?: boolean }> = [
    { label: "Make it shorter", ask: true, run: () => ask("Make that shorter.") },
    { label: "Explain it simpler", ask: true, run: () => ask("Explain that more simply, like I'm new to it.") },
    { label: "Tell me more", ask: true, run: () => ask("Tell me more about that.") },
    { label: "Translate reply…", ask: true, run: () => { closeMenu(false); setLang(""); } },
    { label: "Save to Notes", run: saveNote },
    { label: "Share reply", run: share },
  ];
  const btn = "izk-reply-btn izk-no-drag";
  return (
    <div className="izk-reply-tools">
      <div className="izk-reply-row" role="group" aria-label="Reply options">
        <button
          type="button"
          className={cx(btn, copied === "done" && "is-done", copied === "fail" && "is-fail")}
          title={copied === "done" ? "Copied" : copied === "fail" ? "Couldn't copy — select the text and press Ctrl+C" : "Copy this reply"}
          onClick={copy}
        >
          {copied === "done" ? <Check size={12} /> : copied === "fail" ? <AlertCircle size={12} /> : <Copy size={12} />}
          {copied === "done" ? "Copied" : copied === "fail" ? "Couldn't copy" : "Copy"}
        </button>
        <button type="button" className={btn} title="Read this reply out loud" onClick={() => void emit(EV.say, { text, reply: true })}>
          <Volume2 size={12} /> Read aloud
        </button>
        {onType && (
          <button type="button" className={btn} title="Type this reply on your PC, into the app behind Izuki — nothing is sent" onClick={onType}>
            <Keyboard size={12} /> Type on my PC
          </button>
        )}
        {onDo && (
          <button
            type="button"
            className={btn}
            title="Do this on your PC — Izuki carries out this reply and stops before sending, deleting or submitting anything"
            onClick={onDo}
          >
            <MonitorSmartphone size={12} /> Do on my PC
          </button>
        )}
        {onRetry && (
          <button type="button" className={btn} title="Ask again for a different answer" onClick={onRetry}>
            <RotateCcw size={12} /> Try again
          </button>
        )}
        <span ref={menu} className="relative">
          <button
            ref={moreBtn}
            type="button"
            className={cx(btn, more && "is-open")}
            title="More options for this reply"
            aria-haspopup="menu"
            aria-expanded={more}
            onClick={() => {
              const r = moreBtn.current?.getBoundingClientRect();
              setMenuUp(!!r && window.innerHeight - r.bottom < 270);
              setMenuRight(!!r && r.left + 212 > window.innerWidth - 8);
              setMore((v) => !v);
            }}
          >
            More <ChevronDown size={12} className={cx("transition-transform", more && "rotate-180")} />
          </button>
          {more && (
            <div
              ref={listRef}
              role="menu"
              aria-label="More reply options"
              onKeyDown={onMenuKey}
              className={cx(
                "izk-reply-menu absolute z-30 flex w-[200px] flex-col rounded-xl border border-white/12 bg-[#151826] p-1 text-[12px] shadow-xl",
                menuRight ? "right-0" : "left-0",
                menuUp ? "bottom-[calc(100%+6px)]" : "top-[calc(100%+6px)]"
              )}
            >
              {items
                .filter((it) => showAsk || !it.ask)
                .map((it) => (
                  <button key={it.label} type="button" role="menuitem" className="izk-reply-item rounded-lg px-2 py-1.5 text-left text-izk-ink hover:bg-white/10" onClick={() => it.run()}>
                    {it.label}
                  </button>
                ))}
            </div>
          )}
        </span>
      </div>
      {lang !== null && (
        <form
          className="izk-reply-translate"
          onSubmit={(e) => {
            e.preventDefault();
            const into = lang.trim();
            if (!into) return;
            setLang(null);
            onAsk?.(`Translate this reply into ${into}.`);
          }}
        >
          <input
            autoFocus
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                closeLang();
              }
            }}
            placeholder="Language, e.g. Spanish"
            aria-label="Language to translate this reply into"
            className="izk-reply-input"
          />
          <button type="submit" disabled={!lang.trim()} className="izk-reply-btn is-go">
            Translate
          </button>
          <button type="button" className="izk-reply-btn" onClick={closeLang}>
            Cancel
          </button>
        </form>
      )}
      {saved && (
        <span role="status" className={cx("izk-reply-status", !saved.ok && "is-bad")}>
          {saved.text}
        </span>
      )}
    </div>
  );
}
