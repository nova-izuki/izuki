/**
 * Typed bridge to the Rust core.
 *
 * Every call degrades gracefully when the page is opened in a plain browser
 * (plain `npm run dev`), so the glass panel can be designed without booting
 * the whole Tauri shell.
 */
import type {
  ApprovalEntry,
  ApprovalGrant,
  ApprovalKind,
  ApprovalRequest,
  ApprovalScope,
  DesktopBounds,
  DrawSession,
  Flow,
  Settings,
  VisionPlan,
  Watcher,
  Memory,
  PhoneStatus,
  DiscordStatus,
  CallStatus,
  AppsAnswer,
  Reminder,
  IslandStatus,
  Note,
  NoteLinks,
  VoiceCatalog,
  FoundKey,
  N8nImport, AirSafety, FreeSearch, StatusEvent,
  OrganizerPlan, OrganizerDone, OrganizerRestored, OrganizerLast} from "./types";

export const IS_TAURI =
  typeof window !== "undefined" &&
  ("__TAURI_INTERNALS__" in window || "__TAURI__" in window);

type Invoke = <T>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
type Listen = <T>(event: string, handler: (e: { payload: T }) => void) => Promise<() => void>;

let invokeImpl: Invoke | null = null;
let listenImpl: Listen | null = null;
let emitImpl: ((event: string, payload?: unknown) => Promise<void>) | null = null;

async function core() {
  if (!IS_TAURI) return null;
  if (!invokeImpl) {
    const [{ invoke }, { listen, emit }] = await Promise.all([
      import("@tauri-apps/api/core"),
      import("@tauri-apps/api/event"),
    ]);
    invokeImpl = invoke as Invoke;
    listenImpl = listen as unknown as Listen;
    emitImpl = emit as unknown as typeof emitImpl;
  }
  return { invoke: invokeImpl!, listen: listenImpl!, emit: emitImpl! };
}

/** Invoke a Rust command, or fall back to `whenMocked` outside Tauri. */
/** A textbook or lab Save my semester found (semester.rs). */
/** A learned skill (recipes.rs), with its real record. */
/** A skill replayed with no AI (replay.rs; the skills-check runner contract). */
export type SkillReplay = {
  status: "verified" | "failed" | "partial" | "blocked" | "needs_repair" | "unsupported";
  steps?: { index: number; status: string }[];
  checks?: { passed: boolean; observed: string }[];
  evidence?: { note?: string };
  /** AI calls the run used: 0, or 1 when a renamed control was re-picked. */
  modelCalls?: number;
  /** The step the AI re-aimed at a renamed control (saved only when verified). */
  repaired?: { index: number; from: string; to: string } | null;
};

export type Skill = {
  id: number;
  task: string;
  app: string;
  steps: string[];
  /** When it last worked, checked (ms); 0 = taught, not tried yet. */
  at: number;
  version: number;
  wins: number;
  fails: number;
  /** Runs where the person stepped in (stopped it or fixed a step). */
  helped: number;
  last_fail: number;
  fail_note: string;
  older: string[][];
};
const MOCK_SKILLS: Skill[] = [
  { id: 1, task: "save my notepad list as a file (sample)", app: "notepad.exe", steps: ["click the \"File\" menu item", "click the \"Save as\" menu item", "type \"shopping list\" into \"File name\"", "click the \"Save\" button"], at: Date.now() - 3600e3, version: 2, wins: 9, fails: 1, helped: 1, last_fail: Date.now() - 86400e3, fail_note: "after step 2: clicked the \"Save as\" menu item", older: [["press ctrl+s"]] },
  { id: 3, task: "rename my latest download (sample)", app: "explorer.exe", steps: ["click the \"Downloads\" item", "click the \"Rename\" button"], at: Date.now() - 7200e3, version: 1, wins: 1, fails: 0, helped: 0, last_fail: 0, fail_note: "", older: [] },
  { id: 2, task: "open my course page (sample)", app: "izuki browser", steps: ["open school.example.edu", "click \"Courses\""], at: 0, version: 1, wins: 0, fails: 0, helped: 0, last_fail: 0, fail_note: "", older: [] },
];

/** A book or lab found in your courses. `sure`: clear evidence; otherwise `why` says what little there was. */
export type SemesterBook = { name: string; url: string; course: string; sure: boolean; why: string };

export type LocalAiCheck = {
  pc: { ram_gb: number; gpu: string; vram_gb: number; free_disk_gb: number };
  pick: { model: string; size_gb: number; why: string } | null;
  online: boolean;
  ollama_installed: boolean;
  ollama_running: boolean;
  has_pick: boolean;
  ready_model: string | null;
  problem: string | null;
};
export type LocalAiProgress = { stage: "ollama" | "install" | "model"; text: string; done: number; total: number };
const MOCK_LOCAL_AI: LocalAiCheck = {
  pc: { ram_gb: 15.8, gpu: "NVIDIA GeForce RTX 3060", vram_gb: 12, free_disk_gb: 240 },
  pick: { model: "gemma4:12b", size_gb: 8, why: "Your NVIDIA GeForce RTX 3060 has 12 GB of its own memory, so gemma4:12b (8.0 GB) fits on it and answers quickly." },
  online: true,
  ollama_installed: false,
  ollama_running: false,
  has_pick: false,
  ready_model: null,
  problem: null,
};

export async function call<T>(
  cmd: string,
  args: Record<string, unknown> | undefined,
  whenMocked: () => T
): Promise<T> {
  const c = await core();
  if (!c) return whenMocked();
  return c.invoke<T>(cmd, args);
}

export async function on<T>(event: string, handler: (payload: T) => void): Promise<() => void> {
  const c = await core();
  if (!c) {
    const listener = (e: Event) => handler((e as CustomEvent<T>).detail);
    window.addEventListener(`izuki-preview:${event}`, listener);
    return () => window.removeEventListener(`izuki-preview:${event}`, listener);
  }
  return c.listen<T>(event, (e) => handler(e.payload));
}

export async function emit(event: string, payload?: unknown): Promise<void> {
  const c = await core();
  if (!c) { window.dispatchEvent(new CustomEvent(`izuki-preview:${event}`, { detail: payload })); return; }
  await c.emit(event, payload);
}

// ---------------------------------------------------------------------------
// Mock data — only ever used when the page is not inside Tauri.
// ---------------------------------------------------------------------------

export const MOCK_SETTINGS: Settings = {
  active_provider: "gemini",
  fallback_provider: "nvidia",
  brain_mode: "auto",
  providers: [
    {
      id: "ollama",
      label: "Ollama (local, offline)",
      base_url: "http://127.0.0.1:11434",
      model: "moondream",
      api_key: "",
      enabled: true,
    },
    {
      id: "gemini",
      label: "Gemini 2.5 Flash (free tier)",
      base_url: "https://generativelanguage.googleapis.com",
      model: "gemini-flash-latest",
      api_key: "",
      enabled: false,
    },
    {
      id: "openrouter",
      label: "OpenRouter (any vision model)",
      base_url: "https://openrouter.ai/api/v1",
      model: "google/gemma-4-31b-it:free",
      api_key: "",
      enabled: false,
    },
    {
      id: "openai",
      label: "OpenAI compatible",
      base_url: "https://api.openai.com/v1",
      model: "gpt-4.1-mini",
      api_key: "",
      enabled: false,
    },
    {
      id: "anthropic",
      label: "Anthropic Claude",
      base_url: "https://api.anthropic.com/v1",
      model: "claude-haiku-4-5-20251001",
      api_key: "",
      enabled: false,
    },
    {
      id: "nvidia",
      label: "NVIDIA NIM (free tier)",
      base_url: "https://integrate.api.nvidia.com/v1",
      model: "google/gemma-4-31b-it",
      api_key: "",
      enabled: false,
    },
    {
      id: "9router",
      label: "9Router or OmniRoute (local, free providers)",
      base_url: "http://localhost:20128/v1",
      model: "kr/claude-haiku-4.5",
      api_key: "",
      enabled: false,
    },
    {
      id: "xai",
      label: "Grok (xAI)",
      base_url: "https://api.x.ai/v1",
      model: "grok-4-fast-non-reasoning",
      api_key: "",
      enabled: false,
    },
    {
      id: "groq",
      label: "Groq (free, very fast)",
      base_url: "https://api.groq.com/openai/v1",
      model: "qwen/qwen3.8-27b",
      api_key: "",
      enabled: false,
    },
    {
      id: "mistral",
      label: "Mistral (free plan)",
      base_url: "https://api.mistral.ai/v1",
      model: "mistral-small-latest",
      api_key: "",
      enabled: false,
    },
    {
      id: "meta",
      label: "Meta Llama API (closed by Meta in July 2026)",
      base_url: "https://api.llama.com/compat/v1",
      model: "Llama-4-Maverick-17B-128E-Instruct-FP8",
      api_key: "",
      enabled: false,
    },
    {
      id: "custom",
      label: "Custom endpoint",
      base_url: "http://127.0.0.1:8080/v1",
      model: "local-vlm",
      api_key: "",
      enabled: false,
    },
  ],
  hotkey_draw: "Ctrl+Shift+Space",
  hotkey_replay: "Ctrl+Shift+R",
  hotkey_panic: "Ctrl+Shift+Q",
  hotkey_voice: "Ctrl+Super+Space",
  hotkey_quickdraw: "Ctrl+D",
  hotkey_dictate: "Ctrl+Alt+Space",
  hotkey_ask: "Alt+Space",
  dictate_tidy: true,
  freeze_screen: true,
  magnetic_hand: true,
  control_style: "mouse",
  orb_style: "liquid",
  orb_response: 1,
  automatic_update_checks: true,
  auto_update_download: false,
  economy_mode: true,
  ghost_hand: true,
  ocr_enabled: true,
  autosave_flows: true,
  confirm_before_act: false,
  move_duration_ms: 320,
  dry_run: true,
  voice_wake_enabled: false,
  chat_mode: false,
  execution_mode: "focus",
  follow_mode_enabled: false,
  action_hand_enabled: false,
  island_enabled: true,
  music_visuals: false,
  tv_host: "",
  tv_pair: "",
  tv_voice: true,
  tv_orb: "",
  lan_link: false,
  linked_devices: [],
  buddy_speaks: true,
  buddy_acts: true,
  buddy_breaks: true,
  recall_enabled: false,
  screen_time_enabled: true,
  keep_activity: true,
  focus_dims: false,
  sites_allowed: [],
  sites_blocked: [],
  home_city: "",
  learn_city: false,
  app_theme: "nova",
  app_theme_color: "",
  panel_layout: "stage",
  flows_keep_days: 1,
  wake_sensitivity: "normal",
  keep_reply: false,
  edge_glow: true,
  glow_only: false,
  island_suggestions: true,
  island_wave: "auto",
  island_always: false,
  island_hidden_v1: true,
  island_free: false,
  island_style: "default",
  island_size: "normal",
  island_opacity: 94,
  island_blur: 0,
  island_accent: "#22d3ee",
  island_shadow: true,
  island_light_glass: false,
  island_motion: true,
  island_auto_expand: false,
  tidy_dupes_auto: false,
  tidy_recycle_auto: false,
  close_orphans_auto: false,
  pc_care_alerts: true,
  sharp_eye: true,
  sharp_eye_tars: false,
  click_highlight: false,
  fl_key: "",
  mate_enabled: false,
  mate_pet: "cat",
  mate_chatty: "normal",
  mate_voice: false,
  mate_wander: true,
  mate_reset_v2: true,
  buddy_pet: "none",
  buddy_motion: "smooth",
  air_enabled: false,
  air_3d: false,
  air_mirror: false,
  air_gestures: [],
  air_mode: "balanced",
  air_control_mode: "hand",
  air_eye_sensitivity: "standard",
  air_eye_clicks: false,
  eye_stop_hotkey: "Ctrl+Alt+Shift+X",
  phone_remote: false,
  phone_terminal: false,
  air_bindings: {},
  air_game: false,
  air_game_keys: "arrows",
  auto_skip_ads: false,
  auto_reject_cookies: false,
  approval_mode: "smart",
  follow_hand_size: 16,
  backdrop: "acrylic",
  start_with_windows: false,
  trail_length: 12,
  onboarding_seen: true,
  default_draw_shape: "pen",
  ink_color: "auto",
  show_captions: true,
  speak_responses: true,
  voice_engine: "edge",
  voice_name: "af_heart",
  groq_api_key: "",
  cloud_voice: "",
  azure_speech_key: "",
  azure_speech_region: "eastus",
  elevenlabs_key: "",
  persona: "nova",
  persona_name: "",
  persona_voice: "",
  persona_style: "",
  voice_rate: 0,
  voice_pitch: 0,
  voices_v2: true,
  sphere_on_replies: true,
  mic_device: "",
  show_transcript: true,
  barge_in: true,
  send_bug_reports: true,
  duck_while_listening: true,
  dictation_autosend: false,
  cloud_ears: true,
  pc_boost: true,
  match_voice_face: true,
  pc_boost_auto: false,
  pc_boost_power_plan: false,
  speech_language: "auto",
  telegram_token: "",
  composio_api_key: "",
  call_enabled: false,
  call_token: "",
  composio_user_id: "",
  heads_up_email: true,
  heads_up_calendar: true,
  morning_brief: false,
  morning_brief_at: "08:00",
  heads_up_pc: true,
  heads_up_phone: true,
  heads_up_missions: true,
  missions_when_away: false,
  study_log: false,
  writing_style: "",
  learn_from_me: true,
  stripe_key: "",
  shopify_store: "",
  shopify_token: "",
  island_reactions: false,
  team_connected: false,
  chatgpt_first: false,
  quiet_hours: "",
  n8n_hooks: [],
  n8n_url: "",
  n8n_api_key: "",
  school_feeds: [],
  heads_up_school: true,
  telegram_chat_id: 0,
  telegram_code: "",
  discord_token: "",
  discord_user_id: "",
  phone_controls_pc: true,
  android_enabled: false,
  android_addr: "",
  adult_ok: false,
  chat_auto_run: false,
  local_no_thinking: false,
  follow_up_secs: 1800,
  chat_style: "auto",
  chat_color: "#7dd3fc",
};

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

