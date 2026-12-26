import type { TabId } from "../../lib/store";
import { OfflineAiCard } from "../OfflineAiCard";
import { EasySettings } from "../EasySettings";
import { useState, useSyncExternalStore } from "react";
import {
  Brain,
  Check,
  Coffee,
  Compass,
  Mail,
  Palette,
  Cpu,
  Eye,
  EyeOff,
  ExternalLink,
  Gauge,
  Keyboard,
  Loader2,
  Power,
  ScanText,
  Settings2,
  MessageSquare,
  MousePointer2,
  Save,
  Layers,
  LifeBuoy,
  Search,
} from "lucide-react";
import pkg from "../../../package.json";
import { PhoneCard } from "../PhoneCard";
import { BoostCard } from "../BoostCard";
import { FlStudioCard } from "../FlStudioCard";
import { AirCard } from "../AirCard";
import { NvidiaGuide } from "../NvidiaGuide";
import { OrbStudio } from "../OrbStudio";
import { UpdateControls } from '../UpdateControls';
import { DiscordCard } from "../DiscordCard";
import { AndroidCard } from "../AndroidCard";
import { TvCard } from "../TvCard";
import { LayoutPicker, ThemePicker } from "../ThemePicker";
import { ExtensionCard } from "../ExtensionCard";
import { AccessCard, ActivityCard, MyDataCard, SitesCard } from "../PrivacyCards";
import { BugCard } from "../BugCard";
import { PermissionsCard } from "../PermissionsCard";
import { DeveloperMode } from "../DeveloperMode";
import { Badge, CollapsibleSections, Row, Section, SectionControls, Segmented, SettingsSearch, Slider, Toggle, cx } from "../ui";
import { AutonomousCard } from "../AutonomousCard";
import { QuickTouchCard } from "../QuickTouchCard";
import { useIzuki } from "../../lib/store";
import { api } from "../../lib/ipc";
import { setChatLook } from "../../lib/tone";
import { brainReady, catchesKey, checkProviderConnection, getProviderKey, isRetiredProvider, providerLabel, providerConnectionState, providerChecksVersion, subscribeProviderChecks, PROVIDER_PAGES } from "../../lib/setup";
import { rank } from "../../lib/search";
import { canonicalShortcut, MODIFIER_KEYS, shortcutFromKey } from "../../lib/hotkeys";
import { setTuckKey, useTuckShortcut } from "../../lib/windowToggle";
import { JumpBar, jumpTo } from "../JumpBar";
import type { BackdropMode, BrainMode, ProviderId } from "../../lib/types";

const LOCAL_PROVIDERS: ProviderId[] = ["ollama"];

/** How Izuki uses your brains, in plain words (brain.rs `brain_mode`). */
const BRAIN_MODES: { id: BrainMode; name: string; hint: string }[] = [
  { id: "auto", name: "Fastest", hint: "Izuki uses whichever of your brains answers best, and switches when one is slow or busy." },
  { id: "backup", name: "My brain + backup", hint: "Your brain answers. The fallback brain steps in only if it errors or says nothing for 20 seconds." },
  { id: "one", name: "Only my brain", hint: "Only your chosen brain, exactly the model you picked. If it can't answer, Izuki tells you instead of switching." },
];
/** The quick-jump bar: every part of this long page, one tap away. */
const JUMPS: { label: string; id: string; tab?: TabId }[] = [
  { label: "🧠 AI", id: "settings-brain" },
  { label: "⌨️ Shortcuts", id: "settings-shortcuts" },
  { label: "🖱️ Control", id: "settings-execution" },
  { label: "🎨 Look", id: "settings-look" },
  { label: "🌈 Glow", id: "settings-glow" },
  { label: "🖐️ Air control", id: "settings-air" },
  { label: "🪟 System", id: "settings-system" },
  { label: "🪄 On its own", id: "settings-autonomous" },
  { label: "🛡️ PC Care", id: "settings-boost" },
  { label: "🎨 Looks & tweaks", id: "style-looks", tab: "style" },
  { label: "▤ Windows layouts", id: "style-layouts", tab: "style" },
  { label: "🎹 FL Studio", id: "settings-flstudio" },
  { label: "📱 Phone", id: "settings-phone" },
  { label: "💬 Discord", id: "settings-discord" },
  { label: "📺 TV", id: "settings-tv" },
  { label: "🧩 Browser", id: "settings-browser" },
  { label: "🔒 Privacy", id: "settings-access" },
  { label: "📝 What Izuki did", id: "settings-activity" },
  { label: "❓ Help", id: "settings-help" },
  { label: "⬆️ Updates", id: "settings-updates" },
];
/** Meta's Llama 4, free on these (Meta's own API is closed). */
const META_LLAMA: Record<string, string> = {
  groq: "meta-llama/llama-4-scout-17b-16e-instruct",
  nvidia: "meta/llama-4-maverick-17b-128e-instruct",
};

