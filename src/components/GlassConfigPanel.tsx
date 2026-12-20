import { ScrollButtons } from "./ScrollButtons";
import { DrawCommandBar } from "./TalkToIzuki";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Layers, MessageCircle, Users, Minus, ChevronsDown, PenLine, Settings2, X, Eye, Blocks, Maximize2, Minimize2, NotebookPen, Palette, FolderOpen } from "lucide-react";
import { IzukiMark } from "./IzukiMark";
import { Segmented, cx } from "./ui";
import { DrawTab } from "./tabs/DrawTab";
import { ChatTab, fromPhone, resetChat } from "./tabs/ChatTab";
import { TeamRoom } from "./tabs/TeamRoom";
import { AppsTab } from "./tabs/AppsTab";
import { NotesTab } from "./tabs/NotesTab";
import { FlowLibrary } from "./tabs/FlowLibrary";
import { WatcherManager } from "./tabs/WatcherManager";
import { SettingsTab } from "./tabs/SettingsTab";
import { StyleTab } from "./tabs/StyleTab";
import { FilesTab } from "./tabs/FilesTab";
import { StatusToast } from "./StatusToast";
import { VoiceEngine } from "./VoiceEngine";
import { OnboardingTour } from "./OnboardingTour";
import { SetupGuide } from "./SetupGuide";
import { AlarmRinger } from "./AlarmRinger";
import { KeyCatcher } from "./KeyCatcher";
import { brainReady } from "../lib/setup";
import { useIzuki, type TabId } from "../lib/store";
import { EV, IS_TAURI, on } from "../lib/ipc";
import { Recover } from "./Recover";
import { UpdateNotice } from "./UpdateNotice";
import { FeatureFinder } from "./FeatureFinder";
import { WhatsNew, WhatsNewButton, useWhatsNew } from "./WhatsNew";
import { applyTheme } from "../lib/themes";
import { LiveField } from "./LiveField";
import { NovaStage } from "./NovaStage";
import { workingNow } from "./TaskStage";
import { DEFAULT_TUCK_KEY, installWindowToggle, tuckIzuki, useTuckShortcut } from "../lib/windowToggle";

const TABS: Array<{ value: TabId; label: string; icon: React.ReactNode }> = [
  { value: "draw", label: "Draw", icon: <PenLine size={13} strokeWidth={2.4} /> },
  { value: "chat", label: "Chat", icon: <MessageCircle size={13} strokeWidth={2.4} /> },
  { value: "team", label: "Team", icon: <Users size={13} strokeWidth={2.4} /> },
  { value: "apps", label: "Apps", icon: <Blocks size={13} strokeWidth={2.4} /> },
  { value: "notes", label: "Notes", icon: <NotebookPen size={13} strokeWidth={2.4} /> },
  { value: "files", label: "Files", icon: <FolderOpen size={13} strokeWidth={2.4} /> },
  { value: "flows", label: "Flows", icon: <Layers size={13} strokeWidth={2.4} /> },
  { value: "watchers", label: "Watchers", icon: <Eye size={13} strokeWidth={2.4} /> },
  { value: "style", label: "Style", icon: <Palette size={13} strokeWidth={2.4} /> },
  { value: "settings", label: "Settings", icon: <Settings2 size={13} strokeWidth={2.4} /> },
];

async function windowAction(kind: "minimize" | "maximize" | "hide") {
  if (!IS_TAURI) return false;
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  const w = getCurrentWindow();
  if (kind === "minimize") await w.minimize();
  else if (kind === "maximize") {
    await w.toggleMaximize();
    return w.isMaximized();
  } else await w.hide();
  return false;
}