let lastTypingPrefetch = 0;
let typingPrefetchTimer: ReturnType<typeof setTimeout> | undefined;

/** PC Boost's look at the PC (boost.rs). */
export interface CleanItem { id: string; name: string; kind: "bloat" | "startup"; recommended: boolean; scope: string }
export interface DeepReport { said: string; freed_mb: number; ram_freed_mb: number; closed: string[]; bloat: CleanItem[]; startup: CleanItem[]; skipped: string[] }
export interface BoostHealth {
  cpu: number;
  ram: number;
  ram_free_gb: number;
  lagging: boolean;
  hogs: Array<{ pid: number; name: string; cpu: number; mem_mb: number; window: boolean }>;
}

/** Smart Care (smartcare.rs): what's slowing the PC, worst first. */
export interface CareFix { label: string; op: string; risk: "look" | "safe" | "ask" }
export interface CareCause { key: string; level: "info" | "warn" | "bad"; title: string; why: string; fix: CareFix | null }
export interface CareReport {
  readings: { cpu_now: number; cpu_minute: number; looks: number; ram: number; ram_free_gb: number; drive: string; disk_free_gb: number; disk_total_gb: number; izuki_cpu: number; izuki_mem_mb: number };
  causes: CareCause[];
}

/** One line of PC Care's health check; `fix` is [button, Island op]. */
export interface CareCheck {
  key: string;
  label: string;
  ok: boolean;
  detail: string;
  fix: [string, string] | null;
}

/** FL Studio link status. */
export interface FlStatus {
  cable: string | null;
  script: boolean;
  fl_installed: boolean;
  fl_running: boolean;
  connected: boolean;
  problem: string | null;
}

/** A background service PC Care can turn off. */
export interface BackgroundService {
  id: string;
  name: string;
  why: string;
  kind: "security" | "privacy" | "speed";
  only_if: string | null;
  recommended: boolean;
  running: boolean;
  start: string;
}

const MOCK_SERVICES: BackgroundService[] = [
  { id: "RemoteRegistry", name: "Remote Registry", why: "Lets other computers on the network read and change this PC's settings.", kind: "security", only_if: null, recommended: true, running: false, start: "Automatic" },
  { id: "DiagTrack", name: "Connected User Experiences and Telemetry", why: "Sends usage data to Microsoft.", kind: "privacy", only_if: null, recommended: true, running: true, start: "Automatic" },
  { id: "XblGameSave", name: "Xbox Live Game Save", why: "Xbox Live cloud saves.", kind: "speed", only_if: "Leave it on if you play Xbox or Game Pass games on this PC.", recommended: false, running: true, start: "Manual" },
];

const MOCK_CARE: CareCheck[] = [
  { key: "antivirus", label: "Antivirus", ok: true, detail: "Windows Defender is on and up to date.", fix: null },
  { key: "firewall", label: "Firewall", ok: true, detail: "On for every network.", fix: null },
  { key: "drive", label: "Drive health", ok: true, detail: "Your drive is healthy.", fix: null },
  { key: "space:C:", label: "Space on C:", ok: false, detail: "Only 6.2 GB free of 475 GB — the PC slows down and updates fail when a drive is this full.", fix: ["Free up space", "ask:make my PC fast"] },
  { key: "restart", label: "Windows Update", ok: true, detail: "Nothing waiting on a restart.", fix: null },
];

/** Where the Island's camera leaves a picture for Chat to pick up. */
export const CAMERA_PICTURE_KEY = "izuki.camera-picture";
/** The Island's saved Ask conversations (its tabs). */
export const ISLAND_CHATS_KEY = "izuki.island-chats.v1";
/** The Island's Ask "Deep thinking" switch ("1" when on). */
export const ISLAND_DEEP_KEY = "izuki.island-deep";
/** An Island conversation waiting for Chat to carry on ("Continue in Chat"). */
export const ISLAND_TO_CHAT_KEY = "izuki.island-to-chat";

/** A mission (missions.rs): something to do while you're away. */
export interface TaskContract {
  version: number;
  objective: string;
  authorized_scope: "existing_permissions";
  success_criteria: string[];
  verification: "observed_requested_outcome";
  budget: { max_duration_ms: number; max_rounds: number; max_actions: number; max_requests: number };
}

export interface TaskCheckpoint {
  started_at: number;
  updated_at: number;
  phase: "running" | "returned" | "interrupted";
  usage: { elapsed_ms: number; rounds: number; actions: number; requests: number; stop_reason: "cancelled" | "deadline" | "rounds" | "actions" | "requests" | "checkpoint_failure" | null };
  journal_version?: number | null;
  journal_incomplete?: boolean;
  evidence?: ExecutionEvidence[];
}

export interface ExecutionEvidence {
  sequence: number;
  kind: "desktop_action" | "connected_tool" | "chat_tool";
  operation: string;
  account: string | null;
  started_at: number;
  finished_at: number | null;
  outcome: "in_flight" | "returned" | "failed" | "unknown";
}

export interface Mission {
  id: string;
  text: string;
  state: "waiting" | "paused" | "running" | "done" | "needs_you" | "needs_screen" | "stopped" | "partial" | "blocked" | "failed" | "unverified";
  outcome?: "unverified" | "verified" | "partial" | "needs_user" | "blocked" | "failed" | "cancelled";
  contract?: TaskContract | null;
  checkpoint?: TaskCheckpoint | null;
  attempts?: number;
  /** The person handed it the screen ("Do it on my screen"). */
  desktop_ok?: boolean;
  /** Asked for from the phone: no PC files or clipboard. */
  from_phone?: boolean;
  result: string;
  at: number;
}

/** One email that matters (headsup.rs InboxItem). */
export interface InboxItem {
  from: string;
  subject: string;
  /** "reply", "money", "delivery", "school", "work", "meeting", "security", "personal". */
  kind: string;
  action: string;
  urgent: boolean;
}
export interface InboxDigest {
  summary: string;
  items: InboxItem[];
  looked_at: number;
  skipped: number;
  /** Gmail addresses that were actually searched. */
  checked: string[];
  /** Accounts that could not be opened, with the reason. */
  failed: Array<[string, string]>;
  /** Every email from the last few days that was read, promotions included. */
  found: number;
  /** When it was checked (unix ms). */
  checked_at: number;
}
/** A routine (routines.rs). */
export interface Routine {
  id: string;
  task: string;
  every: string;
  at: string;
  phone: boolean;
  active: boolean;
  next: number;
  last_run: number;
  last_result: string;
  last_outcome: string;
  made: number;
  /** Set by “run it now”: runs once soon, on/off unchanged. */
  run_once?: boolean;
}
/** The Island's Vitals (vitals.rs). */
export interface IslandVitals {
  cpu: number;
  ram: number;
  /** [percent, plugged in], or null on a PC without a battery. */
  battery: [number, boolean] | null;
  online: boolean;
  /** Izuki's main process, MB. */
  izuki_mb: number;
  task: string;
  missions: [string, number] | null;
}
/** One Gmail account Izuki can (or should be able to) read. */
export interface MailAccount {
  id: string;
  address: string;
  /** "ok", "needs_sign_in", "unfinished", "error". */
  state: string;
  note?: string;
}
/** Something Izuki really sent for you (composio.rs Sent). */
export interface SentItem {
  app: string;
  what: string;
  to: string;
  subject: string;
  at: number;
}

/** A one-tap Windows look (winlook.rs). */
export interface LookPreset {
  id: string;
  name: string;
  blurb: string;
  accent: string;
  dark: boolean;
  /** Accent on the taskbar and Start. */
  bars: boolean;
  /** Accent on window title bars. */
  titles: boolean;
  /** CSS background that looks like its wallpaper. */
  preview: string;
}

/** Windows' look right now, plus the presets (winlook.rs). */
export interface LooksStatus {
  presets: LookPreset[];
  /** [name, "#rrggbb"] */
  swatches: [string, string][];
  accent: string;
  dark: boolean;
  glass: boolean;
  bars: boolean;
  titles: boolean;
  current: string | null;
  can_undo: boolean;
  /** Something to tell you after a change (e.g. how to turn Spotlight back on). */
  note?: string | null;
  /** Looks that change by themselves. */
  auto: LookAuto;
  /** Daily photo: the picture showing now. */
  photo?: LookPhoto | null;
  /** Recent photos, newest first. */
  history?: LookPhoto[];
  /** Photos kept in Pictures\Izuki Wallpapers. */
  favourites?: number;
}

/** Daily photo's picture of the day (winlook.rs `Photo`). */
export interface LookPhoto {
  day: string;
  file: string;
  /** "Bing" or "Windows Spotlight". */
  source: string;
  title: string;
  credit: string;
  accent: string;
  dark: boolean;
  turn: number;
  /** Where it is ("Mont Blanc massif, France"). */
  place?: string;
  /** The story behind it. */
  about?: string;
  id?: string;
  /** A small picture of it (a JPEG data URL). */
  thumb?: string;
  /** Kept in Pictures\Izuki Wallpapers. */
  kept?: boolean;
}

