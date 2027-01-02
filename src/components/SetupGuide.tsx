import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { motion } from "motion/react";
import { Brain, Cloud, CheckCircle2, CodeXml, ExternalLink, Globe, HeartHandshake, Link2, Loader2, Mic, Palette, Plug, Smartphone, AudioLines, Tv, Workflow, X, Compass, Settings2 } from "lucide-react";
import { cx } from "./ui";
import { useIzuki } from "../lib/store";
import { applyKey, checkConfiguredConnections, configuredProviderCandidates, getKey, isRetiredProvider, providerLabel, providerConnectionState, providerChecksVersion, subscribeProviderChecks, verifiedProviderCount } from "../lib/setup";
import { api } from "../lib/ipc";
import { OfflineAiCard } from "./OfflineAiCard";

/**
 * "Smart Connect" (Get Izuki connected) — everything Izuki can hook into, on one screen,
 * each a big button. Getting a key is: tap, copy it on the page that opens,
 * come back — KeyCatcher.tsx picks it up and puts it in the right place.
 * Nothing to find, nothing to paste (though pasting works too).
 */
export function SetupGuide({ onClose }: { onClose: () => void }) {
  const settings = useIzuki((s) => s.settings);
  const setTab = useIzuki((s) => s.setTab);
  const [paste, setPaste] = useState("");
  const [pasting, setPasting] = useState(false);
  const [pasteMsg, setPasteMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Check results live in the same session as clipboard and Settings tests.
  useSyncExternalStore(subscribeProviderChecks, providerChecksVersion, providerChecksVersion);
  const activeProvider = settings.providers.find((p) => p.id === settings.active_provider);
  const brainName = activeProvider ? providerLabel(activeProvider) : "";
  const retiredActive = isRetiredProvider(settings.active_provider);
  const brain = providerConnectionState(activeProvider).stage === "ready";
  const candidates = configuredProviderCandidates(settings);
  const checkedCount = verifiedProviderCount(settings);
  const [checkingConnections, setCheckingConnections] = useState(false);
  const checkingAny = checkingConnections || candidates.some(p => providerConnectionState(p).stage === "checking");
  const checkConnections = async () => {
    setCheckingConnections(true);
    try { await checkConfiguredConnections(); }
    finally { setCheckingConnections(false); }
  };
  const apps = !!settings.composio_api_key.trim();
  const flows = (settings.n8n_hooks ?? []).filter((h) => h.name && h.url).length;
  const patch = useIzuki((s) => s.patchSettings);
  const [ext, setExt] = useState(false);
  useEffect(() => {
    void api.extStatus().then(setExt).catch(() => undefined);
  }, []);
  // Esc (or the remote's Back) goes back, like everywhere else.
  useEffect(() => {
    const back = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", back);
    return () => window.removeEventListener("keydown", back);
  }, [onClose]);
  /** Open the right tab and land on the exact setting. */
  const go = (tab: Parameters<typeof setTab>[0], id?: string) => {
    setTab(tab);
    onClose();
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 350);
  };
  const handsFree = settings.voice_wake_enabled;
  /** Someone's voice is enrolled, so "Hey Nova" only answers them. */
  const knowsVoices = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem("izuki.wake-speakers.v1") || "null");
      return !!saved?.enabled && Array.isArray(saved?.profiles) && saved.profiles.length > 0;
    } catch {
      return false;
    }
  })();
  /** A project folder has been picked for the coding agent. */
  const codes = (() => {
    try {
      return !!localStorage.getItem("izk.coding.project");
    } catch {
      return false;
    }
  })();
  const tv = !!settings.tv_host || settings.linked_devices.some((d) => d.kind === "tv");
  const linked = settings.linked_devices.length > 0;
  const steps = [brain, checkedCount > 1, true, apps, handsFree, knowsVoices, codes, tv, linked, ext, settings.buddy_speaks, flows > 0];
  const doneCount = steps.filter(Boolean).length;

  // Pasted instead: the same recognising as the clipboard, via the backend.
  const usePasted = async () => {
    const text = paste.trim();
    if (!text) return;
    setPasting(true);
    setPasteMsg(null);
    try {
      const found = await api.recogniseKey(text);
      setPasteMsg(found ? await applyKey(found) : { ok: false, text: "That doesn't look like a key I know — copy the whole key and try again." });
      if (found) setPaste("");
    } finally {
      setPasting(false);
    }
  };

  /** Everything after the AI: optional, one tap each. */
  const others = (
    <>
          {brain && (
            <Step
              icon={<Brain size={16} />}
              title="A spare brain"
              done={checkedCount > 1}
              doneText={checkedCount + " connections checked. Switching follows your chosen routing mode."}
              text="A spare connection may help if your selected AI cannot answer. Each service has its own plan and limits."
            >
              <button type="button" onClick={() => getKey("groq")} className="izk-pill inline-flex h-[30px] items-center gap-1.5 px-3 text-[11.5px]">
                <ExternalLink size={13} /> {checkedCount > 1 ? "Add another" : "Get a Groq key"}
              </button>
            </Step>
          )}

          <Step
            icon={<AudioLines size={16} />}
            title="A voice"
            done
            doneText="A natural voice is on — nothing to do"
            text="Pick who Izuki is: 30+ characters and accents."
          >
            <button type="button" onClick={() => go("draw", "talk-card")} className="izk-pill h-[30px] px-3 text-[11.5px]">
              Pick a character
            </button>
          </Step>

          <Step
            icon={<Mic size={16} />}
            title="Talk hands-free"
            done={handsFree}
            doneText="On — just say “Hey Nova”"
            text="Say “Hey Nova” from across the room — or hold a key to talk if you prefer."
          >
            {handsFree ? (
              <button type="button" onClick={() => go("draw", "talk-card")} className="izk-pill h-[30px] px-3 text-[11.5px]">
                Change how I start
              </button>
            ) : (
              <button type="button" onClick={() => patch({ voice_wake_enabled: true })} className="izk-btn-primary inline-flex h-[34px] items-center gap-1.5 px-4 text-[12.5px]">
                <Mic size={13} /> Turn on “Hey Nova”
              </button>
            )}
          </Step>

          <Step
            icon={<Plug size={16} />}
            title="Your apps"
            done={apps}
            doneText="Connected — tap an app to sign in"
            text="Gmail, Calendar, Drive, Slack, Notion, socials and hundreds more. Sign up at Composio (free), open Settings → API Keys and copy yours."
          >
            {apps ? (
              <button type="button" onClick={() => go("apps")} className="izk-pill h-[30px] px-3 text-[11.5px]">
                Sign in to apps
              </button>
            ) : (
              <button type="button" onClick={() => getKey("composio")} className="izk-btn-primary inline-flex h-[34px] items-center gap-1.5 px-4 text-[12.5px]">
                <ExternalLink size={13} /> Connect my apps
              </button>
            )}
          </Step>

          <Step
            icon={<Smartphone size={16} />}
            title="Your phone"
            text="Call Izuki from your phone, or add the free phone app to your home screen."
          >
            <button type="button" onClick={() => go("settings", "settings-phone")} className="izk-pill h-[30px] px-3 text-[11.5px]">
              Set up my phone
            </button>
          </Step>

          <Step
            icon={<Tv size={16} />}
            title="Your TV"
            done={tv}
            doneText="Connected — “open Netflix on the TV”"
            text="Roku, Samsung and LG over your Wi-Fi with nothing to install — or the Izuki app on Android TV, Google TV and Fire TV for full control."
          >
            <button type="button" onClick={() => go("settings", "settings-tv")} className="izk-pill h-[30px] px-3 text-[11.5px]">
              Set up my TV
            </button>
          </Step>

          <Step
            icon={<CodeXml size={16} />}
            title="Let Izuki write code for you"
            done={codes}
            doneText="Ready — ask in Chat with Code on, and watch the to-do list fill in"
            text="Give it a job in your own project and it gets on with it: reads the code, makes the changes, runs your real tests, fixes what fails and reviews its own work. It works in a copy on its own branch, so your files only change when you press Apply."
          >
            <button type="button" onClick={() => go("chat")} className="izk-pill h-[30px] px-3 text-[11.5px]">
              {codes ? "Open Chat" : "Try it in Chat"}
            </button>
          </Step>

          <Step
            icon={<Mic size={16} />}
            title="Only answer your voice"
            done={knowsVoices}
            doneText="Enrolled — the TV and other people won't wake it"
            text="Say a phrase three times and “Hey Nova” stops answering the TV, a video, or anyone walking past. You can add other people too. The talk key always works."
          >
            <button type="button" onClick={() => go("settings")} className="izk-pill h-[30px] px-3 text-[11.5px]">
              {knowsVoices ? "Manage voices" : "Teach it my voice"}
            </button>
          </Step>

          <Step
            icon={<Link2 size={16} />}
            title="One setup for phone & TV"
            done={linked}
            doneText={`${settings.linked_devices.length} device${settings.linked_devices.length === 1 ? "" : "s"} linked — they work even with this PC off`}
            text="Link your phone or TV once and it copies your AI, apps and memories."
          >
            {settings.lan_link ? (
              <button type="button" onClick={() => go("settings", "settings-tv")} className="izk-pill h-[30px] px-3 text-[11.5px]">
                See linked devices
              </button>
            ) : (
              <button type="button" onClick={() => { patch({ lan_link: true }); go("settings", "settings-tv"); }} className="izk-pill h-[30px] px-3 text-[11.5px]">
                Let them link
              </button>
            )}
          </Step>

          <Step
            icon={<Globe size={16} />}
            title="Browser extension"
            done={ext}
            doneText="Connected — clicks on web pages never miss"
            text="Lets Izuki see web pages exactly — every link and button — for Chrome and Edge."
          >
            <button type="button" onClick={() => go("settings", "settings-extension")} className="izk-pill h-[30px] px-3 text-[11.5px]">
              {ext ? "See it" : "Add it"}
            </button>
          </Step>

          <Step
            icon={<HeartHandshake size={16} />}
            title="Buddy mode"
            done={settings.buddy_speaks}
            doneText="On — I'll speak up about what matters"
            text="Izuki tells you about important emails, meetings, low battery and more — by itself."
          >
            <button type="button" onClick={() => patch({ buddy_speaks: !settings.buddy_speaks })} className="izk-pill h-[30px] px-3 text-[11.5px]">
              {settings.buddy_speaks ? "Turn off" : "Turn on"}
            </button>
          </Step>

          <Step icon={<Palette size={16} />} title="Make it yours" text="Pick the app's colours and your orb — water, stardust, a friendly face…">
            <button type="button" onClick={() => go("settings", "settings-theme")} className="izk-pill h-[30px] px-3 text-[11.5px]">
              Colours
            </button>
            <button type="button" onClick={() => go("settings", "settings-look")} className="izk-pill h-[30px] px-3 text-[11.5px]">
              Orb
            </button>
          </Step>

          <Step
            icon={<Workflow size={16} />}
            title="Automations (n8n)"
            done={flows > 0}
            doneText={`${flows} workflow${flows === 1 ? "" : "s"} ready — Izuki picks the right one`}
            text="Already use n8n? Import all your workflows at once — then just ask."
          >
            <button type="button" onClick={() => go("apps")} className="izk-pill h-[30px] px-3 text-[11.5px]">
              {flows ? "Manage" : "Import"}
            </button>
          </Step>

          <Step icon={<Compass size={16} />} title="Take the tour" text="A one-minute look at everything Izuki can do.">
            <button type="button" onClick={() => { onClose(); useIzuki.getState().setTourOpen?.(true); }} className="izk-pill h-[30px] px-3 text-[11.5px]">
              Show me around
            </button>
          </Step>

          <p className="px-1 pt-1 text-[11px] leading-snug text-izk-muted">
            Weather, web search, reading pages and your files work already — no keys needed.
          </p>

    </>
  );
  const pasteBox = (
          <div className="mt-1 rounded-[14px] border border-white/8 bg-white/4 p-2.5">
            <span className="mb-1.5 block text-[11px] font-semibold text-izk-muted">Or paste any key here</span>
            <div className="flex gap-1.5">
              <input
                value={paste}
                onChange={(e) => setPaste(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && void usePasted()}
                type="password"
                placeholder="Gemini, Groq, Composio, OpenRouter, Grok…"
                spellCheck={false}
                autoComplete="off"
                className="izk-field h-[32px] min-w-0 flex-1 py-0 text-[12px]"
              />
              <button type="button" disabled={pasting || !paste.trim()} onClick={() => void usePasted()} className="izk-pill h-[32px] px-3 text-[11.5px] disabled:opacity-40">
                {pasting ? <Loader2 size={12} className="animate-spin" /> : "Use"}
              </button>
            </div>
            {pasteMsg && (
              <p className={cx("mt-1.5 text-[11px] leading-snug", pasteMsg.ok ? "text-izk-good" : "text-izk-danger")}>{pasteMsg.text}</p>
            )}
          </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      // The dim edge around the card still moves the window, like the title bar.
      data-tauri-drag-region
      className="absolute inset-0 z-[60] flex flex-col rounded-[inherit] bg-black/60 p-4 backdrop-blur-md"
    >
      <div className="izk-no-drag izk-setup-sheet relative mx-auto flex min-h-0 max-h-full w-full max-w-[520px] flex-col overflow-hidden rounded-[22px] border border-white/12 bg-[#11131f]/95 shadow-[0_24px_70px_rgba(0,0,0,0.6)]">
        <div className="flex items-start gap-3 border-b border-white/8 p-4">
          <span className="izk-setup-mark flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[13px] bg-white/[0.08] ring-1 ring-white/10">
            <Settings2 size={18} className="relative z-10 text-izk-ink" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="mb-0.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-izk-muted">Smart Connect</div>
            <h2 className="text-[16px] font-bold text-izk-ink">{brain ? "Get Izuki connected" : "How should Izuki think?"}</h2>
            <p className="mt-0.5 text-[11.5px] leading-snug text-izk-muted">
              Choose an AI connection, then check it. The app is free; providers have their own plans and limits. A copied key can be saved and checked for you.
            </p>
            {brain && <div className="mt-2 flex items-center gap-2">
              <div className="izk-setup-progress h-[6px] flex-1 overflow-hidden rounded-full bg-white/8">
                <div className="izk-setup-progress-fill h-full rounded-full bg-izk-violet transition-all" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
              </div>
              <span className="shrink-0 text-[10.5px] font-semibold text-izk-muted">{doneCount} of {steps.length} ready</span>
            </div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/6 text-izk-muted hover:text-izk-ink"
          >
            <X size={14} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3">
          {(candidates.length > 0 || (activeProvider && !retiredActive)) && (
            <section aria-label="AI connection status" className="rounded-[16px] border border-white/10 bg-white/[0.04] p-3">
              <div className="flex items-center justify-between gap-2">
                <b className="text-[13px] text-izk-ink">AI connections</b>
                <span className="text-[11px] text-izk-muted">{checkedCount} of {candidates.length} checked</span>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-izk-muted">
                A check tests a saved connection, not an AI reply or future availability.
              </p>
              {!candidates.some(p => p.id === settings.active_provider) && activeProvider && !retiredActive && (
                <p role="status" className="mt-2 text-[11px] text-izk-muted">
                  Selected: {brainName}. {providerConnectionState(activeProvider).text}
                </p>
              )}
              <div className="mt-2 flex flex-col gap-2" aria-live="polite">
                {candidates.map(p => {
                  const check = providerConnectionState(p);
                  const label = check.stage === "ready" ? "Connection checked" :
                    check.stage === "checking" ? "Checking..." :
                    check.stage === "needs_attention" ? "Needs attention" : "Saved";
                  return (
                    <div key={p.id} className="rounded-[10px] border border-white/8 bg-white/[0.03] px-2.5 py-2">
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                        <span className="font-semibold text-izk-ink">{providerLabel(p)}{p.id === settings.active_provider ? " (selected)" : ""}</span>
                        <span className={cx("font-semibold", check.stage === "ready" ? "text-izk-good" : check.stage === "needs_attention" ? "text-izk-danger" : "text-izk-muted")}>{label}</span>
                      </div>
                      <p className="mt-0.5 text-[10.5px] leading-snug text-izk-muted">{check.text}</p>
                      {check.stage === "ready" && p.id !== settings.active_provider && (
                        <button type="button" onClick={() => patch({ active_provider: p.id })} className="izk-pill mt-1.5 h-[28px] px-3 text-[11px]">Use this AI</button>
                      )}
                    </div>
                  );
                })}
              </div>
              {!!candidates.length && (
                <button type="button" disabled={checkingAny} onClick={() => void checkConnections()} className="izk-btn-primary mt-2 inline-flex h-[34px] items-center gap-1.5 px-3 text-[12px] disabled:opacity-60">
                  {checkingAny && <Loader2 size={13} className="animate-spin" aria-hidden />}
                  {checkingAny ? "Checking connections..." : "Check connections"}
                </button>
              )}
            </section>
          )}
          {brain ? (
            <>
          <Step
            icon={<Brain size={16} />}
            title="A brain"
            need
            done={brain}
            doneText={"Connection checked: " + brainName}
            text="Choose a connection and check it first."
          >
            <button type="button" onClick={() => go("settings")} className="izk-pill h-[30px] px-3 text-[11.5px]">
              Change brain
            </button>
          </Step>

          {others}
          {pasteBox}
            </>
          ) : (
            <>
              {retiredActive && (
                <div role="status" className="rounded-[14px] border border-izk-hand/30 bg-izk-hand/10 px-3 py-2 text-[11.5px] leading-snug text-izk-ink">
                  Meta Llama is closed. Its saved key stays on this PC and won't be used. Pick another connection below.
                </div>
              )}
              <div className="izk-setup-choice rounded-[16px] border border-izk-violet/40 bg-izk-violet/10 p-3">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[10px] border border-white/10 text-izk-violet">
                    <Cloud size={16} aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[13px] font-semibold text-izk-ink">
                      Online AI (free-tier option)
                      <span className="rounded-full bg-izk-violet/25 px-1.5 py-[1px] text-[9.5px] font-bold uppercase tracking-wide text-izk-violet">recommended</span>
                    </div>
                    <p className="mt-0.5 text-[11.5px] leading-snug text-izk-muted">Google's page opens: sign in, create a key, copy it and come back. Izuki saves and checks it. Usage and model limits depend on the provider.</p>
                    <button type="button" onClick={() => getKey("gemini")} className="izk-btn-primary izk-no-drag mt-2 inline-flex h-[34px] items-center gap-1.5 px-4 text-[12.5px]">
                      <ExternalLink size={13} /> Get a Gemini key
                    </button>
                  </div>
                </div>
              </div>
              <OfflineAiCard compact />
          {pasteBox}
              <details className="izk-setup-more rounded-[14px] border border-white/8 bg-white/[0.02] px-3 py-2">
                <summary className="cursor-pointer text-[11.5px] font-semibold text-izk-muted hover:text-izk-ink">More to connect later (voice, apps, phone, TV…)</summary>
                <div className="mt-2 flex flex-col gap-2">

          {others}
                </div>
              </details>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function Step({
  icon,
  title,
  text,
  need,
  done,
  doneText,
  children,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  need?: boolean;
  done?: boolean;
  doneText?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        "izk-setup-step rounded-[16px] border p-3 transition-colors",
        done ? "border-izk-good/25 bg-izk-good/6" : need ? "border-izk-violet/40 bg-izk-violet/10" : "border-white/8 bg-white/4"
      )}
    >
      <div className="flex items-start gap-2.5">
        <span
          className={cx(
            "flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[10px] border",
            done ? "border-izk-good/30 text-izk-good" : "border-white/10 text-izk-violet"
          )}
        >
          {done ? <CheckCircle2 size={16} /> : icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[13px] font-semibold text-izk-ink">
            {title}
            {need && !done && <span className="rounded-full bg-izk-violet/25 px-1.5 py-[1px] text-[9.5px] font-bold uppercase tracking-wide text-izk-violet">needed</span>}
            {!need && !done && <span className="text-[10px] font-normal text-izk-muted">optional</span>}
          </div>
          <p className="mt-0.5 text-[11px] leading-snug text-izk-muted">{done && doneText ? doneText : text}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">{children}</div>
        </div>
      </div>
    </div>
  );
}