export function GlassConfigPanel() {
  const tab = useIzuki((s) => s.tab);
  const setTab = useIzuki((s) => s.setTab);
  const reloadSettings = useIzuki((s) => s.reloadSettings);
  const reloadFlows = useIzuki((s) => s.reloadFlows);
  const reloadWatchers = useIzuki((s) => s.reloadWatchers);
  const bind = useIzuki((s) => s.bind);
  const backdrop = useIzuki((s) => s.settings.backdrop);
  const settingsLoaded = useIzuki((s) => s.settingsLoaded);
  const onboardingSeen = useIzuki((s) => s.settings.onboarding_seen);
  const patchSettings = useIzuki((s) => s.patchSettings);
  const tourOpen = useIzuki((s) => s.tourOpen);
  const setupOpen = useIzuki((s) => s.setupOpen);
  // The app's colours — and "auto" moves with the time of day.
  const appTheme = useIzuki((s) => s.settings.app_theme) ?? "nova";
  const appThemeColor = useIzuki((s) => s.settings.app_theme_color) ?? "";
  // NOVA Stage unless the person chose the classic tab row (Style → Layout).
  const stage = useIzuki((s) => s.settings.panel_layout) !== "classic";
  // A message from the phone into the open chat: show the Chat tab (without
  // popping the window up) so it's sent and answered there.
  useEffect(() => {
    const off = on<{ text: string }>(EV.chatFromPhone, (m) => {
      if (!m?.text?.trim()) return;
      setTab("chat");
      fromPhone(m.text.trim());
    });
    return () => void off.then((f) => f());
  }, [setTab]);
  useEffect(() => {
    applyTheme(appTheme, appThemeColor);
    if (appTheme !== "auto") return;
    const t = setInterval(() => applyTheme(appTheme, appThemeColor), 10 * 60_000);
    return () => clearInterval(t);
  }, [appTheme, appThemeColor]);
  // After each update: what's new, once (not over the first-run tour or setup).
  const whatsNew = useWhatsNew(!settingsLoaded || !onboardingSeen || tourOpen || setupOpen);
  const setSetupOpen = useIzuki((s) => s.setSetupOpen);
  const [maxed, setMaxed] = useState(false);
  // Read once for the first paint, then follow the setting live: turning
  // reduced motion on must stop the tab transition without a remount.
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  // Six tabs don't fit with names at the panel's usual width.
  const [narrow, setNarrow] = useState(() => window.innerWidth < 600);
  useEffect(() => {
    const fit = () => setNarrow(window.innerWidth < 600);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  const setTourOpen = useIzuki((s) => s.setTourOpen);
  const status = useIzuki((s) => s.status);
  const tuck = useTuckShortcut();
  const taskWorking = workingNow(status);
  // The hide/show shortcut works from any app; install it once for this window.
  useEffect(() => {
    installWindowToggle();
  }, []);

  // A single pointer-reactive light, updated on a frame and never looped.
  // It gives the glass a sense of place without repainting while idle.
  const sheetRef = useRef<HTMLDivElement>(null);
  const lightFrame = useRef(0);
  const lightAt = useRef({ x: "20%", y: "0%" });
  const trackLight = (event: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    lightAt.current = {
      x: `${Math.round(((event.clientX - rect.left) / rect.width) * 100)}%`,
      y: `${Math.round(((event.clientY - rect.top) / rect.height) * 100)}%`,
    };
    if (lightFrame.current) return;
    lightFrame.current = requestAnimationFrame(() => {
      lightFrame.current = 0;
      const el = sheetRef.current;
      if (!el) return;
      el.style.setProperty("--izk-mx", lightAt.current.x);
      el.style.setProperty("--izk-my", lightAt.current.y);
    });
  };
  useEffect(() => () => { if (lightFrame.current) cancelAnimationFrame(lightFrame.current); }, []);

  // The page lays itself out differently depending on whether Windows is
  // painting a Mica/Acrylic backdrop behind the window. See styles.css.
  useEffect(() => {
    document.documentElement.dataset.backdrop = backdrop;
  }, [backdrop]);

  useEffect(() => {
    void reloadSettings();
    void reloadFlows();
    void reloadWatchers();
    let off: (() => void) | undefined;
    void bind().then((f) => (off = f));
    // Changed in the core (by voice, or the TV being found): reload, so an
    // older copy here is never saved back over it.
    const offExternal = on<void>("izuki://settings-external", () => void reloadSettings());
    return () => {
      off?.();
      void offExternal.then((f) => f());
    };
  }, [bind, reloadFlows, reloadSettings, reloadWatchers]);

  // First run only — once settings are in and the tour has never been seen,
  // open it. A ref keeps this from re-firing every time settings reload.
  const autoOpenedTour = useRef(false);
  useEffect(() => {
    if (settingsLoaded && !onboardingSeen && !autoOpenedTour.current) {
      autoOpenedTour.current = true;
      setTourOpen(true);
    }
  }, [settingsLoaded, onboardingSeen, setTourOpen]);

  // No brain at all (and the tour's done): open the setup guide once, so a
  // new user never meets a chat that can't answer.
  const brainOk = useIzuki((s) => brainReady(s.settings));
  const autoOpenedSetup = useRef(false);
  useEffect(() => {
    if (settingsLoaded && onboardingSeen && !tourOpen && !brainOk && !autoOpenedSetup.current) {
      autoOpenedSetup.current = true;
      setSetupOpen(true);
    }
  }, [settingsLoaded, onboardingSeen, tourOpen, brainOk, setSetupOpen]);

  // Rest the background animation while Izuki's window isn't the one in use.
  useEffect(() => {
    const away = () => document.documentElement.classList.toggle("izk-away", document.hidden || !document.hasFocus());
    away();
    window.addEventListener("focus", away);
    window.addEventListener("blur", away);
    document.addEventListener("visibilitychange", away);
    return () => {
      window.removeEventListener("focus", away);
      window.removeEventListener("blur", away);
      document.removeEventListener("visibilitychange", away);
    };
  }, []);

  const closeTour = () => {
    setTourOpen(false);
    if (!onboardingSeen) patchSettings({ onboarding_seen: true });
  };

  const controls = (
    <div className="izk-no-drag ml-auto flex flex-wrap items-center justify-end gap-x-1.5 gap-y-1.5">
      <WhatsNewButton onOpen={whatsNew.show} />
      {taskWorking && (
        <button
          type="button"
          onClick={() => void tuckIzuki()}
          title={`Tuck Izuki away — Izuki keeps working. Press ${tuck.key || DEFAULT_TUCK_KEY} to bring it back from any app.`}
          className="izk-tuck-btn flex h-[32px] shrink-0 items-center gap-1.5 rounded-full border border-izk-teal/45 bg-izk-teal/12 px-3 text-[11.5px] font-semibold text-izk-ink transition-colors duration-200 hover:border-izk-teal/70 hover:bg-izk-teal/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izk-teal active:scale-95"
        >
          <ChevronsDown size={14} strokeWidth={2.5} aria-hidden="true" />
          Tuck Izuki away
        </button>
      )}
      <WinButton
        onClick={() => void windowAction("minimize")}
        label="Minimise"
        showLabel
        title="Minimise — Izuki stays on the taskbar and keeps working"
      >
        <Minus size={14} strokeWidth={2.6} aria-hidden="true" />
      </WinButton>
      <WinButton
        onClick={() => void windowAction("maximize").then((m) => setMaxed(!!m))}
        label={maxed ? "Restore" : "Make it big"}
      >
        {maxed ? <Minimize2 size={13} strokeWidth={2.6} aria-hidden="true" /> : <Maximize2 size={13} strokeWidth={2.6} aria-hidden="true" />}
      </WinButton>
      <span className="izk-win-apart flex items-center">
        <WinButton
          onClick={() => void windowAction("hide")}
          label="Close to tray"
          showLabel
          danger
          title="Close to tray — Izuki keeps running. Click the Izuki icon by the clock to bring it back."
        >
          <X size={13} strokeWidth={2.6} aria-hidden="true" />
        </WinButton>
      </span>
    </div>
  );

  // The page itself: the same in both layouts.
  const page = (
    // No exit pass here: the old Draw page must not hold the selected
    // tab hostage while an exit animation finishes.
    <motion.div
      key={tab}
      initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.992 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col gap-3"
    >
      <Recover name={`tab:${tab}`} onReset={tab === "chat" ? resetChat : undefined}>
        {tab === "draw" && <DrawTab />}
        {tab === "chat" && <ChatTab />}
        {tab === "team" && <TeamRoom />}
        {tab === "apps" && <AppsTab />}
        {tab === "notes" && <NotesTab />}
        {tab === "files" && <FilesTab />}
        {tab === "flows" && <FlowLibrary />}
        {tab === "watchers" && <WatcherManager />}
        {tab === "style" && <StyleTab />}
        {tab === "settings" && <SettingsTab />}
      </Recover>
    </motion.div>
  );

  return (
    <div className="izk-window" data-layout={stage ? "stage" : "classic"}>
      {/* Always mounted, regardless of which tab is showing — this is the
          one and only "Hey Izuki" microphone session in the whole app. */}
      <Recover name="voice" silent>
        <VoiceEngine />
      </Recover>
      <div
        ref={sheetRef}
        className="izk-sheet izk-grain izk-nova-surface flex h-full flex-col"
        onPointerMove={trackLight}
        // Belt and braces with overflow: clip — the frame itself never stays scrolled.
        onScroll={(e) => { if (e.currentTarget.scrollTop) e.currentTarget.scrollTop = 0; }}
      >
        {/* the colour under the glass — static, never distracting */}
        <div className="izk-aurora" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="izk-cosmic" aria-hidden="true" />
        <div className="izk-pointer-light" aria-hidden="true" />
        {/* Real-time graphics: the live field, moving with Izuki's voice and
            with the work it is doing. Behind everything, and it never takes a
            pointer event, in both layouts. */}
        <div className="izk-live" aria-hidden="true">
          <LiveField />
        </div>

        {stage ? (
          <NovaStage controls={controls} page={page} tab={tab} />
        ) : (
          <>
            {/* ---------------- title bar ---------------- */}
            {/* Tauri's own drag handling looks for `data-tauri-drag-region` on
                the exact element under the cursor — plain `-webkit-app-region`
                CSS (below) does nothing on Windows/WebView2. The icon+title
                group is marked `pointer-events-none` so a press anywhere over
                them still resolves to this header and starts the drag; the
                button cluster is untouched and stays clickable. */}
            <header
              data-tauri-drag-region
              className="izk-drag izk-titlebar relative flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-[18px] pt-[16px] pb-[12px]"
            >
              <div className="pointer-events-none flex items-center gap-[11px]">
                <span className="izk-brand-mark">
                  <span className="izk-brand-halo" aria-hidden="true" />
                  <IzukiMark size={38} className="relative z-10 rounded-[11px] shadow-[0_6px_16px_rgba(76,84,220,0.35)]" />
                </span>
                <div className="leading-none">
                  <span className="block text-[17px] font-bold tracking-[0.14em] izk-accent-text">
                    IZUKI
                  </span>
                  <div className="mt-[5px] text-[10px] font-semibold tracking-[0.13em] text-izk-muted">
                    YO IZUKI, DO IT.
                  </div>
                </div>
              </div>

              {controls}
            </header>

            {/* ---------------- tabs ---------------- */}
            <div className="izk-no-drag relative px-[18px] pb-3"><FeatureFinder /></div>
            {/* Scrolls sideways rather than cutting the last tab off in a
                narrow window. */}
            <div className="izk-no-drag izk-tab-rail overflow-x-auto px-[18px] pb-[12px] [scrollbar-width:none]">
              <Segmented value={tab} options={TABS} onChange={setTab} size="sm" compact={narrow} />
            </div>

            {/* The Draw page's command bar stays up here, always in reach. */}
            {tab === "draw" && <div className="izk-no-drag px-[18px] pb-[10px]"><DrawCommandBar /></div>}

            <Recover name="toast" silent>
              <StatusToast />
            </Recover>

            <div className="izk-divider mx-[18px]" />

            {/* ---------------- content ---------------- */}
            <UpdateNotice />
            <main className="izk-content relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-[18px] py-[16px]">
              {page}
              <ScrollButtons tab={tab} />
            </main>
          </>
        )}

        <Recover name="keys" silent>
          <KeyCatcher />
        </Recover>
        <Recover name="alarm" silent>
          <AlarmRinger />
        </Recover>

        <AnimatePresence>{setupOpen && !tourOpen && <SetupGuide onClose={() => setSetupOpen(false)} />}</AnimatePresence>
        <AnimatePresence>{tourOpen && <OnboardingTour onDone={closeTour} />}</AnimatePresence>
        <AnimatePresence>{whatsNew.open && !tourOpen && <WhatsNew onClose={whatsNew.close} />}</AnimatePresence>
      </div>
    </div>
  );
}

function WinButton({
  children,
  onClick,
  label,
  danger,
  showLabel,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  danger?: boolean;
  /** Show the label beside the icon as plain words (Minimise, Close to tray). */
  showLabel?: boolean;
  /** A longer plain explanation; the label stays the spoken name. */
  title?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={title ?? label}
      onClick={onClick}
      className={cx(
        "flex h-[32px] shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[11.5px] font-semibold transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izk-teal",
        showLabel ? "gap-1.5 px-3 text-izk-ink" : "w-[32px] text-izk-muted",
        danger
          ? "hover:border-izk-danger/45 hover:bg-izk-danger/20"
          : "hover:border-white/20 hover:bg-white/12 hover:text-izk-ink"
      )}
    >
      {children}
      {showLabel && <span>{label}</span>}
    </button>
  );
}