/** Looks that change by themselves (winlook.rs `Auto`). */
export interface LookAuto {
  mode: "off" | "daynight" | "shuffle" | "photo";
  /** Daily photo's pictures. */
  source: "both" | "bing" | "spotlight" | "favorites";
  /** Daily photo: minutes between photos (1440 = once a day). */
  photo_every_min?: number;
  day: string;
  night: string;
  /** "HH:MM", 24-hour. */
  day_at: string;
  night_at: string;
  every_min: number;
  /** Shuffle's looks (empty = all). */
  pool: string[];
  wallpaper: boolean;
  last: number;
}

/** A business in Empire (empire.rs). */
export interface Business {
  id: string;
  name: string;
  what: string;
  website: string;
  goals: string[];
  hours: string;
  checks: SiteCheck[];
}

/** A real website check (empire.rs). */
export interface SiteCheck {
  at: number;
  url: string;
  up: boolean;
  status: number;
  ms: number;
  https: boolean;
  bytes: number;
  title: string;
  issues: string[];
  broken: [string, string][];
  links_checked: number;
  error: string;
}

/** The Campus hub (campus.rs): [title, unix ms] pairs. */
export interface CampusHub {
  linked: boolean;
  past: [string, number][];
  coming: [string, number][];
  error: string | null;
}

/** A textbook on the shelf (textbook.rs). */
export interface Shelf {
  id: string;
  title: string;
  pages: number;
  chapters: Array<{ level: number; title: string; page: number }>;
  /** Still reading: [pages done, pages in all]. */
  reading: [number, number] | null;
  error: string | null;
}

/** Money (money.rs). */
export interface MoneyView {
  months: Array<{ month: string; money_in: number; money_out: number; categories: Array<[string, number]> }>;
  unusual: Array<{ date: string; desc: string; amount: number; why: string }>;
  subscriptions: Array<{ merchant: string; amount: number; last: string; went_up: [number, number] | null }>;
  watchlist: string[];
  transactions: number;
  recent: Array<{ date: string; desc: string; amount: number; category: string; source: string }>;
}

/** Stripe and Shopify, read only (shop.rs). */
export interface ShopView {
  stripe: { currency: string; today: number; today_count: number; month: number; month_count: number; refunded: number; available: number; pending: number; recent: Array<[number, string, number]> } | null;
  stripe_error: string | null;
  shopify: { currency: string; today_orders: number; today_total: number; month_orders: number; month_total: number; to_ship: number; recent: Array<[string, string, number, string]>; low_stock: Array<[string, number]> } | null;
  shopify_error: string | null;
}

/** Your study week (studytrack.rs). */
export interface StudyWeek {
  questions: number;
  cards: number;
  cards_right: number;
  notes: number;
  lectures: number;
  textbook: number;
  topics: Array<[string, number]>;
  days: number[];
  mistakes: Array<{ topic: string; q: string; a: string; missed: number; right: number }>;
}

/** Account health (accounts.rs). */
export interface AccountHealth {
  apps: Array<{
    app: string;
    name: string;
    accounts: Array<{ id: string; who: string; state: "working" | "linked" | "needs_sign_in" | "error"; note?: string }>;
    unfinished: number;
    duplicates: number;
  }>;
  not_linked: string[];
  at: string;
}

/** One source a deep research read (research.rs). */
export interface ResearchSource {
  n: number;
  title: string;
  url: string;
  site: string;
}

/** A deep-research update (research.rs). */
export interface ResearchUpdate {
  id: number;
  kind: "plan" | "search" | "read" | "skip" | "think" | "write" | "text" | "done" | "error";
  text: string;
  url?: string;
  site?: string;
  sources?: ResearchSource[];
}

/** One file a coding task changed (coding.rs). */
export interface CodingFile {
  path: string;
  added: number;
  removed: number;
}

/** A coding task's progress (coding.rs). */
export interface CodingUpdate {
  id: number;
  kind: "plan" | "workspace" | "todo" | "tool" | "test" | "review" | "text" | "changes" | "done" | "error";
  text: string;
  detail?: string;
  ok?: boolean;
  workspace?: string;
  files?: CodingFile[];
  diff?: string;
  todo?: [string, boolean][];
}

/** A Windows tweak (tweaks.rs): a switch, read live from Windows. */
/** A mood in plain words, matched to a look (winlook::vibe). */
export interface LookVibe {
  preset: string;
  name: string;
  /** A tweak pack that suits it ("gamer", "clean", "power"). */
  pack: string | null;
  /** The word that decided it. */
  word: string;
}

/** A Windhawk mod worth starting with (windhawk.rs). */
export interface WindhawkMod {
  id: string;
  name: string;
  what: string;
  win11: boolean;
}

export interface WindhawkStatus {
  installed: boolean;
  path: string | null;
  can_install: boolean;
  mods: WindhawkMod[];
  /** An install started earlier is still running. */
  installing: boolean;
}

/** How dark "dim the rest" makes everything but the window in front. */
export type DimLevel = "soft" | "medium" | "deep";

/** A saved window layout (arrange.rs). */
export interface SavedLayout {
  name: string;
  /** When it was saved (Unix seconds). */
  at: number;
  /** The apps in it, by their short names. */
  apps: string[];
}

/** The last tweak pack that can be undone (tweaks.rs). */
export interface PackUndoInfo {
  pack: string;
  name: string;
  at: number;
}

/** One line of "What Izuki did" (actlog.rs). */
export interface ActionEntry {
  /** Unix milliseconds. */
  at: number;
  /** screen, apps, style, files, messages, phone, system. */
  kind: string;
  text: string;
}

/** What Izuki keeps about you (mydata.rs). */
export interface MyDataSummary {
  files: number;
  bytes: number;
  folder: string;
}

export interface WindowsTweak {
  id: string;
  label: string;
  hint: string;
  /** Which Style → Tweaks group it's in. */
  group: string;
  /** Shows only after Windows Explorer restarts. */
  restart: boolean;
  on: boolean;
}