export function SettingsTab() {
  const settings = useIzuki((s) => s.settings);
  const patch = useIzuki((s) => s.patchSettings);
  const activeProvider = settings.providers.find((p) => p.id === settings.active_provider);
  const retiredActive = isRetiredProvider(settings.active_provider);
  const setTourOpen = useIzuki((s) => s.setTourOpen);
  const setSetupOpen = useIzuki((s) => s.setSetupOpen);
  const tuck = useTuckShortcut();
  const [open, setOpen] = useState<ProviderId | null>(settings.active_provider);
  useSyncExternalStore(subscribeProviderChecks, providerChecksVersion, providerChecksVersion);
  const [reveal, setReveal] = useState<Record<string, boolean>>({});
  // Three rows in Execution are one decision: how much Izuki checks before it
  // clicks. "Auto" sets them together, never touches an AI key or the
  // microphone, and keeps the old values so one tap puts them back.
  const [clicksAuto, setClicksAuto] = useState<null | { said: string; undo: () => void }>(null);
  const recommendedClicks = () => {
    const before = {
      style: settings.control_style,
      highlight: settings.click_highlight,
      confirm: settings.confirm_before_act,
    };
    patch({ control_style: "precision", click_highlight: true, confirm_before_act: true });
    setClicksAuto({
      said: "Set to Jarvis mode, with the click box on and a plan to approve first.",
      undo: () => {
        patch({
          control_style: before.style,
          click_highlight: before.highlight,
          confirm_before_act: before.confirm,
        });
        setClicksAuto(null);
      },
    });
  };
  const hotkeys = {
    draw: settings.hotkey_draw,
    quickdraw: settings.hotkey_quickdraw,
    voice: settings.hotkey_voice,
    dictate: settings.hotkey_dictate,
    ask: settings.hotkey_ask ?? "Alt+Space",
    quick_touch: settings.hotkey_quick_touch ?? "Ctrl+Alt+Q",
    replay: settings.hotkey_replay,
    panic: settings.hotkey_panic,
    tuck: tuck.key,
  };
  const findSettings = (typed: string) => {
    const q = typed.trim().toLowerCase();
    if (!q) return [];
    const all = [
      { label: "Brain & AI keys", id: "settings-brain", keywords: "model gemini groq ollama provider api" },
      { label: "Offline AI on this PC", id: "settings-offline-ai", keywords: "offline local ollama no internet download model pc" },
      { label: "Easy settings", id: "settings-easy", keywords: "easy simple auto recommended make izuki yours permission voice learn lazy quick" },
      { label: "Shortcuts & hotkeys", id: "settings-shortcuts", keywords: "wake voice keyboard command tuck hide show bring back minimise" },
      { label: "Mouse, precision & screen control", id: "settings-execution", keywords: "jarvis click screen accuracy automation" },
      { label: "Orb, captions & appearance", id: "settings-look", keywords: "liquid ferrofluid water ripple constellation theme visual" },
      { label: "Window & battery", id: "settings-system", keywords: "power idle background performance speed" },
      { label: "Phone & Android", id: "settings-phone", keywords: "iphone ios mobile hands free siri accessibility" },
      { label: "Discord & reminders", id: "settings-discord", keywords: "notify notification calendar alert" },
      { label: "Updates", id: "settings-updates", keywords: "download version release" },
      { label: "On its own", id: "settings-autonomous", keywords: "skip ads youtube cookie banner reject autonomous automatic chores" },
      { label: "PC Care", id: "settings-boost", keywords: "pc boost lag slow speed fast temp clean memory cpu unlag duplicate downloads 24/7 antivirus firewall defender virus security drive disk health space alerts restart windows update services daemons harden telemetry remote registry" },
      { label: "FL Studio", id: "settings-flstudio", keywords: "fl studio beats producer music daw afrobeats trap drill amapiano midi loopmidi make a beat" },
      { label: "Desktop mate", id: "settings-mate", keywords: "desktop pet character companion buddy mate walking dancing cat dog shimeji overlay always on top" },
      { label: "Control my TV", id: "settings-tv", keywords: "roku samsung lg android tv fire" },
      { label: "Browser extension", id: "settings-browser", keywords: "chrome edge side panel ask page" },
      { label: "What Izuki can access", id: "settings-access", keywords: "privacy permissions access microphone camera screen accounts keys revoke turn off trust" },
      { label: "Izuki's permissions", id: "settings-permissions", keywords: "approval approve ask yes confirm permissions manual smart auto-approve auto approve remember don't ask again allowed revoke reset" },
      { label: "What Izuki did", id: "settings-activity", keywords: "history log actions activity audit what happened changes clicked" },
      { label: "Your data: copy or erase", id: "settings-mydata", keywords: "export download backup copy erase delete everything wipe reset data gdpr privacy" },
      { label: "Meta Llama (closed)", id: "settings-brain", keywords: "meta llama facebook closed retired" },
      { label: "Help & tour", id: "settings-help", keywords: "tour guide how" },
      { label: "Hold to dictate", id: "settings-shortcuts", keywords: "dictate dictation wispr flow talk to type voice typing type what I say speech to text hold a key tidy filler words um" },
    ];
    return rank(all, q, (s) => `${s.label} ${s.keywords}`, 4, true);
  };

  function setProvider(id: ProviderId, fields: Partial<(typeof settings.providers)[number]>) {
    patch({
      providers: settings.providers.map((p) => (p.id === id ? { ...p, ...fields } : p)),
    });
  }

  async function runProbe(id: ProviderId) {
    if (isRetiredProvider(id)) return;
    // This explicit test can check a disabled provider. Testing never
    // changes the selected preference or enables it; only Select does.
    await checkProviderConnection(id, true);
  }

  function chooseProvider(id: ProviderId) {
    if (isRetiredProvider(id)) return;
    const now = useIzuki.getState().settings;
    patch({ active_provider: id, providers: now.providers.map(p => p.id === id ? { ...p, enabled: true } : p) });
  }

  return (
    <CollapsibleSections>
      <JumpBar jumps={JUMPS} topId="settings-top" />
      <EasySettings />
      <div className="mt-2 px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-izk-muted">Advanced settings</div>
      <button
        type="button"
        onClick={() => setSetupOpen(true)}
        className="izk-no-drag flex items-center gap-3 rounded-[18px] border border-izk-violet/35 bg-izk-violet/10 p-3 text-left transition-colors hover:bg-izk-violet/16"
      >
        <Settings2 size={18} className="shrink-0 text-izk-muted" />
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold text-izk-ink">Quick setup</span>
          <span className="block text-[11px] leading-snug text-izk-muted">
            Brain, apps, phone, automations — copy a key on the website and Izuki picks it up by itself.
          </span>
        </span>
      </button>

      {/* Settings has grown past what anyone can scan: find any one by name. */}
      <SettingsSearch placeholder="Find a setting — orb, Android, reminders…" suggest={findSettings} onPick={jumpTo} />
      <SectionControls />

      {/* ------------------------------------------------ brain */}
      <Section
        id="settings-brain"
        group="Brain"
        title="Izuki's brain"
        hint={retiredActive ? "The AI Izuki thinks with. Your chosen brain is closed — pick a free one below." : "The AI Izuki thinks with. Tap one to set it up; the ticked one is in use."}
        right={
          <Badge tone="accent">
            {activeProvider ? providerLabel(activeProvider) : settings.active_provider}
          </Badge>
        }
      >
        {retiredActive && (
          <div role="alert" className="mb-2.5 rounded-[17px] border border-izk-hand/30 bg-izk-hand/10 p-3 text-[12px] leading-snug text-izk-ink">
            <div className="font-semibold">Meta Llama is closed</div>
            <p className="mt-0.5 text-[11.5px] text-izk-muted">
              Meta shut down this API, so Izuki can't use it. Your saved key stays on this PC and won't be used. Pick another free brain below to keep going.
            </p>
          </div>
        )}
        {!brainReady(settings) && (
          <div className="mb-2.5 rounded-[17px] border border-izk-teal/30 bg-izk-teal/10 p-3 text-[12px] leading-snug text-izk-ink">
            <div className="font-semibold">Make Izuki fast in 1 minute (free)</div>
            <ol className="mt-1 list-decimal pl-4 text-[11.5px] text-izk-muted">
              <li>Tap the button. Google's page opens.</li>
              <li>Sign in and press “Create API key”, then “Copy”.</li>
              <li>Come back to Izuki. It saves and tests the key by itself.</li>
            </ol>
            <button
              type="button"
              onClick={() => getProviderKey("gemini")}
              className="izk-btn-primary izk-no-drag mt-2 inline-flex h-[34px] items-center gap-1.5 px-4 text-[12.5px]"
            >
              <ExternalLink size={13} strokeWidth={2.4} /> Get a free Gemini key
            </button>
            <div className="mt-1.5 text-[10.5px] text-izk-muted">
              {retiredActive ? "Pick a free brain below to keep going." : "Skip it and Izuki still answers with its free starter brain, just slower."}
            </div>
          </div>
        )}
        <div className="flex flex-col gap-2">
          {settings.providers.map((p) => {
            const active = settings.active_provider === p.id;
            const expanded = open === p.id;
            const local = LOCAL_PROVIDERS.includes(p.id);
            const retired = isRetiredProvider(p.id);
            const connection = providerConnectionState(p, true);
            return (
              <div
                key={p.id}
                className={cx(
                  "rounded-[17px] border transition-all duration-300",
                  active
                    ? "border-izk-violet/40 bg-izk-violet/10 shadow-[0_8px_26px_rgba(124,92,255,0.22)]"
                    : "border-white/8 bg-white/4 hover:border-white/14"
                )}
              >
                <button
                  type="button"
                  onClick={() => setOpen(expanded ? null : p.id)}
                  className="izk-no-drag flex w-full items-center gap-2.5 p-2.5 text-left"
                >
                  <span
                    className={cx(
                      "flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[11px] border",
                      active
                        ? "border-izk-violet/45 bg-izk-violet/20 text-izk-violet"
                        : "border-white/10 bg-white/6 text-izk-muted"
                    )}
                  >
                    {local ? <Cpu size={14} strokeWidth={2.3} /> : <Brain size={14} strokeWidth={2.3} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-[12.5px] font-semibold text-izk-ink">
                        {retired ? providerLabel(p) : p.label}
                      </span>
                      {local && <Badge tone="neutral">local option</Badge>}
                                            {retired && <Badge tone="neutral">closed</Badge>}
                      {active && !retired && <Badge tone="neutral">{!p.enabled ? "disabled" : connection.stage === "ready" ? "checked" : "selected"}</Badge>}
                    </span>
                    <span className="mt-[2px] block truncate font-mono text-[10px] text-izk-muted">
                      {retired ? "API closed — saved key kept" : p.model}
                    </span>
                  </span>
                  <span
                    role="button"
                    tabIndex={retired ? -1 : 0}
                    aria-disabled={retired || undefined}
                    aria-label={retired ? "Meta Llama is closed and cannot be chosen" : active ? "Selected AI preference" : `Use ${providerLabel(p)} as Izuki's brain`}
                    title={retired ? "Meta Llama is closed — pick another free brain" : undefined}
                    onClick={
                      retired
                        ? (e) => e.stopPropagation()
                        : (e) => {
                            e.stopPropagation();
                            chooseProvider(p.id);
                          }
                    }
                    onKeyDown={
                      retired
                        ? undefined
                        : (e) => {
                            if (e.key === "Enter") {
                              e.stopPropagation();
                              chooseProvider(p.id);
                            }
                          }
                    }
                    className={cx(
                      "flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full border transition-all duration-200",
                      retired
                        ? active
                          ? "cursor-not-allowed border-white/15 bg-white/10 text-izk-muted"
                          : "cursor-not-allowed border-white/10 text-transparent opacity-40"
                        : active
                          ? "border-transparent text-[#0b0a12]"
                          : "border-white/14 text-transparent hover:border-white/30"
                    )}
                    style={
                      active && !retired ? { background: "linear-gradient(135deg,#7C5CFF,#4ECDC4)" } : undefined
                    }
                  >
                    <Check size={13} strokeWidth={3} />
                  </span>
                </button>

                {expanded && (
                  <div className="flex flex-col gap-2 border-t border-white/8 p-2.5 pt-3">
                    {retired ? (
                      <>
                        <p className="text-[11px] leading-snug text-izk-muted">
                          Meta shut down its Llama API, so this brain can't be used. Izuki keeps your saved key on this PC and won't use it. Pick another free brain above (Gemini, Groq, OpenRouter, NVIDIA or Mistral).
                        </p>
                        {p.api_key.trim() ? (
                          <div>
                            <div className="mb-1 flex items-center justify-between">
                              <span className="text-[10.5px] font-semibold tracking-[0.02em] text-izk-muted">Saved key (kept, not used)</span>
                              <button
                                type="button"
                                onClick={() => setReveal((r) => ({ ...r, [p.id]: !r[p.id] }))}
                                className="izk-no-drag text-izk-muted transition-colors hover:text-izk-ink"
                                aria-label={reveal[p.id] ? "Hide saved key" : "Show saved key"}
                              >
                                {reveal[p.id] ? <EyeOff size={12} /> : <Eye size={12} />}
                              </button>
                            </div>
                            <input
                              className="izk-field izk-no-drag font-mono text-[11.5px]"
                              type={reveal[p.id] ? "text" : "password"}
                              value={p.api_key}
                              readOnly
                              aria-label="Saved Meta Llama key, kept on this PC but not used"
                              spellCheck={false}
                              autoComplete="off"
                            />
                          </div>
                        ) : (
                          <p className="text-[11px] leading-snug text-izk-muted">No key is saved for this brain.</p>
                        )}
                      </>
                    ) : (
                      <>
                    {p.id === "nvidia" && <NvidiaGuide provider={p} onModel={(m) => setProvider(p.id, { model: m })} />}
                    {p.api_key.trim() && keyWouldTravelPlain(p.base_url) && (
                      <p role="alert" className="text-[10.5px] leading-snug text-izk-danger">
                        This address isn't encrypted (http://) and isn't on this PC, so Izuki won't send your key there. Use its https:// address.
                      </p>
                    )}
                    {!local && (
                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-[10.5px] font-semibold tracking-[0.02em] text-izk-muted">
                            API key{p.id === "9router" && " (optional)"}
                          </span>
                          <button
                            type="button"
                            onClick={() => setReveal((r) => ({ ...r, [p.id]: !r[p.id] }))}
                            className="izk-no-drag text-izk-muted transition-colors hover:text-izk-ink"
                            aria-label={reveal[p.id] ? "Hide key" : "Show key"}
                          >
                            {reveal[p.id] ? <EyeOff size={12} /> : <Eye size={12} />}
                          </button>
                        </div>
                        <input
                          className="izk-field izk-no-drag font-mono text-[11.5px]"
                          type={reveal[p.id] ? "text" : "password"}
                          value={p.api_key}
                          spellCheck={false}
                          autoComplete="off"
                          onChange={(e) => setProvider(p.id, { api_key: e.target.value })}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && p.api_key.trim()) void runProbe(p.id);
                          }}
                          placeholder={
                            p.id === "openrouter"
                              ? "sk-or-v1-…"
                              : p.id === "xai"
                                ? "xai-… (from console.x.ai → API Keys)"
                              : p.id === "groq"
                                ? "gsk_… (free from console.groq.com → API Keys — same key as the Human voice)"
                              : p.id === "mistral"
                                ? "free from console.mistral.ai → API Keys (pick the free Experiment plan)"
                              : p.id === "nvidia"
                                ? "nvapi-… (free from build.nvidia.com → Settings → API Keys)"
                              : p.id === "9router"
                                ? "not needed — 9Router or OmniRoute holds its own provider keys (with OmniRoute, set the model to auto)"
                                : "paste your key"
                          }
                        />
                      </div>
                    )}

                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void runProbe(p.id)}
                        disabled={connection.stage === "checking"}
                        className="izk-pill izk-no-drag h-[30px] px-3 text-[11.5px]"
                      >
                        {connection.stage === "checking" ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <Search size={12} strokeWidth={2.4} />
                        )}
                        Test connection
                      </button>
                      {PROVIDER_PAGES[p.id] && (
                        <button
                          type="button"
                          onClick={() => getProviderKey(p.id)}
                          className="izk-pill izk-no-drag h-[30px] shrink-0 px-3 text-[11.5px]"
                          title={
                            LOCAL_PROVIDERS.includes(p.id) || p.id === "9router"
                              ? "Opens the download page in your browser."
                              : catchesKey(p.id)
                                ? "Opens the page in your browser. Copy the key there, come back, and Izuki saves it by itself."
                                : "Opens the page in your browser. Copy the key there and paste it into the box above."
                          }
                        >
                          <ExternalLink size={12} strokeWidth={2.4} />
                          {PROVIDER_PAGES[p.id]!.label}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={active && p.enabled}
                        onClick={() => chooseProvider(p.id)}
                        className={cx(
                          "izk-pill izk-no-drag h-[30px] shrink-0 px-3 text-[11.5px]",
                          active && "border-izk-good/40 text-izk-good"
                        )}
                        title={active ? "Selected AI preference" : "Select this AI preference (check the connection separately)"}
                      >
                        <Check size={12} strokeWidth={2.6} />
                        {active && p.enabled ? (connection.stage === "ready" ? "Selected (checked)" : "Selected (not checked)") : connection.stage === "ready" ? "Select this AI" : "Select (not checked)"}
                      </button>
                    </div>
                    <p role="status" className={cx("break-words text-[10.5px] leading-snug",
                      connection.stage === "ready" ? "text-izk-good" :
                      connection.stage === "needs_attention" ? "text-izk-danger" : "text-izk-muted")}>
                      {connection.text}
                      {connection.stage === "ready" && !p.enabled && " This provider is disabled; selecting it enables it and requires a fresh check."}
                      {connection.stage === "ready" && !active && " Select this AI to switch to it."}
                    </p>
                    {/* Model and address: right by default, only for people who know they want another. */}
                    <details className="text-[11px] text-izk-muted">
                      <summary className="izk-no-drag cursor-pointer">Advanced (model and address)</summary>
                      <div className="mt-2 flex flex-col gap-2">
                        <LabelledField
                          label="Model"
                          value={p.model}
                          onChange={(v) => setProvider(p.id, { model: v })}
                          placeholder="moondream"
                        />
                        {META_LLAMA[p.id] && p.model !== META_LLAMA[p.id] && (
                          <button
                            type="button"
                            onClick={() => setProvider(p.id, { model: META_LLAMA[p.id] })}
                            className="izk-pill izk-no-drag h-[26px] self-start px-2.5 text-[11px]"
                            title="Meta's free Llama 4 model, which can see your screen"
                          >
                            Use Meta Llama 4 (free, sees pictures)
                          </button>
                        )}
                        <LabelledField
                          label="Endpoint"
                          value={p.base_url}
                          onChange={(v) => setProvider(p.id, { base_url: v })}
                          placeholder="http://127.0.0.1:11434"
                          mono
                        />
                      </div>
                    </details>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="izk-divider my-3" />

        <OfflineAiCard />
        <Row label="Quick answers from local AI" hint="Ollama on this PC answers straight away instead of thinking it through first. Much faster for simple questions; it may be less careful on hard ones. Deep thinking in the chat still thinks.">
          <Toggle checked={!!settings.local_no_thinking} onChange={(v) => patch({ local_no_thinking: v })} />
        </Row>

        <div className="izk-divider my-3" />

        <div className="flex flex-col gap-2" id="settings-brain-mode">
          <span className="flex items-center gap-2 text-[12.5px] font-semibold text-izk-ink">
            <Brain size={14} strokeWidth={2.3} aria-hidden /> How Izuki uses your brains
          </span>
          <div role="radiogroup" aria-label="How Izuki uses your brains" className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
            {BRAIN_MODES.map((m) => {
              const on = (settings.brain_mode ?? "auto") === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => patch({ brain_mode: m.id })}
                  className={cx(
                    "izk-no-drag rounded-2xl border p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izk-teal",
                    on ? "border-izk-violet/50 bg-izk-violet/12" : "border-white/10 bg-white/[0.03] hover:border-white/20"
                  )}
                >
                  <span className="flex items-center justify-between gap-2 text-[12px] font-semibold text-izk-ink">
                    {m.name}
                    {on && <Check size={13} strokeWidth={2.6} className="text-izk-teal" aria-hidden />}
                  </span>
                  <span className="mt-0.5 block text-[10.5px] leading-snug text-izk-muted">{m.hint}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Row
          label="My ChatGPT answers first"
          hint="Your conversations go to the ChatGPT you're signed in to on this PC first: smarter, about 10 seconds slower, and it uses your ChatGPT plan. Your free brains answer when it can't. Even when this is off, Izuki asks it when every free brain is busy (after Connect all in Team)."
          icon={<MessageSquare size={14} strokeWidth={2.3} />}
        >
          <Toggle checked={!!settings.chatgpt_first} onChange={(v) => patch({ chatgpt_first: v })} />
        </Row>

        <div className="izk-divider my-3" />

        <Row
          label="Fallback brain"
          hint={
            (settings.brain_mode ?? "auto") === "one"
              ? "Not used: “Only my brain” is on."
              : (settings.brain_mode ?? "auto") === "backup"
                ? "Steps in only when your brain errors or says nothing for 20 seconds."
                : "Asked first when your brain is slow, busy or errors."
          }
          icon={<LifeBuoy size={14} strokeWidth={2.3} />}
        >
          <select
            className="izk-field izk-no-drag h-[32px] w-[152px] py-0 text-[11.5px]"
            disabled={(settings.brain_mode ?? "auto") === "one"}
            value={settings.fallback_provider ?? ""}
            onChange={(e) =>
              patch({ fallback_provider: (e.target.value || null) as ProviderId | null })
            }
          >
            <option value="">None</option>
            {settings.providers
              .filter((p) => p.id !== settings.active_provider)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
          </select>
        </Row>
      </Section>

      {/* ------------------------------------------------ hotkeys */}
      <Section id="settings-shortcuts" title="Shortcuts" group="Keys" foldable hint="Global — they work from any app, even full-screen games. Hold the talk key to speak a question; hold the dictate key to have what you say typed where your cursor already is.">
        <HotkeyRow
          label="Tuck Izuki away or bring it back (any app)"
          value={tuck.key}
          taken={otherHotkeys(hotkeys, "tuck")}
          problem={tuck.problem}
          onChange={(v) => setTuckKey(v)}
        />
        <div className="izk-divider" />
        <HotkeyRow
          label="Draw overlay"
          value={settings.hotkey_draw}
          taken={otherHotkeys(hotkeys, "draw")}
          onChange={(v) => patch({ hotkey_draw: v })}
        />
        <div className="izk-divider" />
        <HotkeyRow
          label="Quickdraw (hold)"
          value={settings.hotkey_quickdraw}
          taken={otherHotkeys(hotkeys, "quickdraw")}
          onChange={(v) => patch({ hotkey_quickdraw: v })}
        />
        <div className="izk-divider" />
        <HotkeyRow
          label="Push-to-talk (hold and talk, let go to send)"
          value={settings.hotkey_voice}
          taken={otherHotkeys(hotkeys, "voice")}
          onChange={(v) => patch({ hotkey_voice: v })}
        />
        <div className="izk-divider" />
        <HotkeyRow
          label="Ask bar (one box: type, press Enter)"
          value={settings.hotkey_ask ?? "Alt+Space"}
          taken={otherHotkeys(hotkeys, "ask")}
          onChange={(v) => patch({ hotkey_ask: v })}
        />
        <div className="izk-divider" />
        <HotkeyRow
          label="Hold to dictate (types where you are)"
          value={settings.hotkey_dictate}
          taken={otherHotkeys(hotkeys, "dictate")}
          onChange={(v) => patch({ hotkey_dictate: v })}
        />
        <Row
          label="Tidy what I dictate"
          hint="Takes out “um”, “you know”, false starts and words repeated by accident, and fixes punctuation. Off: exactly the words you said. Links, emails and code always go in untouched."
        >
          <Toggle checked={settings.dictate_tidy ?? true} onChange={(v) => patch({ dictate_tidy: v })} />
        </Row>
        <div className="izk-divider" />
        <HotkeyRow
          label="Quick Touch capsule"
          value={settings.hotkey_quick_touch ?? "Ctrl+Alt+Q"}
          taken={otherHotkeys(hotkeys, "quick_touch")}
          onChange={(v) => patch({ hotkey_quick_touch: v })}
        />
        <div className="izk-divider" />
        <HotkeyRow
          label="Replay last flow"
          value={settings.hotkey_replay}
          taken={otherHotkeys(hotkeys, "replay")}
          onChange={(v) => patch({ hotkey_replay: v })}
        />
        <div className="izk-divider" />
        <HotkeyRow
          label="Emergency stop — everything, every mode"
          value={settings.hotkey_panic}
          taken={otherHotkeys(hotkeys, "panic")}
          onChange={(v) => patch({ hotkey_panic: v })}
        />
      </Section>

      <QuickTouchCard />

      {/* ------------------------------------------------ execution */}
      <PermissionsCard />
      <Section id="settings-execution" title="Execution" group="Screen control" foldable hint="How the hand behaves once the plan comes back.">
        <Row
          label="In a hurry?"
          hint="One tap sets the three click-safety choices below. It never changes an AI key, the microphone or anything you typed."
        >
          <button
            type="button"
            aria-label="Set the recommended click-safety setup"
            onClick={recommendedClicks}
            className="izk-btn-primary izk-no-drag px-3 py-1.5 text-[11px] font-semibold"
          >
            Auto: recommended
          </button>
        </Row>
        {clicksAuto && (
          <div role="status" className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-izk-muted">
            <span>{clicksAuto.said}</span>
            <button
              type="button"
              aria-label="Undo the click-safety change"
              onClick={clicksAuto.undo}
              className="izk-pill izk-no-drag px-2 py-0.5 text-[10.5px] font-semibold"
            >
              Undo
            </button>
          </div>
        )}
        <p className="mt-1.5 text-[10.5px] leading-snug text-izk-muted">
          Recommended: Jarvis mode, so a click only lands on a control Izuki can name. Show the box, so you see each click before it happens. Confirm the plan first.
        </p>
        <div className="izk-divider" />
        <Row label="Control style" hint="Both press real buttons, links and tabs directly through Windows, and Izuki does what it can itself (dark mode, settings pages, folders, layouts) without clicking at all — your own mouse stays free. Jarvis mode only acts on real controls it can identify — never a guessed spot (it may still use the pointer on one of those that can't be pressed directly). Flexible may also click a spot by eye (games, drawing apps).">
          <select aria-label="Control style" className="izk-field izk-no-drag max-w-[165px] py-1 text-[11.5px]" value={settings.control_style} onChange={(e) => { setClicksAuto(null); patch({ control_style: e.target.value as typeof settings.control_style }); }}>
            <option value="mouse">Flexible — pointer when needed</option>
            <option value="precision">Jarvis mode — no mouse</option>
          </select>
        </Row>
        <Row label="Save AI credits" hint="One screen-model request at a time; try a backup after failure. Off allows a second model to race a slow reply.">
          <Toggle checked={settings.economy_mode} onChange={(v) => patch({ economy_mode: v })} />
        </Row>
        <Row label="Sharp eye for clicks" hint="When the AI picks a spot by eye instead of a known button, a model made for pointing looks again first and lands the click on the real button — never onto a Delete, Buy or Send it wasn't asked for. Sends that screenshot to Google Gemini with your Gemini key (free).">
          <Toggle checked={settings.sharp_eye} onChange={(v) => patch({ sharp_eye: v })} />
        </Row>
        <Row label="Use UI-TARS for that look" hint="ByteDance's screen model, through your OpenRouter key. Paid: about $0.0002 a look (5,000 looks for $1) — add a little credit at openrouter.ai first. Falls back to Gemini if it can't answer.">
          <Toggle checked={settings.sharp_eye_tars} disabled={!settings.sharp_eye} onChange={(v) => patch({ sharp_eye_tars: v })} />
        </Row>
        <Row label="Show where I'll click" hint="A box appears on what Izuki is about to click or type into, for half a second first — in every mode. Off: clicks happen straight away.">
          <Toggle checked={settings.click_highlight} onChange={(v) => { setClicksAuto(null); patch({ click_highlight: v }); }} />
        </Row>
        <div className="izk-divider" />
        <Row
          label="Hand travel time"
          hint="Lower is snappier, higher looks more human."
          icon={<Gauge size={14} strokeWidth={2.3} />}
        >
          <Slider
            value={settings.move_duration_ms}
            min={80}
            max={900}
            step={20}
            suffix="ms"
            onChange={(v) => patch({ move_duration_ms: v })}
          />
        </Row>
        <div className="izk-divider" />
        <Row
          label="Cursor trail"
          hint="A glowing trail behind the hand. Zero turns it off."
          icon={<MousePointer2 size={14} strokeWidth={2.3} />}
        >
          <Slider
            value={settings.trail_length}
            min={0}
            max={24}
            onChange={(v) => patch({ trail_length: v })}
          />
        </Row>
        <div className="izk-divider" />
        <Row
          label="Local OCR"
          hint="Reads text inside your marks before asking the model. Runs on-device."
          icon={<ScanText size={14} strokeWidth={2.3} />}
        >
          <Toggle checked={settings.ocr_enabled} onChange={(v) => patch({ ocr_enabled: v })} />
        </Row>
        <div className="izk-divider" />
        <Row
          label="Confirm before acting"
          hint="Show the plan and wait for you to approve it."
          icon={<Check size={14} strokeWidth={2.3} />}
        >
          <Toggle
            checked={settings.confirm_before_act}
            onChange={(v) => { setClicksAuto(null); patch({ confirm_before_act: v }); }}
          />
        </Row>
        <div className="izk-divider" />
        <Row
          label="Auto-save flows"
          hint="Every committed chain lands in the library."
          icon={<Save size={14} strokeWidth={2.3} />}
        >
          <Toggle checked={settings.autosave_flows} onChange={(v) => patch({ autosave_flows: v })} />
        </Row>
      </Section>

      {/* ------------------------------------------------ system */}
      <ThemePicker />
      <LayoutPicker />
      <Section id="settings-look" title="Chat & caption colours" group="Look" foldable hint="How the chat box, Izuki's replies and your words look on screen.">
        <Row label="Voice orb" hint="Choose your look: an orb, a 3D face, any .glb face you add, or your own face from Avaturn. Animates only while visible.">
          <span className="text-[11px] text-izk-muted">Pick below</span>
        </Row>
        <OrbStudio />
        <Row
          label="Text colours"
          hint={
            settings.chat_style === "auto" || !settings.chat_style
              ? "Auto: matches whatever is behind it — white on dark screens, black on light ones, a gradient on colourful ones."
              : settings.chat_style === "custom"
                ? "Your own text colour, on dark glass."
                : "Always this look, whatever is on screen."
          }
          icon={<Palette size={14} strokeWidth={2.3} />}
        >
          <Segmented<NonNullable<typeof settings.chat_style>>
            size="sm"
            value={settings.chat_style ?? "auto"}
            onChange={(v) => {
              patch({ chat_style: v });
              setChatLook(v);
            }}
            options={[
              { value: "auto", label: "Auto" },
              { value: "dark", label: "Dark" },
              { value: "light", label: "Light" },
              { value: "gradient", label: "Gradient" },
              { value: "custom", label: "Custom" },
            ]}
          />
        </Row>
        {settings.chat_style === "custom" && (
          <Row label="Custom text colour" hint="Pick any colour for the text." icon={<Palette size={14} strokeWidth={2.3} />}>
            <input
              type="color"
              value={settings.chat_color || "#7dd3fc"}
              onChange={(e) => {
                patch({ chat_style: "custom", chat_color: e.target.value });
                setChatLook("custom", e.target.value);
              }}
              className="izk-no-drag h-[30px] w-[54px] cursor-pointer rounded-[10px] border border-white/12 bg-transparent p-0.5"
            />
          </Row>
        )}
      </Section>

      <Section id="settings-system" title="Window & system" group="System" foldable>
        <Row
          label="Glass backdrop"
          hint="Acrylic blurs hardest; Mica is calmer and cheaper on battery."
          icon={<Layers size={14} strokeWidth={2.3} />}
        >
          <Segmented<BackdropMode>
            size="sm"
            value={settings.backdrop}
            onChange={(v) => patch({ backdrop: v })}
            options={[
              { value: "acrylic", label: "Acrylic" },
              { value: "mica", label: "Mica" },
              { value: "none", label: "Solid" },
            ]}
          />
        </Row>
        <div className="izk-divider" />
        <Row
          label="Start with Windows"
          hint="Izuki lives in the tray and stays out of the way."
          icon={<Power size={14} strokeWidth={2.3} />}
        >
          <Toggle
            checked={settings.start_with_windows}
            onChange={(v) => patch({ start_with_windows: v })}
          />
        </Row>
      </Section>

      <AutonomousCard />

      <BoostCard />

      <FlStudioCard />

      <AirCard />

      <div id="settings-phone"><PhoneCard /></div>

      <div id="settings-discord"><DiscordCard /></div>
      <AndroidCard />
      <div id="settings-tv"><TvCard /></div>
      <div id="settings-browser"><ExtensionCard /></div>

      <AccessCard />
      <SitesCard />
      <ActivityCard />
      <MyDataCard />

      {/* ------------------------------------------------ help */}
      <Section id="settings-help" title="Help" group="Help" foldable>
        <Row
          label="New here?"
          hint="Replay the quick welcome tour — setting up, talking, asking, drawing, memory."
          icon={<Compass size={14} strokeWidth={2.3} />}
        >
          <button
            type="button"
            onClick={() => setTourOpen(true)}
            className="izk-pill izk-no-drag h-[32px] px-3.5 text-[11.5px]"
          >
            Start tour
          </button>
        </Row>
        <Row
          label="Quit Izuki"
          hint="Close Izuki completely (it stops listening). You can also say “quit Izuki”. Open it again from the Start menu."
          icon={<Power size={14} strokeWidth={2.3} />}
        >
          <button
            type="button"
            onClick={() => void api.quitApp()}
            className="izk-pill izk-no-drag h-[32px] px-3.5 text-[11.5px] text-izk-danger"
          >
            Quit
          </button>
        </Row>
      </Section>

      <BugCard />
      {/* Owner-only dev tools: renders nothing in public builds (the command refuses). */}
      <DeveloperMode />
      <Section id="settings-updates" title="Updates" hint={`You have v${pkg.version}. Automatic checks, signed downloads, installation when you choose.`}>
        <UpdateControls />
      </Section>

      <FollowCard />

      <SupportCard />

      <p className="pb-1 text-center text-[10px] text-izk-muted/60">
        IZUKI v{pkg.version} · Free forever · Made with ❤️ by Solomon Nwachukwu
      </p>
    </CollapsibleSections>
  );
}

function LabelledField({
  label,
  value,
  onChange,
  placeholder,
  mono,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  mono?: boolean;
}) {
  return (
    <div>
      <div className="mb-1 text-[10.5px] font-semibold tracking-[0.02em] text-izk-muted">
        {label}
      </div>
      <input
        className={cx("izk-field izk-no-drag", mono && "font-mono text-[11.5px]")}
        value={value}
        spellCheck={false}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

/** Every global shortcut but this one, so the Shortcuts list can refuse a
 *  chord that already has a job. One chord, one action. */
function otherHotkeys(
  keys: Record<"draw" | "quickdraw" | "voice" | "dictate" | "replay" | "panic" | "ask" | "quick_touch" | "tuck", string>,
  mine: keyof typeof keys
): Array<[string, string]> {
  const named: Array<[keyof typeof keys, string]> = [
    ["tuck", "Tuck Izuki away"],
    ["draw", "Draw overlay"],
    ["quickdraw", "Quickdraw"],
    ["voice", "Push-to-talk"],
    ["dictate", "Hold to dictate"],
    ["replay", "Replay last flow"],
    ["panic", "Emergency stop"],
    ["ask", "Ask bar"],
    ["quick_touch", "Quick Touch"],
  ];
  return named
    .filter(([key]) => key !== mine && keys[key].trim())
    .map(([key, label]) => [keys[key], label] as [string, string]);
}

/** Click, then press the combo you want. Esc cancels. */
function HotkeyRow({
  label,
  value,
  onChange,
  taken = [],
  problem,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  /** The other shortcuts, so one chord can't be given two jobs — Windows
   *  keeps the first and quietly drops the second. */
  taken?: Array<[string, string]>;
  /** A plain note from the app when this key could not be registered. */
  problem?: string;
}) {
  const [capturing, setCapturing] = useState(false);
  const [clash, setClash] = useState("");
  const [notice, setNotice] = useState("");

  return (
    <Row
      label={label}
      icon={<Keyboard size={14} strokeWidth={2.3} />}
      hint={clash ? `That one already does “${clash}”. Pick another.` : notice || problem || undefined}
    >
      <button
        type="button"
        onClick={() => { setClash(""); setNotice(""); setCapturing(true); }}
        onBlur={() => setCapturing(false)}
        onKeyDown={(e) => {
          if (!capturing) return;
          e.preventDefault();
          e.stopPropagation();
          if (e.key === "Escape") {
            setCapturing(false);
            return;
          }
          const combo = shortcutFromKey(e);
          if (!combo) {
            // A key on its own would be taken from every app on the PC.
            if (!MODIFIER_KEYS.has(e.key)) {
              setNotice("Add Ctrl, Alt, Shift or Win — a key on its own would be taken from every other app. An F-key works alone.");
            }
            return;
          }
          setNotice("");
          const clashes = taken.find(([other]) => canonicalShortcut(other) === canonicalShortcut(combo));
          if (clashes) {
            setClash(clashes[1]);
            setCapturing(false);
            return;
          }
          setClash("");
          onChange(combo);
          setCapturing(false);
        }}
        className={cx(
          "izk-no-drag h-[30px] min-w-[132px] rounded-full border px-3 font-mono text-[11px] transition-all duration-200",
          capturing
            ? "border-izk-violet/60 bg-izk-violet/15 text-izk-violet"
            : "border-white/12 bg-white/6 text-izk-ink hover:bg-white/12"
        )}
      >
        {capturing ? "press keys…" : value.trim() || "not set — click to pick"}
      </button>
    </Row>
  );
}

async function openLink(url: string) {
  try {
    const { openUrl } = await import("@tauri-apps/plugin-opener");
    await openUrl(url);
  } catch {
    window.open(url, "_blank");
  }
}

/**
 * The builder's little tip jar — Izuki is free, and this is the one place
 * that says who made it and how to say thanks.
 */
/** Izuki's official accounts — the same name, @izukiapp, everywhere. */
const SOCIALS: Array<[string, string, string]> = [
  ["𝕏", "X", "https://x.com/izukiapp"],
  ["📸", "Instagram", "https://www.instagram.com/izukiapp"],
  ["🎵", "TikTok", "https://www.tiktok.com/@izukiapp"],
  ["▶️", "YouTube", "https://www.youtube.com/@izukiapp"],
  ["💼", "LinkedIn", "https://www.linkedin.com/company/izukiapp"],
  ["🐙", "GitHub", "https://github.com/nova-izuki/izuki"],
];

function FollowCard() {
  return (
    <Section title="Follow Izuki" hint="Tips, new features and what's coming — @izukiapp everywhere.">
      <div className="grid grid-cols-3 gap-1.5">
        {SOCIALS.map(([icon, name, url]) => (
          <button
            key={name}
            type="button"
            onClick={() => void openLink(url)}
            className="izk-no-drag flex items-center gap-1.5 rounded-[12px] border border-white/8 bg-white/4 px-2 py-2 text-left text-[11.5px] font-semibold text-izk-ink transition-colors hover:border-white/18 hover:bg-white/8"
          >
            <span className="text-[14px] leading-none">{icon}</span>
            <span className="truncate">{name}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => void openLink("https://izukinova.ai/links/")}
        className="izk-pill izk-no-drag mt-2 h-[28px] px-3 text-[11.5px]"
      >
        All links · izukinova.ai
      </button>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-izk-muted">
        {([
          ["Privacy", "privacy"],
          ["Terms", "terms"],
          ["Security & verify your download", "security"],
        ] as const).map(([label, page]) => (
          <button key={page} type="button" onClick={() => void openLink(`https://izukinova.ai/${page}/`)} className="izk-no-drag underline-offset-2 hover:text-izk-ink hover:underline">
            {label}
          </button>
        ))}
      </div>
    </Section>
  );
}

/**
 * The address would carry a key across the network unencrypted: plain http
 * to anywhere but this PC (as Rust's transport::key_may_go refuses it).
 */
function keyWouldTravelPlain(baseUrl: string): boolean {
  const url = baseUrl.trim();
  if (!/^http:\/\//i.test(url)) return false;
  try {
    const host = new URL(url).hostname.replace(/^\[|\]$/g, "").toLowerCase();
    const local = host === "localhost" || host === "::1" || host === "0.0.0.0" || host === "::" || /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host);
    return !local;
  } catch {
    return true;
  }
}

function SupportCard() {
  return (
    <Section id="settings-support" title="Support Izuki" className="izk-support mb-3 overflow-hidden rounded-[20px] p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[14px] bg-white/10 text-[22px]">
          ☕
        </div>
        <div className="min-w-0">
          <h3 className="text-[13.5px] font-bold tracking-[-0.01em] text-izk-ink">Buy the builder a coffee</h3>
          <p className="mt-1 text-[11.5px] leading-relaxed text-izk-muted">
            Izuki is free, and always will be. It's built by one person — Solomon — late at night, on a lot of
            coffee and a big dream. If Izuki made your day a little easier, a small tip keeps the next feature
            coming. 💚
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void openLink("https://cash.app/$louismane2")}
          className="izk-btn-primary izk-no-drag flex h-[32px] items-center gap-1.5 px-3.5 text-[11.5px]"
        >
          <Coffee size={13} strokeWidth={2.4} /> Tip $louismane2 on Cash App
        </button>
        <button
          type="button"
          onClick={() => void openLink("mailto:solotechsolutions1@gmail.com?subject=Izuki")}
          className="izk-pill izk-no-drag flex h-[32px] items-center gap-1.5 px-3.5 text-[11.5px]"
        >
          <Mail size={13} strokeWidth={2.4} /> Say hi to Solomon
        </button>
      </div>
    </Section>
  );
}