export const api = {
  extensionBrowsers: () => call<Array<{ id: string; name: string }>>("extension_browsers", undefined, () => []),
  prepareBrowserExtension: (browser: string) => call<{ folder: string; version: string; opened: boolean }>("prepare_browser_extension", { browser }, () => { throw new Error("Open Izuki's Windows desktop app to prepare the extension."); }),
  readChatAttachment: (name: string, data: string) => call<{ text: string; truncated: boolean; staged?: string | null }>("read_chat_attachment", { name, data }, () => { throw new Error("Reading PDF and Office files needs the Windows desktop app."); }),
  getSettings: () => call<Settings>("get_settings", undefined, () => MOCK_SETTINGS),
  saveSettings: (settings: Settings) =>
    call<Settings>("save_settings", { settings }, () => Object.assign(MOCK_SETTINGS, settings)),

  listFlows: () => call<Flow[]>("list_flows", undefined, () => []),
  runFlow: (id: string) => call<void>("run_flow", { id }, () => undefined),
  deleteFlow: (id: string) => call<void>("delete_flow", { id }, () => undefined),
  archiveFlows: (ids: string[]) => call<string>("archive_flows", { ids }, () => { throw new Error("Open the desktop app to clear saved flows."); }),
  restoreFlows: (token: string) => call<number>("restore_flows", { token }, () => 0),
  renameFlow: (id: string, name: string) =>
    call<void>("rename_flow", { id, name }, () => undefined),

  listWatchers: () => call<Watcher[]>("list_watchers", undefined, () => []),
  toggleWatcher: (id: string, enabled: boolean) =>
    call<void>("toggle_watcher", { id, enabled }, () => undefined),
  deleteWatcher: (id: string) => call<void>("delete_watcher", { id }, () => undefined),

  openOverlay: () => call<void>("open_overlay", undefined, () => undefined),
  closeOverlay: () => call<void>("close_overlay", undefined, () => undefined),
  setOverlayInteractive: (interactive: boolean) =>
    call<void>("set_overlay_interactive", { interactive }, () => undefined),
  /** Clickable only while the cursor is over a floating widget — no focus steal. */
  setOverlayHit: (hit: boolean, task = false) => call<void>("set_overlay_hit", { hit, task }, () => undefined),
  /** The latest Task Stage line, if the overlay mounted after it was sent. */
  taskStatus: async (): Promise<StatusEvent | null> => {
    const raw = await call<StatusEvent | string | null>("task_status", undefined, () => null);
    if (!raw) return null;
    if (typeof raw !== "string") return raw;
    // The native command caches the event payload as JSON; hand the stage a
    // real object, never a string it will call `.message` on.
    try { return JSON.parse(raw) as StatusEvent; } catch { return null; }
  },
  setOverlayWheel: (on: boolean) => call<void>("set_overlay_wheel", { on }, () => undefined),
  /** Bring the overlay up (click-through) if a caption needs somewhere to render. */
  showCaptionOverlay: () => call<void>("show_caption_overlay", undefined, () => undefined),
  /** Write a diagnostic line into the app's process log. */
  listMemories: () => call<Memory[]>("list_memories", {}, () => []),
  addMemory: (text: string) => call<Memory | null>("add_memory", { text }, () => null),
  deleteMemory: (id: string) => call<void>("delete_memory", { id }, () => undefined),
  /** How you write, as Izuki learned it: the sentence (null until enough messages) and the message count. */
  learnedStyle: () => call<[string | null, number]>("learned_style", {}, () => [null, 0]),
  /** Offline AI: this PC, the model that suits it, and Ollama's state (reads only). */
  localAiCheck: () => call<LocalAiCheck>("local_ai_check", {}, () => MOCK_LOCAL_AI),
  /** Install Ollama if needed and download `model`; progress comes as "izuki://local-ai". */
  localAiSetup: (model: string) => call<string>("local_ai_setup", { model }, () => `Offline AI is ready: ${model}.`),
  localAiCancel: () => call<void>("local_ai_cancel", {}, () => undefined),
  semesterFind: () =>
    call<SemesterBook[]>("semester_find", {}, () => [
      { name: "uCertify: Network+ (sample)", url: "https://www.ucertify.com/sample", course: "NET 220 (sample)", sure: true, why: "a textbook site" },
      { name: "Navigate 2 eBook (sample)", url: "https://navigate.jblearning.com/sample", course: "BIO 101 (sample)", sure: true, why: "a textbook site" },
      { name: "Week 3 PDF (sample)", url: "https://learn.example.edu/f/77", course: "BIO 101 (sample)", sure: false, why: "only “readings” around it" },
    ]),
  bookSave: (url: string | null) => call<string>("book_save", { url }, () => "Done. Saved 12 pages of the sample book to your Notes."),
  bookStop: () => call<string>("book_stop", {}, () => "Stopping after this page."),
  watchStart: () => call<void>("watch_start", {}, () => undefined),
  watchStop: () => call<string[]>("watch_stop", {}, () => ["in notepad.exe", "click the \"File\" menu item", "click the \"Save as\" menu item", "type \"shopping list\" into \"File name\"", "click the \"Save\" button", "then the window says \"shopping list - Notepad\""]),
  watchSave: (task: string, appName: string, steps: string[]) => call<void>("watch_save", { task, appName, steps }, () => undefined),
  skillsList: () => call<Skill[]>("skills_list", {}, () => MOCK_SKILLS),
  skillEdit: (id: number, task: string, steps: string[]) => call<Skill>("skill_edit", { id, task, steps }, () => ({ ...MOCK_SKILLS[0], id, task, steps, version: MOCK_SKILLS[0].version + 1 })),
  skillReplay: (id: number) =>
    call<SkillReplay>("skill_replay", { id }, () => ({ status: "needs_repair", steps: [{ index: 0, status: "passed" }, { index: 1, status: "needs_repair" }], evidence: { note: "step 2: no button “Save” on screen" } })),
  skillUndo: (id: number) => call<Skill>("skill_undo", { id }, () => ({ ...MOCK_SKILLS[0], id })),
  skillForget: (id: number | null) => call<void>("skill_forget", { id }, () => undefined),
  skillsExport: () => call<string>("skills_export", {}, () => "C:\Users\you\Downloads\Izuki skills (sample).json"),
  forgetLearnedStyle: () => call<void>("forget_learned_style", {}, () => undefined),
  /** Drop every memory mentioning `about`; resolves to how many went. */
  forgetMemories: (about: string) => call<number>("forget_memories", { about }, () => 0),
  clearMemories: () => call<void>("clear_memories", {}, () => undefined),

  /** Whether a cloud speech model (Groq or Gemini key) is set up. */
  cloudEarsReady: () => call<boolean>("cloud_ears_ready", undefined, () => false),
  /** What was said in a WAV clip (base64), per the cloud model. Rejects → use the on-device words. */
  cloudTranscribe: (wavB64: string) =>
    call<string>("cloud_transcribe", { wavB64 }, () => {
      throw new Error("Not running inside Izuki.");
    }),
  /** Turn other apps' sound down while listening (true), back up (false). */
  duckAudio: (on: boolean, source: "listening" | "speaking" = "listening") => call<void>("duck_audio", { on, source }, () => undefined),

  /** A key on the clipboard (Gemini, Groq, Composio…), if that's what's there. */
  clipboardKey: () => call<FoundKey | null>("clipboard_key", undefined, () => null),
  /** What kind of key some pasted text is, if it's one. */
  recogniseKey: (text: string) => call<FoundKey | null>("recognise_key", { text }, () => null),
  /** The user's n8n workflows that Izuki can run by name. */
  n8nImport: (address: string, apiKey: string) =>
    call<N8nImport>("n8n_import", { address, apiKey }, () => {
      throw new Error("Not running inside Izuki.");
    }),
  /** Every character and natural voice (voices.rs). */
  voiceCatalog: () => call<VoiceCatalog>("voice_catalog", undefined, () => ({ personas: [], voices: [] })),
  /**
   * A sample line in a voice (MP3 or WAV bytes). `persona` previews that
   * character as it comes; none = the current one with the user's tweaks.
   * Rejects with the exact reason a voice can't speak.
   */
  voiceTest: (engine: string, persona?: string | null, text?: string | null) =>
    call<ArrayBuffer>("voice_test", { engine, persona: persona ?? null, text: text ?? null }, () => {
      throw new Error("Not running inside Izuki.");
    }),
  /** One sentence in a cloud voice ("edge" | "orpheus" | "openai" | "gemini"), as audio. */
  speakCloud: (engine: string, text: string, mood?: string | null) =>
    call<ArrayBuffer>("speak_cloud", { engine, text, mood: mood ?? null }, () => {
      throw new Error("Not running inside Izuki.");
    }),

  /** Fast conversation lane: stream a reply (words arrive as EV.chatDelta). */
  chatStream: (id: number, history: Array<{ role: string; content: string }>, expressive = false) =>
    call<void>("chat_stream", { id, history, expressive }, () => undefined),
  /** Is the Izuki browser extension connected? */
  extStatus: () => call<boolean>("ext_status", undefined, () => false),
  extInfo: () => call<{ connected: boolean; version: string | null; latest: string; outdated: boolean }>("ext_info", undefined, () => ({ connected: false, version: null, latest: "", outdated: false })),
  /** The team room: the owner and the AIs on this PC (room.rs). */
  /** The Chat tab's open chat, in words, for the phone (livechat.rs). */
  chatMirror: (chat: { session: string; messages: { role: string; content: string }[] }) => call<void>("chat_mirror", { chat }, () => undefined),
  roomList: (limit = 200) => call<RoomMsg[]>("room_list", { limit }, () => []),
  /** Opens that AI's own sign-in in a window of its own (room.rs). */
  roomSignIn: (name: string) => call<void>("room_sign_in", { name }, () => undefined),
  roomSay: (text: string) => call<RoomMsg>("room_say", { text }, () => ({ at: Date.now(), from: "Owner", text })),
  roomAgents: () => call<RoomAgent[]>("room_agents", {}, () => [
    { name: "Izuki", found: true, answers: true, busy: false, note: "Answers @Izuki" },
    { name: "ChatGPT", found: true, answers: true, busy: false, note: "Answers @ChatGPT" },
    { name: "Claude", found: true, answers: true, busy: false, note: "Answers @Claude" },
    { name: "Gemini", found: false, answers: false, busy: false, note: "Not on this PC" },
    { name: "Freebuff", found: true, answers: false, busy: false, note: "Posts here by itself while it works" },
  ]),
  /** Nova Notes. */
  notesList: () => call<Note[]>("notes_list", undefined, () => []),
  notesFocus: (id: string, practice = false) => call<void>("notes_focus", { id, practice }, () => undefined),
  notesAnswer: (prompt: string) => call<string>("notes_answer", { prompt }, () => "Here is a study question based on your notes: how would you explain the main idea?"),
  notesLinks: (id: string) => call<NoteLinks>("notes_links", { id }, () => ({ out: [], back: [], shelf: [] })),
  notesLink: (from: string, to: string) => call<Note>("notes_link", { from, to }, () => { throw new Error("Linking notes needs the desktop app."); }),
  notesOrganize: (id: string, subject: string, chapter: string, topic: string) => call<Note>("notes_organize", { id, subject, chapter, topic }, () => { throw new Error("Organizing notes works in the desktop app."); }),
  notesRename: (id: string, title: string) => call<Note>("notes_rename", { id, title }, () => { throw new Error("Renaming notes works in the desktop app."); }),
  notesDelete: (id: string) => call<void>("notes_delete", { id }, () => undefined),
  notesJot: (text: string) => call<Note>("notes_jot", { text }, () => ({ id: "jot", title: `Quick note — ${text.slice(0, 48)}`, source: "Island", text, created_at: Date.now(), updated_at: Date.now(), cards: [], lesson: false })),
  notesCapture: () => call<Note>("notes_capture", undefined, () => { throw new Error("Notes work in the Izuki app on your PC."); }),
  notesLesson: (text: string) => call<Note>("notes_lesson", { text }, () => { throw new Error("no app"); }),
  notesFlashcards: (id: string) => call<Note>("notes_flashcards", { id }, () => { throw new Error("no app"); }),
  /** "Allow"/"no" for the change Izuki asked about out loud (null: none waiting). */
  chatAllowLast: (allow: boolean) => call<string | null>("chat_allow_last", { allow }, () => null),
  /** The Chat tab: the same lane, written rather than spoken. */
  chatStreamWritten: (id: number, history: Array<{ role: string; content: string; images?: string[] }>) =>
    call<void>("chat_stream", { id, history, expressive: false, written: true }, () => undefined),
  /** A request in the user's apps (email, calendar, …) — the Composio lane. */
  appsAsk: (history: Array<{ role: string; content: string }>) =>
    call<AppsAnswer>("apps_ask", { history }, () => ({
      text: "Apps only work inside the Izuki app.",
      links: [],
    })),
  /** Play something on YouTube (and skip its ads): the title it started, or null. */
  playYoutube: (query: string) =>
    call<string | null>("play_youtube", { query }, () => {
      throw new Error("Not running inside Izuki.");
    }),
  appsTest: (key: string) => call<void>("apps_test", { key }, () => undefined),
  /** What tidying the Desktop and Downloads would move (reads only). */
  organizerPlan: () =>
    call<OrganizerPlan>("organizer_plan", undefined, () => ({
      sources: [],
      moves: [],
      skipped: [],
      skipped_more: 0,
      bytes: 0,
      folders: [],
    })),
  /** Do exactly what the preview showed, after the user approved it. */
  organizerRun: (approved: string[]) =>
    call<OrganizerDone>("organizer_run", { approved }, () => {
      throw new Error("Organizing files only works inside Izuki on your PC.");
    }),
  /** Put every file of the last organization back. */
  organizerUndo: () => call<OrganizerRestored>("organizer_undo", undefined, () => ({ restored: 0, problems: [] })),
  /** The last organization that can still be undone. */
  organizerLast: () => call<OrganizerLast | null>("organizer_last", undefined, () => null),
  /** C:'s free space and what can safely go (storage.rs). */
  spaceOverview: () =>
    call<{ free_gb: number; total_gb: number; safe_mb: number }>("space_overview", undefined, () => ({ free_gb: 0, total_gb: 0, safe_mb: 0 })),
  /** Clear old temp files, crash reports and old caches; plain words back. */
  spaceClean: () => call<string>("space_clean", undefined, () => "This only works inside Izuki on your PC."),
  /** Apps linked through Composio ("gmail", "googlecalendar"…). */
  appsConnected: () => call<string[]>("apps_connected", undefined, () => ["gmail"]),
  /** A sign-in page for linking one app. */
  appsConnect: (toolkit: string) => call<string>("apps_connect", { toolkit }, () => "https://composio.dev"),
  /** Every linked app and account, really checked (accounts.rs); `fresh` skips the 5-minute memory. */
  accountsHealth: (fresh: boolean) => call<AccountHealth>("accounts_health", { fresh }, () => ({ apps: [], not_linked: [], at: "" })),
  /** Allow / No on a change the chat asked to make; what happened. */
  chatAction: (id: number, allow: boolean) => call<string>("chat_action", { id, allow }, () => (allow ? "Done." : "Not done.")),
  /** Show the Izuki browser (to sign in to a site once), optionally at `url`. */
  browserShow: (url?: string) =>
    call<void>("browser_show", { url: url ?? null }, () => void (url && window.open(url, "_blank"))),
  browserVideo: (action: "read" | "pause" | "play" | "slow" | "normal", showWindow = false, expectedVideo?: string) =>
    call<{ paused: boolean; rate: number; time: number; title: string; url: string; captions: string; focused: boolean; videoId: string }>("browser_video", { action, showWindow, expectedVideo }, () => { throw new Error("Open a video in the desktop Izuki browser first."); }),
  /** Send a sample heads-up. */
  headsupTest: () => call<void>("headsup_test", undefined, () => undefined),
  callStatus: () => call<CallStatus>("call_status", undefined, () => ({ state: "off", link: "", error: null })),
  discordStatus: () =>
    call<DiscordStatus>("discord_status", undefined, () => ({ bot: "", invite: "", paired: false, online: false, code: "123456", error: null })),
  discordTest: () => call<void>("discord_test", undefined, () => { throw new Error("Open the Windows app to test Discord delivery."); }),
  discordUnpair: () => call<Settings>("discord_unpair", undefined, () => MOCK_SETTINGS),
  phoneStatus: () =>
    call<PhoneStatus>("phone_status", undefined, () => ({ bot: "", paired: false, code: "123456", error: null })),
  phoneUnpair: () => call<Settings>("phone_unpair", undefined, () => MOCK_SETTINGS),
  remindersList: () => call<Reminder[]>("reminders_list", undefined, () => []),
  /** Find the TV on the Wi-Fi (fresh = look again). */
  tvFind: (fresh: boolean) =>
    call<{ host: string; name: string; on: boolean; allowed: boolean } | null>("tv_find", { fresh }, () => null),
  /** Show the orb's state (and words) on the Izuki TV channel, if it's open. */
  /** True when the TV is saying it (so the PC stays quiet). */
  tvShow: (state: string, text?: string) => call<boolean>("tv_show", { state, text: text ?? null }, () => false),
  /** What's open on the TV (Roku), for the status screen. */
  tvNow: () => call<string | null>("tv_now", undefined, () => null),
  /** The Izuki channel on the Roku: its version there, and this app's. */
  tvChannelStatus: () => call<{ installed: string; latest: string; roku: boolean }>("tv_channel_status", undefined, () => ({ installed: "", latest: "", roku: false })),
  /** Put this app's channel on the Roku (password: its developer password, saved here). */
  tvChannelUpdate: (password?: string) => call<string>("tv_channel_update", { password: password ?? null }, () => "Updating the TV only works in the Izuki app on your PC."),
  linkStatus: () =>
    call<{ running: boolean; ip: string | null; devices: Array<{ name: string; kind: string; added: string }> }>("link_status", {}, () => ({ running: false, ip: null, devices: [] })),
  linkForget: (name: string) => call<void>("link_forget", { name }, () => undefined),
  systemPulse: () =>
    call<{ cpu: number | null; memory: number | null; disk_free_gb: number | null; battery: [number, boolean] | null; online: boolean } | null>("system_pulse", {}, () => null),
  recallForget: () => call<void>("recall_forget", {}, () => undefined),
  /** A live activity's button: "open:…", "show:…", "copytext:…", "unzip:…". What to say back, if anything. */
  activityDo: (op: string) => call<string | null>("activity_do", { op }, () => null),
  copyAgain: (index: number) => call<boolean>("copy_again", { index }, () => false),
  /** Talk-to-type: put these words where the cursor is, in the app in front. */
  typeHere: (text: string) => call<boolean>("type_here", { text }, () => false),
  laterList: () => call<Array<{ id: string; text: string; done: boolean; added: number }>>("later_list", {}, () => []),
  laterAdd: (text: string) => call<string>("later_add", { text }, () => ""),
  laterDone: (id: string, done: boolean) => call<void>("later_done", { id, done }, () => undefined),
  laterRemove: (id: string) => call<void>("later_remove", { id }, () => undefined),
  /** "Open Netflix on the TV". What Izuki says back. */
  tvDo: (said: string) => call<string>("tv_do", { said }, () => "TV control works in the Izuki app on your PC."),
  /** The Island's look: what's playing, and whether a film/game is full screen. */
  islandStatus: () => call<IslandStatus>("island_status", undefined, () => ({ media: null, fullscreen: false, suggestions: [], context: "" })),
  /** What the overlay should be showing now (JSON of the last open), if it's up. */
  overlayState: () => call<string | null>("overlay_state", undefined, () => null),
  /** Music mode: the PC's sound level drives the orb (on/off). */
  musicMeter: (on: boolean) => call<void>("music_meter", { on }, () => undefined),
  /** Island audio level: continuous waveform flow for any PC sound. */
  islandAudioMeter: (on: boolean) => call<void>("island_audio_meter", { on }, () => undefined),
  /** The top video for a lesson topic: [watch link, title]. */
  lessonVideo: (query: string) => call<[string, string]>("lesson_video", { query }, () => { throw new Error("Lessons work in the Izuki app."); }),
  /** The Recycle Bin: [items, MB]; and emptying it (asked first in Settings). */
  recycleBinInfo: () => call<[number, number]>("recycle_bin_info", undefined, () => [0, 0]),
  /** PC Care's health check, now (a few seconds). */
  pcCareCheck: () => call<CareCheck[]>("pc_care_check", undefined, () => MOCK_CARE),
  /** The chosen voice failed: race the other voice services for this line (same gender). */
  voiceRace: (text: string, mood?: string | null) => call<string | null>("voice_race", { text, mood: mood ?? null }, () => null),
  /** The on-device voice to stand in for a cloud voice (same gender). */
  voiceFallback: () => call<string>("voice_fallback", undefined, () => "af_heart"),
  /** Air control: the real pointer to a normalized spot (0..1 over every monitor). */
  /** `eye`: the gaze pointer, which passes Rust's eye safety checks (airsafe.rs). */
  airPointer: (nx: number, ny: number, eye = false) => call<void>("air_pointer", { nx, ny, eye }, () => undefined),
  /** Air and Eye control's emergency stop: held input let go, Air saved as off. */
  airStop: () => call<void>("air_stop", undefined, () => undefined),
  /** Let go of held Air input without stopping Air (leaving Eye for Hand). */
  airRelease: () => call<void>("air_release", undefined, () => undefined),
  /** The person is turning Air on: re-arm after an emergency stop. Call before the setting. */
  airArm: () => call<void>("air_arm", undefined, () => undefined),
  /** Resume the eye pointer after a pause (never undoes an emergency stop). */
  airResume: () => call<boolean>("air_resume", undefined, () => false),
  /** Air and Eye control's safety state: stopped, paused (and why), ready. */
  airSafety: () =>
    call<AirSafety>("air_safety", undefined, () => ({ stopped: false, paused: null, ready: false, stop_key: "Ctrl+Alt+Shift+X", eye_mouse: false })),
  /** Air control: a pinch held still is still tracked (the native watchdog lets go only when tracking stops). */
  airAlive: () => call<void>("air_alive", undefined, () => undefined),
  /** Air control: press / let go of a mouse button. */
  airButton: (right: boolean, down: boolean) => call<void>("air_button", { right, down }, () => undefined),
  /** Two pinches in a row: a real double-click (opens desktop icons and files). */
  airDoubleClick: (sinceFirstMs: number) => call<void>("air_double_click", { sinceFirstMs }, () => undefined),
  /** Air control: scroll notches (down when positive). */
  airScroll: (amount: number) => call<void>("air_scroll", { amount }, () => undefined),
  /** The 3D app in front (Blender, Unity…) when Air's 3D controls are on, else null. */
  air3dApp: () => call<string | null>("air_3d_app", undefined, () => null),
  /** The app in front, and whether Windows blocks Izuki's clicks there (it runs as administrator). */
  airFront: () => call<{ app: string; blocked: boolean; unknown: boolean } | null>("air_front", undefined, () => null),
  /** Start / end turning the model in that 3D app (the right buttons and keys for it). */
  airGrip3d: (down: boolean) => call<boolean>("air_grip_3d", { down }, () => false),
  /** Scroll sideways under the pointer: right when positive. */
  airScrollSide: (amount: number) => call<void>("air_scroll_side", { amount }, () => undefined),
  /** Air control: a key combination ("ctrl+c"). */
  airKeys: (combo: string) => call<void>("air_keys", { combo }, () => undefined),
  /** Air control's keyboard: a key ("backspace", "enter") or letters, into the window you were typing in. */
  airKey: (key: string) => call<void>("air_key", { key }, () => undefined),
  /** Where an app's window is on screen (0..1 over every monitor), or null if it isn't open. */
  windowSpot: (name: string) => call<[number, number] | null>("window_spot", { name }, () => null),
  /** Air control's pen: open draw mode. */
  airDraw: () => call<void>("air_draw", undefined, () => undefined),
  /** Air control: the box around what's under a normalized spot (normalized). */
  airTarget: (nx: number, ny: number) => call<{ nx: number; ny: number; nw: number; nh: number; kind: string; field: boolean } | null>("air_target", { nx, ny }, () => null),
  /** Eye Control: the control a steady look settles on — under it, or the nearest within reach (normalized). */
  /** Practical mode: words said while a task runs ("I did it", "do it for me"); null when they're not about turns. */
  practicalSay: (said: string) => call<string | null>("practical_say", { said }, () => null),
  /** Practical mode: the Task Stage's "I did it" (true) / "Do it for me" (false). */
  practicalTurn: (done: boolean) => call<boolean>("practical_turn", { done }, () => false),
  /** Settings → Privacy: one change to the site rules, on the stored lists (their only way to change). */
  sitesChange: (op: "allow" | "block" | "forget", host: string) =>
    call<{ allowed: string[]; blocked: string[]; note: string }>("sites_change", { op, host }, () => ({ allowed: [], blocked: [], note: "" })),
  eyeTarget: (nx: number, ny: number) => call<{ nx: number; ny: number; nw: number; nh: number; kind: string; field: boolean } | null>("eye_target", { nx, ny }, () => null),
  /** Every control a steady look may mean, nearest first (eyePick.ts decides). */
  eyeTargets: (nx: number, ny: number, reach: number) => call<import("./eyePick").Near[]>("eye_targets", { nx, ny, reach }, () => []),
  /** 24/7 PC fast, live: when it last looked and what it last did by itself. */
  /** Dictated text with its grammar and punctuation fixed (unchanged if no brain answers). */
  /** Hold a key down / let it go (Air control's game controls). */
  airHold: (key: string, down: boolean) => call<void>("air_hold", { key, down }, () => undefined),
  /** What Izuki is really doing right now, in words. */
  inboxDigest: (fresh: boolean) =>
    call<InboxDigest>("inbox_digest", { fresh }, () => ({
      summary: "",
      items: [],
      looked_at: 0,
      skipped: 0,
      checked: [],
      failed: [],
      found: 0,
      checked_at: 0,
    })),
  /** The digest already made in the last hour, or null (never reads mail). The preview shows a made-up one. */
  inboxDigestCached: () =>
    call<InboxDigest | null>("inbox_digest_cached", undefined, () => ({
      summary: "",
      items: [{ from: "Sam (sample)", subject: "Friday's meeting", kind: "reply", action: "Confirm the time for Friday", urgent: true }],
      looked_at: 1,
      skipped: 0,
      checked: [],
      failed: [],
      found: 1,
      checked_at: 0,
    })),
  sentHistory: () => call<SentItem[]>("sent_history", undefined, () => []),
  /** The Island's Vitals tab (vitals.rs): measured, never estimated. */
  islandVitals: () =>
    call<IslandVitals>("island_vitals", undefined, () => ({ cpu: 12, ram: 48, battery: [80, false], online: true, izuki_mb: 210, task: "", missions: null })),
  /** What you've used most today (screen time), for the Island's Apps tab. */
  islandRecentApps: () => call<string[]>("island_recent_apps", undefined, () => ["Chrome", "YouTube", "VS Code"]),
  /** Every Gmail account Izuki can read (mail.rs), and which need signing in again. */
  mailAccounts: (fresh: boolean) =>
    call<{ accounts: MailAccount[]; duplicates: number }>("mail_accounts", { fresh }, () => ({ accounts: [], duplicates: 0 })),
  followUp: (text: string, days: number) => call<Reminder>("follow_up", { text, days }, () => ({ id: "", at: 0, text, alarm: false, repeat: "" }) as unknown as Reminder),
  /** Routines (routines.rs): things done by themselves on a schedule. */
  routinesList: () => call<Routine[]>("routines_list", undefined, () => []),
  routineSet: (id: string, on: boolean) => call<Routine[]>("routine_set", { id, on }, () => []),
  routineDelete: (id: string) => call<Routine[]>("routine_delete", { id }, () => []),
  missionsList: () => call<{ missions: Mission[]; running: boolean }>("missions_list", undefined, () => ({ missions: [], running: false })),
  missionAdd: (text: string) => call<Mission[]>("mission_add", { text }, () => []),
  missionRemove: (id: string) => call<Mission[]>("mission_remove", { id }, () => []),
  missionsClearDone: () => call<Mission[]>("missions_clear_done", undefined, () => []),
  missionsRun: () => call<boolean>("missions_run", undefined, () => false),
  missionRetry: (id: string) => call<Mission[]>("mission_retry", { id }, () => []),
  missionOnScreen: (id: string) => call<Mission[]>("mission_on_screen", { id }, () => []),
  missionControl: (id: string, action: "pause" | "resume" | "cancel" | "first") => call<Mission[]>("mission_control", { id, action }, () => []),
  missionSaveNote: (id: string) => call<string>("mission_save_note", { id }, () => "Saved to Izuki Notes ✓"),
  missionMakeDaily: (id: string, at: string) => call<string>("mission_make_daily", { id, at }, () => "On ✓"),
  /** End the phone remote from this PC (switches it off). */
  remoteEnd: () => call<void>("remote_end", undefined, () => undefined),
  lectureStart: (title: string) => call<string>("lecture_start", { title }, () => "test-lecture"),
  lecturePiece: (id: string, index: number, start: number, audio: string, mime: string) => call<void>("lecture_piece", { id, index, start, audio, mime }, () => undefined),
  lectureFinish: (id: string) => call<[string, string]>("lecture_finish", { id }, () => ["", ""]),
  lectureCancel: (id: string) => call<void>("lecture_cancel", { id }, () => undefined),
  lectureSoFar: (id: string) => call<string | null>("lecture_so_far", { id }, () => null),
  empireList: () => call<Business[]>("empire_list", undefined, () => []),
  empireSave: (business: Business) => call<Business[]>("empire_save", { business }, () => [business]),
  empireRemove: (id: string) => call<Business[]>("empire_remove", { id }, () => []),
  empireCheck: (id: string) => call<[SiteCheck, string]>("empire_check", { id }, () => { throw new Error("Website checks work in the Izuki app."); }),
  empireAttention: () => call<string>("empire_attention", undefined, () => "Nothing needs you right now."),
  textbookPick: () => call<string | null>("textbook_pick", undefined, () => null),
  textbookAdd: (path: string) => call<string>("textbook_add", { path }, () => "test-book"),
  textbookShelf: () => call<Shelf[]>("textbook_shelf", undefined, () => []),
  textbookRemove: (id: string) => call<void>("textbook_remove", { id }, () => undefined),
  textbookAsk: (text: string) => call<string>("textbook_ask", { text }, () => "📚 (preview) Add a PDF first."),
  moneyView: () => call<MoneyView>("money_view", undefined, () => ({ months: [], unusual: [], subscriptions: [], watchlist: [], transactions: 0, recent: [] })),
  moneyImport: () => call<string | null>("money_import", undefined, () => null),
  moneyClear: () => call<void>("money_clear", undefined, () => undefined),
  moneyWatch: (symbol: string, add: boolean) => call<string[]>("money_watch", { symbol, add }, () => []),
  moneyQuotes: () => call<string>("money_quotes", undefined, () => "(preview) no prices"),
  shopView: () => call<ShopView>("shop_view", undefined, () => ({ stripe: null, stripe_error: null, shopify: null, shopify_error: null })),
  studyMark: (topic: string, q: string, a: string, right: boolean) => call<void>("study_mark", { topic, q, a, right }, () => undefined),
  studyWeek: () => call<StudyWeek>("study_week", undefined, () => ({ questions: 0, cards: 0, cards_right: 0, notes: 0, lectures: 0, textbook: 0, topics: [], days: [0, 0, 0, 0, 0, 0, 0], mistakes: [] })),
  campusHub: () => call<CampusHub>("campus_hub", undefined, () => ({ linked: false, past: [], coming: [], error: null })),
  /** Yes / No on a waiting approval; `remember` keeps a permission for this kind in this app (approvals.rs). */
  approvalAnswer: (id: string, allow: boolean, remember = false) => call<string>("approval_answer", { id, allow, remember }, () => "Done"),
  approvalsList: () => call<ApprovalRequest[]>("approvals_list", undefined, () => []),
  approvalGrants: () => call<ApprovalGrant[]>("approval_grants", undefined, () => []),
  approvalGrantAdd: (g: { kind?: ApprovalKind | null; app?: string | null; site?: string | null; scope: ApprovalScope; hours?: number }) =>
    call<ApprovalGrant>("approval_grant_add", { kind: g.kind ?? null, app: g.app ?? null, site: g.site ?? null, scope: g.scope, hours: g.hours ?? null }, () => ({ id: "preview", kind: g.kind ?? null, app: g.app ?? null, site: g.site ?? null, scope: g.scope, until: null, created: Date.now(), uses: 0 })),
  approvalRevoke: (id: string) => call<boolean>("approval_revoke", { id }, () => true),
  approvalReset: () => call<void>("approval_reset", undefined, () => undefined),
  approvalHistory: (limit = 100) => call<ApprovalEntry[]>("approval_history", { limit }, () => []),
  doingNow: () => call<string>("doing_now", undefined, () => "Nothing right now."),
  polishText: (text: string) => call<string>("polish_text", { text }, () => text),
  tweaksList: () => call<WindowsTweak[]>("tweaks_list", undefined, () => []),
  tweakSet: (id: string, on: boolean) => call<WindowsTweak[]>("tweak_set", { id, on }, () => []),
  looksStatus: () => call<LooksStatus | null>("looks_status", undefined, () => null),
  lookApply: (id: string, wallpaper: boolean) => call<LooksStatus | null>("look_apply", { id, wallpaper }, () => null),
  /** The look for a mood in plain words ("cozy", "cyberpunk"); null when none fits. */
  lookVibe: (text: string) => call<LookVibe | null>("look_vibe", { text }, () => null),
  /** Arrange this screen's windows: "side", "focus", "columns" or "grid". */
  windowLayout: (kind: "side" | "focus" | "columns" | "grid") => call<string>("window_layout", { kind }, () => "Arranging windows works in the Windows app."),
  windowLayoutUndo: () => call<string>("window_layout_undo", undefined, () => ""),
  /** An arrangement (made here or by voice) can be put back. */
  windowLayoutCanUndo: () => call<boolean>("window_layout_can_undo", undefined, () => false),
  /** Saved window layouts ("Work", "Coding"), newest first. */
  layoutsSaved: () => call<SavedLayout[]>("layouts_saved", undefined, () => []),
  /** Save where every app window is now, under a name. */
  layoutSave: (name: string) => call<string>("layout_save", { name }, () => "Saving layouts works in the Windows app."),
  /** Put a saved layout back (opens apps that aren't running). */
  layoutRestore: (name: string) => call<string>("layout_restore", { name }, () => "Saved layouts work in the Windows app."),
  layoutForget: (name: string) => call<void>("layout_forget", { name }, () => undefined),
  /** How dark "dim the rest" is right now, or null when it's off (haze.rs). */
  dimState: () => call<DimLevel | null>("dim_state", undefined, () => null),
  /** Dim everything but the window in front ("soft" | "medium" | "deep"), or null to bring it back. */
  dimSet: (level: DimLevel | null) => call<string>("dim_set", { level }, () => "Dimming the rest works in the Windows app."),
  windhawkStatus: () => call<WindhawkStatus>("windhawk_status", undefined, () => ({ installed: false, path: null, can_install: false, mods: [], installing: false })),
  windhawkInstall: () => call<WindhawkStatus>("windhawk_install", undefined, () => ({ installed: false, path: null, can_install: false, mods: [], installing: false })),
  windhawkOpen: () => call<void>("windhawk_open", undefined, () => undefined),
  windhawkMod: (id: string) => call<void>("windhawk_mod", { id }, () => undefined),
  lookAccent: (colour: string) => call<LooksStatus | null>("look_accent", { colour }, () => null),
  lookSwitch: (name: string, on: boolean) => call<LooksStatus | null>("look_switch", { name, on }, () => null),
  lookUndo: () => call<LooksStatus | null>("look_undo", undefined, () => null),
  lookAuto: (auto: LookAuto) => call<LooksStatus | null>("look_auto", { auto }, () => null),
  /** Daily photo: a new photo now (`next`: a different one from today's). */
  lookPhotoNow: (next: boolean) => call<LooksStatus | null>("look_photo_now", { next }, () => null),
  lookPreview: (id: string) => call<string | null>("look_preview", { id }, () => null),
  /** Daily photo: keep the photo showing in Pictures\Izuki Wallpapers. */
  lookPhotoKeep: () => call<LooksStatus | null>("look_photo_keep", undefined, () => null),
  /** Daily photo: a recent photo again. */
  lookPhotoUse: (file: string) => call<LooksStatus | null>("look_photo_use", { file }, () => null),
  /** Daily photo: a big picture of a recent photo (a data URL). */
  lookPhotoPreview: (file: string) => call<string | null>("look_photo_preview", { file }, () => null),
  tweakPack: (id: string) => call<WindowsTweak[]>("tweak_pack", { id }, () => []),
  /** The last tweak pack that "Undo" would put back (null: none). */
  tweakPackLast: () => call<PackUndoInfo | null>("tweak_pack_last", undefined, () => null),
  /** Put back exactly what the last pack changed. */
  tweakPackUndo: () => call<{ said: string; tweaks: WindowsTweak[] }>("tweak_pack_undo", undefined, () => ({ said: "", tweaks: [] })),
  /** "What Izuki did": days with something on them, newest first ("2026-11-10"). */
  actionsDays: () => call<string[]>("actions_days", undefined, () => []),
  actionsDay: (day: string) => call<ActionEntry[]>("actions_day", { day }, () => []),
  actionsClear: () => call<void>("actions_clear", undefined, () => undefined),
  /** How much Izuki keeps about you, and where. */
  myDataSummary: () => call<MyDataSummary | null>("my_data_summary", undefined, () => null),
  /** "Take a copy of my data": a .zip in Downloads; its path. */
  myDataExport: (appData: Record<string, unknown> | null) => call<string>("my_data_export", { appData }, () => ""),
  myDataShow: (path: string) => call<void>("my_data_show", { path }, () => undefined),
  /** "Erase everything": Izuki closes, restarts and erases before loading anything. */
  eraseEverything: (keepKeys: boolean) => call<void>("erase_everything", { keepKeys }, () => undefined),
  restartExplorer: () => call<void>("restart_explorer", undefined, () => undefined),
  boostLive: () => call<{ on: boolean; looked_secs_ago: number | null; done_secs_ago: number | null; done: string | null }>("boost_live", undefined, () => ({ on: false, looked_secs_ago: null, done_secs_ago: null, done: null })),
  /** The desktop mate: where its character is (only clicks there are caught). */
  mateHot: (x: number, y: number, w: number, h: number) => call<void>("mate_hot", { x, y, w, h }, () => undefined),
  /** A line in the mate's own voice for what happened (null: no AI answered). */
  mateLine: (kind: string, detail: string, recent: string[]) => call<string | null>("mate_line", { kind, detail, recent }, () => null),
  foregroundApp: () => call<string>("foreground_app", undefined, () => ""),
  /** Is Izuki linked to FL Studio? */
  flStatus: () => call<FlStatus>("fl_status", undefined, () => ({ cable: null, script: false, fl_installed: true, fl_running: false, connected: false, problem: null })),
  /** One-time FL Studio setup; what's left to do in FL. */
  flSetup: () => call<string>("fl_setup", undefined, () => "Set up."),
  /** Background services worth turning off (a known list only). */
  servicesScan: () => call<BackgroundService[]>("services_scan", undefined, () => MOCK_SERVICES),
  /** Turn off the chosen services — Windows asks permission once. */
  servicesQuiet: (ids: string[]) => call<string>("services_quiet", { ids }, () => `Turned off ${ids.length} services.`),
  /** Put them back as they were. */
  servicesUndo: () => call<string>("services_undo", undefined, () => "Put them back."),
  /** The last health check, if one has run. */
  pcCareLast: () => call<CareCheck[] | null>("pc_care_last", undefined, () => null),
  recycleBinEmpty: () => call<string>("recycle_bin_empty", undefined, () => "The Recycle Bin is only in the Izuki app."),
  /** "Ask about this page" from the Island: the answer arrives on EV.pageAnswer. */
  /** Ask about the page in front — or, with `screen`, about the screen. `files`:
   * photos (data URLs), text files' words, or { kind: "screen" } for a fresh look. */
  pageAsk: (
    id: number,
    question: string,
    history: Array<{ role: "user" | "assistant"; content: string }>,
    files: Array<{ name: string; kind: "image" | "text" | "screen"; data: string }> = [],
    screen = false,
    /** Deep thinking: the brain takes its time and reasons it through. */
    deep = false
  ) => call<void>("page_ask", { id, question, history, files, screen, deep }, () => undefined),
  pageAskCancel: (id: number) => call<void>("page_ask_cancel", { id }, () => undefined),
  /** ⏮ ⏯ ⏭ for whatever is playing on the PC. */
  mediaControl: (action: "play" | "pause" | "next" | "previous") => call<boolean>("media_control", { action }, () => false),
  reminderRemove: (id: string) => call<void>("reminder_remove", { id }, () => undefined),
  boostHealth: () => call<BoostHealth>("boost_health", undefined, () => ({ cpu: 0, ram: 0, ram_free_gb: 0, lagging: false, hogs: [] })),
  smartcareNow: () => call<CareReport>("smartcare_now", undefined, () => ({
    readings: { cpu_now: 0, cpu_minute: 0, looks: 0, ram: 0, ram_free_gb: 0, drive: "C:", disk_free_gb: 0, disk_total_gb: 0, izuki_cpu: 0, izuki_mem_mb: 0 },
    causes: [{ key: "fine", level: "info", title: "Smart Care runs in the Izuki app on your PC", why: "Open Izuki to see what's slowing your PC down.", fix: null }],
  })),
  smartcareFix: (op: string) => call<string>("smartcare_fix", { op }, () => "Smart Care runs in the Izuki app on your PC."),
  voiceForFace: (male: boolean) => call<{ id: string; name: string; kokoro: string } | null>("voice_for_face", { male }, () => null),
  boostNow: () => call<string>("boost_now", undefined, () => "PC Boost only works inside the Izuki app."),
  boostDeep: () => call<DeepReport>("boost_deep", undefined, () => ({ said: "PC Boost only works inside the Izuki app.", freed_mb: 0, ram_freed_mb: 0, closed: [], bloat: [], startup: [], skipped: [] })),
  boostRemove: (bloat: string[], startup: string[]) => call<string>("boost_remove", { bloat, startup }, () => "PC Boost only works inside the Izuki app."),
  boostUndoStartup: () => call<string>("boost_undo_startup", undefined, () => "PC Boost only works inside the Izuki app."),
  boostAdmin: (startup: string[]) => call<string>("boost_admin", { startup }, () => "PC Boost only works inside the Izuki app."),
  boostPowerPlan: (on: boolean) => call<string>("boost_power_plan", { on }, () => { throw new Error("Power plans can only be changed inside the Windows app."); }),
  boostActivePowerPlan: () => call<string>("boost_active_power_plan", undefined, () => "unknown"),
  alarmSnooze: (text: string, minutes: number) => call<Reminder>("alarm_snooze", { text, minutes }, () => ({ id: "", at: 0, text })),
  chatCancel: (id: number) => call<void>("chat_cancel", { id }, () => undefined).catch(() => undefined),
  /** Deep research: updates arrive as EV.research tagged `id`; stop with chatCancel. */
  /** A question about Izuki itself — answered from its own release notes, never researched on the web. */
  aboutIzuki: (text: string) => call<boolean>("about_izuki", { text }, () => false).catch(() => false),
  researchStart: (id: number, question: string, history: Array<{ role: string; content: string }>, page?: string) =>
    call<void>("research_start", { id, question, history, page }, () => undefined),
  /** Coding mode: updates arrive as EV.coding tagged `id`; stop with chatCancel. */
  codingStart: (id: number, project: string, task: string, history: Array<{ role: string; content: string }>) =>
    call<void>("coding_start", { id, project, task, history }, () => {
      throw new Error("Coding mode works in the Izuki app on your PC.");
    }),
  codingApply: (name: string) => call<string>("coding_apply", { name }, () => { throw new Error("not in Izuki"); }),
  codingUndo: (name: string) => call<string>("coding_undo", { name }, () => { throw new Error("not in Izuki"); }),
  codingDiscard: (name: string) => call<string>("coding_discard", { name }, () => { throw new Error("not in Izuki"); }),
  /** The Windows folder picker; null when cancelled. */
  codingPickFolder: () => call<string | null>("coding_pick_folder", undefined, () => null),
  researchSave: (question: string, text: string) =>
    call<Note>("research_save", { question, text }, () => {
      throw new Error("Notes work in the Izuki app on your PC.");
    }),
  /** Connect to the paired Android phone. */
  androidConnect: () => call<string>("android_connect", undefined, () => { throw new Error("not in Izuki"); }),
  /** Do something on the phone from the PC ("… on my phone"). */
  androidDo: (prompt: string) => call<string>("android_do", { prompt }, () => { throw new Error("not in Izuki"); }),
  /** Live phone screen for the PC remote panel (a JPEG data URL). */
  androidScreen: () => call<string>("android_screen", undefined, () => { throw new Error("not in Izuki"); }),
  androidTap: (x: number, y: number) => call<void>("android_tap", { x, y }, () => { throw new Error("not in Izuki"); }),
  androidSwipe: (x1: number, y1: number, x2: number, y2: number, ms: number) => call<void>("android_swipe", { x1, y1, x2, y2, ms }, () => { throw new Error("not in Izuki"); }),
  androidKey: (name: string) => call<void>("android_key", { name }, () => { throw new Error("not in Izuki"); }),
  androidType: (text: string) => call<void>("android_type", { text }, () => { throw new Error("not in Izuki"); }),
  /** The wake-word models installed (file names) — the user's own. */
  listWakewords: () => call<string[]>("list_wakewords", {}, () => []),
  openWakewordsFolder: () => call<void>("open_wakewords_folder", {}, () => undefined),
  /** Copy freshly downloaded wake-word models in from Downloads; returns what was added. */
  importWakewords: () =>
    call<{ added: string[]; recordings: string[]; tflite: string[] }>("import_wakewords", {}, () => ({
      added: [],
      recordings: [],
      tflite: [],
    })),
  /** Keep a wake-word clip that wasn't understood (debug, newest dozen). */
  saveClip: async (name: string, wav: Uint8Array) => {
    if (!IS_TAURI) return;
    const { invoke } = await import("@tauri-apps/api/core");
    await invoke("save_clip", wav, { headers: { name } }).catch(() => undefined);
  },
  /** Start reading the screen now — the user is about to ask something. */
  prefetchScreen: () => call<void>("prefetch_screen", {}, () => undefined).catch(() => undefined),
  /** Same, from a keystroke — on the pause before you press Enter.
   *
   *  It used to fire on a timer every 6 seconds while typing. Reading a
   *  window's buttons takes about a second of real work, so that was a
   *  steady drip of background effort on a slow laptop — and the backend
   *  only reuses a walk under 3 seconds old, so by the time Enter came the
   *  warm-up had almost always gone cold. All of the cost, none of the gain.
   *
   *  Typing a message always ends in a pause, so: wait for a short gap in
   *  the keystrokes, then do it once. One walk per message instead of one
   *  every few seconds, and it's fresh exactly when it's needed. */
  prefetchWhileTyping: () => {
    clearTimeout(typingPrefetchTimer);
    typingPrefetchTimer = setTimeout(() => {
      const now = Date.now();
      // A floor as well, so holding a key down can't start a queue of walks.
      if (now - lastTypingPrefetch < 2000) return;
      lastTypingPrefetch = now;
      void api.prefetchScreen();
    }, 400);
  },

  /** "Report a problem": the user's words + recent log to the bug tracker.
   *  false = saved in the log file only (reports not set up yet). */
  reportBug: (what: string) => call<boolean>("report_bug", { what }, () => false),
  bugReportsReady: () => call<boolean>("bug_reports_ready", undefined, () => false),
  openLogFolder: () => call<void>("open_log_folder", undefined, () => undefined),
  log: (message: string) =>
    call<void>("frontend_log", { message }, () => console.log(message)).catch(() => undefined),

  desktopBounds: () =>
    call<DesktopBounds>("desktop_bounds", undefined, () => ({
      x: 0,
      y: 0,
      w: window.screen.width,
      h: window.screen.height,
      scale: window.devicePixelRatio,
    })),

  frozenFrame: () => call<string | null>("frozen_frame", undefined, () => null),

  /** How bright/colourful the screen is just around an overlay box. */
  screenBackdrop: (x: number, y: number, w: number, h: number, scale: number) =>
    call<{ luma: number; color: number }>("screen_backdrop", { x, y, w, h, scale }, () => ({ luma: 0, color: 0 })),

  /** Answer Izuki's "which one? circle it" question (null = skip). */
  answerHelp: (session: DrawSession | null) => call<boolean>("answer_help", { session }, () => false),

  submitDraw: (session: DrawSession) =>
    call<VisionPlan>("submit_draw", { session }, () => ({
      steps: [],
      summary: "Not running inside Izuki.",
      provider: "mock",
      model: "mock",
      latency_ms: 0,
    })),

  /** "Hey Izuki, …" or a typed chat line — no marks, just a look and an ask. */
  /** "Scroll down", "louder", "next song"…: done at once in Rust with no AI;
   *  the few words to say back, or null when it isn't one (instant.rs). */
  instantCommand: (said: string) => call<string | null>("instant_command", { said }, () => null),
  /** A mic that only sent silence: Windows' own reason (muted, turned down), or null. */
  micWindowsAdvice: () => call<string | null>("mic_windows_advice", {}, () => null),
  submitVoiceCommand: (prompt: string, recent?: Array<{ role: "user" | "assistant"; content: string }>) =>
    call<VisionPlan>("submit_voice_command", { prompt, recent: recent?.slice(-8) ?? null }, () => ({
      steps: [],
      summary: "Not running inside Izuki.",
      provider: "mock",
      model: "mock",
      latency_ms: 0,
    })),

  probeProvider: (id: string) =>
    call<string>("probe_provider", { id }, () => "Not running inside Izuki."),
  getProviderProbeConfig: (id: string) =>
    call<{config: import("./types").ProviderConfig; revision: string}>("get_provider_probe_config", { id }, () => {
      const config = MOCK_SETTINGS.providers.find(p => p.id === id);
      if (!config) throw new Error("Provider not configured");
      return {config, revision:"preview-only"};
    }),
  probeProviderAtRevision: (id: string, expectedRevision: string) =>
    call<{revision: string; response: string}>("probe_provider_at_revision", { id, expectedRevision }, () => { throw new Error("Not running inside Izuki."); }),

  /** Try the likely free models on this provider's key for real; the ones that answered, best first. */
  freeModelsSearch: (id: string) =>
    call<FreeSearch>("free_models_search", { id }, () => ({
      working: [
        { id: "meta/llama-4-maverick-17b-128e-instruct", sees: true, ms: 2400 },
        { id: "meta/llama-3.3-70b-instruct", sees: false, ms: 900 },
      ],
      listed: 82,
      tried: 7,
    })),

  cursorPos: () => call<[number, number]>("cursor_pos", undefined, () => [0, 0]),

  /** Open the compact capsule now (the Settings "Try it" button). */
  quickTouchShow: () => call<void>("quick_touch_show", undefined, () => undefined),

  /** Hey-only activation, after the wake detector has already fired. */
  quickTouchWake: () => call<void>("quick_touch_wake", undefined, () => undefined),

  /** An Air-control hand gesture opens the capsule (manual modes only). */
  quickTouchGesture: () => call<void>("quick_touch_gesture", undefined, () => undefined),

  /** The app, control and selection under the pointer when Quick Touch opens. */
  quickTouchContext: () =>
    call<{
      x: number;
      y: number;
      app: string;
      title: string;
      control: string;
      control_rect?: { x: number; y: number; w: number; h: number } | null;
      selection: string;
    }>("quick_touch_context", undefined, () => ({
      x: 0,
      y: 0,
      app: "",
      title: "",
      control: "",
      control_rect: null,
      selection: "",
    })),

  clipRegion: (region: { x: number; y: number; w: number; h: number }) =>
    call<string>("clip_region", { region }, () => ""),

  ghostPredict: () =>
    call<{ x: number; y: number; confidence: number; app: string } | null>(
      "ghost_predict",
      undefined,
      () => null
    ),

  panic: () => call<void>("panic_stop", undefined, () => undefined),
  /** Izuki is thinking/working/talking — Esc stops it only then. */
  setBusy: (busy: boolean) => call<void>("set_busy", { busy }, () => undefined),
  /** Stop the task in progress (no more clicks, no late answer). */
  cancelTask: () => call<void>("cancel_task", undefined, () => undefined),
  /** Pause after the current step; Resume continues the same plan. */
  pauseTask: () => call<boolean>("pause_task", undefined, () => false),
  /** Resume a paused task; false when nothing was paused. */
  resumeTask: () => call<boolean>("resume_task", undefined, () => false),
  /** Replay the last completed multi-step plan from the Task Stage. */
  rerunTask: () => call<boolean>("rerun_task", undefined, () => false),
  /** Developer self-test mode (IZUKI_SELFTEST=1). */
  selftestEnabled: () => call<string>("selftest_enabled", undefined, () => ""),
  /** Open a file Izuki made (the "Open" button on a result card). */
  openPath: (path: string) => call<void>("open_path", { path }, () => undefined),
  /** Instant skill: open an installed app by name (rejects if none matches). */
  openApp: (name: string) =>
    call<string>("open_app", { name }, () => {
      throw new Error("not in Izuki");
    }),
  /** Instant skill: open a web address in the default browser. */
  openUrl: (url: string) => call<void>("open_url", { url }, () => undefined),
  /** Close Izuki completely. */
  quitApp: () => call<void>("quit_app", undefined, () => undefined),

  showConfig: (tab?: string) => call<void>("show_config", { tab }, () => undefined),
};

// ---------------------------------------------------------------------------
// Event names — keep in sync with src-tauri/src/events.rs
// ---------------------------------------------------------------------------

/** One message in the team room. */
export type RoomMsg = { at: number; from: string; text: string; auto?: boolean };
/** An AI on this PC the team room can connect (room.rs `Agent`). */
/** sign_in: its last answer failed because it isn't signed in. */
export type RoomAgent = { name: string; found: boolean; answers: boolean; busy: boolean; note: string; sign_in?: boolean };

export const EV = {
  /** New messages in the team room (room.rs). */
  room: "izuki://room",
  roomAgents: "izuki://room-agents",
  /** Put the Island at the top centre / left / right (Settings → Island). */
  islandPlace: "izuki://island-place",
  overlayOpen: "izuki://overlay-open",
  overlayClose: "izuki://overlay-close",
  /** Gemini-style pointing: normalised regions a reply explains (brain.rs). */
  callouts: "izuki://callouts",
  /** A new task: clear what Izuki drew while explaining the last one. */
  penClear: "izuki://pen-clear",
  /** The running task's to-do list (brain.rs): [{ text, done }]. */
  taskTodo: "izuki://task-todo",
  frozenFrame: "izuki://frozen-frame",
  hand: "izuki://hand",
  status: "izuki://status",
  flowsChanged: "izuki://flows-changed",
  watchersChanged: "izuki://watchers-changed",
  navigate: "izuki://navigate",
  cursor: "izuki://cursor",
  pushToTalk: "izuki://push-to-talk",
  pushToTalkRelease: "izuki://push-to-talk-release",
  /** Rust opens the overlay and asks for the compact Quick Touch capsule. */
  quickTouch: "izuki://quick-touch",
  /** Frontend-only, overlay → config panel: pause wake while the capsule is open. */
  quickTouchActive: "izuki://quick-touch-active",
  dictate: "izuki://dictate",
  /** Rust → overlay: a live picture of Izuki's own window while a task works there ("" clears it). */
  taskShot: "izuki://task-shot",
  /** Every approval request, whenever one changes (approvals.rs). */
  approvals: "izuki://approvals",
  /** Rust → overlay: Alt+Space, open or close the ask bar. */
  askBar: "izuki://ask-bar",
  dictateRelease: "izuki://dictate-release",
  /** Fired when the quickdraw hotkey is released — the overlay submits
   * whatever's been sketched, or just quietly closes if nothing was. */
  quickdrawCommit: "izuki://quickdraw-commit",
  /** Frontend-only, same cross-window pattern as `listening`: a caption for
   * whatever Izuki just said, shown in the overlay. Gated by `show_captions`. */
  caption: "izuki://caption",
  /** Frontend-only: live mic loudness (0..1) during push-to-talk, ~20Hz, so
   * the overlay's voice ring can move with your voice. */
  voiceLevel: "izuki://voice-level",
  /** Frontend-only: live audio level (0..1) for Island waveform — music,
   * video, any PC sound. ~30Hz, drives the Island's continuous flow. */
  islandAudioLevel: "izuki://island-audio-level",
  /** A live line from the core while it works ("Asking Gemini…"). */
  trace: "izuki://trace",
  /** A piece of the answer to "Ask about this page" ({ id, text, done, error, page }). */
  pageAnswer: "izuki://page-answer",
  /** Frontend-only: a still from the Island's camera (a data: URL) for Chat
   * to attach to the next message. */
  chatPicture: "izuki://chat-picture",
  /** Frontend-only: an Island conversation for Chat to carry on. */
  chatImport: "izuki://chat-import",
  /** Words sent from the phone into the PC's open chat (call.rs /chat/say). */
  chatFromPhone: "izuki://chat-from-phone",
  /** A line of progress while FL Studio is being set up. */
  flSetup: "izuki://fl-setup",
  /** Frontend-only: the config panel just saved settings — the overlay
   * (which keeps no settings of its own) re-reads what it needs. */
  settingsChanged: "izuki://settings-changed",
  /** Frontend-only: put the chat bubble and oval chat back where they start. */
  resetFloating: "izuki://reset-floating",
  /** Frontend-only: the overlay asks the config panel (where the voice
   * engine lives) to say a line — one voice, never two talking at once. */
  say: "izuki://say",
  /** Buddy mode: Izuki speaking up by itself (buddy.rs). */
  buddy: "izuki://buddy",
  /** A request is on its way — get the voice ready (Bluetooth mic hold). */
  prepareVoice: "izuki://prepare-voice",
  /** Overlay → config panel: save these settings (the overlay can't). */
  patchSettings: "izuki://patch-settings",
  /** Your words live while you talk: TranscriptPayload ("" clears it). */
  transcript: "izuki://transcript",
  /** Overlay → config panel: handle this typed message ({id, text}). */
  runChat: "izuki://run-chat",
  /** Frontend-only, overlay → config panel: you pointed at a box with Air
   * control and it was clicked — listen, and type what's said into it. */
  airSay: "izuki://air-say",
  /** The 🤙 Air gesture: start listening (never stops a listen, unlike the talk key). */
  airCall: "izuki://air-call",
  /** A new email in the primary inbox (headsup.rs), for the Island's 📧 tile. */
  islandMail: "izuki://island-mail",
  /** The missions list changed (missions.rs). */
  missionsChanged: "izuki://missions-changed",
  /** "Nova, wave" / "dance" / "cheer": the character does it (Buddy.tsx). */
  buddyReact: "izuki://buddy-react",
  /** A phone is watching / controlling this PC (remote.rs): { device, controlling } or null. */
  remoteActive: "izuki://remote-active",
  /** Frontend-only, config panel → overlay: learn an Air gesture now ({name, action}). */
  airRecord: "izuki://air-record",
  /** Frontend-only, config panel → overlay: open Air control's guided test. */
  airTour: "izuki://air-tour",
  /** Frontend-only, config panel → overlay: start the nine-target eye calibration. */
  airEyeCalibrate: "izuki://air-eye-calibrate",
  /** Frontend-only, config panel → overlay: stop an unfinished calibration. */
  airEyeCancel: "izuki://air-eye-cancel",
  /** Frontend-only, config panel → overlay: re-collect one inconsistent target. */
  airEyeRetry: "izuki://air-eye-retry",
  /** Frontend-only, overlay → Settings: live eye-control status. */
  airEyeStatus: "izuki://air-eye-status",
  /** Rust-emitted (airsafe::voice): Eye Control was told "click" or a choice's number. */
  airEyeSay: "izuki://air-eye-say",
  /** Rust-emitted: Air/Eye control's safety state changed (stopped, paused, resumed). */
  airSafety: "izuki://air-safety",
  /** Frontend-only: another camera was picked for Air control — reopen it. */
  airCamera: "izuki://air-camera",
  /** Frontend-only: the moving character walks to a spot (0..1 over every monitor) and points. */
  buddyGoto: "izuki://buddy-goto",
  /** Config panel → overlay: that message is handled ({id}). */
  chatDone: "izuki://chat-done",
  /** The config panel got an overlay chat message (before it's done). */
  chatGot: "izuki://chat-got",
  /** Streamed words of a conversation reply (chat.rs). */
  chatDelta: "izuki://chat-delta",
  /** Deep research progress and answer (research.rs). */
  research: "izuki://research",
  /** Coding mode progress and its change (coding.rs). */
  coding: "izuki://coding",
  /** The one-tap replies to offer next (string[]). */
  suggestions: "izuki://suggestions",
  /** Custom wake words were added or removed — the detector reloads. */
  wakewordsChanged: "izuki://wakewords-changed",
  /** The hands-free voice sphere: OrbState. */
  orb: "izuki://orb",
  /** Memories were added or removed — the Memory list refreshes. */
  memoryChanged: "izuki://memory-changed",
  remindersChanged: "izuki://reminders-changed",
  alarm: "izuki://alarm",
  phoneChanged: "izuki://phone-changed",
  callChanged: "izuki://call-changed",
  discordChanged: "izuki://discord-changed",
  /** Frontend-only: Izuki's voice started (true) or stopped (false) talking. */
  speaking: "izuki://speaking",
  /** Cut Izuki off mid-sentence. Sent by the chat's stop button, the
   * caption's ×, a new command, and (from Rust) the Stop hotkey/tray item. */
  stopSpeaking: "izuki://stop-speaking",
  /** A Ctrl+D / draw-overlay request, handed to the one session (VoiceEngine). */
  runDraw: "izuki://run-draw",
  /** Izuki asks the user to show it something (payload: the question). */
  helpAsk: "izuki://help-ask",
  helpDone: "izuki://help-done",
  /** Frontend-only: a voice/chat command is out with the model (true) or back (false). */
  thinking: "izuki://thinking",
  /** Frontend-only signal — never emitted from Rust. "Hey Izuki, chat" in
   * follow mode needs to reach the overlay window's own floating widget,
   * which is a different webview from wherever the voice engine is running. */
  openFloatingChat: "izuki://open-floating-chat",
  /** Frontend-only, mirrors `openFloatingChat`'s cross-window pattern: the
   * mic lives in the config panel's `VoiceEngine`, but the "I'm listening"
   * indicator has to render in the overlay window. */
  listening: "izuki://listening",
  /** Frontend-only: hold-to-talk's waveform under the mouse — "listening",
   *  "loading" (let go, thinking) or "off". */
  talkWave: "izuki://talk-wave",
  wheel: "izuki://wheel",
} as const;
