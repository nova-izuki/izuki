/**
 * Shared vocabulary between the React windows and the Rust core.
 * Every field here has a matching serde field name in src-tauri/src/model.rs.
 */

export type ShapeKind = "box" | "arrow" | "circle" | "pen" | "text";

/** What the user wants Izuki to do with a given mark. */
export type Intent =
  | "auto"
  | "click"
  | "double_click"
  | "right_click"
  | "type"
  | "drag"
  | "watch"
  | "copy"
  | "scroll"
  | "hover"
  | "point"
  | "key"
  | "draw"
  | "open_app"
  | "open_url"
  | "search"
  | "play_youtube";

export interface Point {
  x: number;
  y: number;
}

/** A single mark drawn on the overlay, in virtual-desktop pixel space. */
export interface Mark {
  id: string;
  kind: ShapeKind;
  /** Axis-aligned bounds of the mark. */
  rect: { x: number; y: number; w: number; h: number };
  /** Freehand / arrow path. Arrows keep exactly two points. */
  points: Point[];
  intent: Intent;
  /** Position in a chain: 1 -> 2 -> 3. */
  order: number;
  /** Typed or dictated text attached to this mark. */
  text?: string;
  /** OCR harvested from inside the mark, filled in by the backend. */
  ocr?: string;
}

/** Everything the overlay hands to the brain when the user commits. */
export interface DrawSession {
  marks: Mark[];
  prompt: string;
  /** Bounds of the whole virtual desktop the marks were drawn on. */
  desktop: { x: number; y: number; w: number; h: number };
  createdAt: number;
}

/** One executable step the vision model returned. */
export interface ActionStep {
  action: Intent;
  x: number;
  y: number;
  /** Id of a real on-screen control the model picked — exact, not a guess. */
  target?: number | null;
  /** Drag destination as a control id. */
  target2?: number | null;
  x2?: number | null;
  y2?: number | null;
  text_to_type?: string | null;
  key?: string | null;
  scroll_amount?: number | null;
  confidence: number;
  reasoning: string;
  /** Set by the backend when UI Automation snapped the point to a real control. */
  snapped_to?: string | null;
  hover_first?: boolean;
}

export interface VisionPlan {
  steps: ActionStep[];
  summary: string;
  provider: string;
  model: string;
  /** Wall-clock milliseconds the provider took. */
  latency_ms: number;
  /** How the summary should sound when spoken. */
  mood?: string | null;
  /** Lasting facts about the user the model picked up (already saved). */
  remember?: string[];
}

/** Something Izuki remembers about the user. */
export interface Reminder {
  id: string;
  /** Due, Unix ms. */
  at: number;
  text: string;
  /** Rings until stopped (an alarm), rather than being said once. */
  alarm?: boolean;
  /** "" once, "daily", "weekdays", "weekends" or "mon,wed,fri". */
  repeat?: string;
  /** A repeating one's time on the clock ("02:30:00"); kept by the PC. */
  clock?: string;
}

export interface AppsAnswer {
  text: string;
  /** Sign-in links for apps not connected yet: [app, url]. */
  links: Array<[string, string]>;
}

export interface CallStatus {
  /** "off" | "downloading" | "starting" | "ready" | "error" */
  state: string;
  link: string;
  error: string | null;
}

export interface DiscordStatus {
  bot: string;
  /** Adds the bot to a server of yours (you can DM it after). */
  invite: string;
  paired: boolean;
  online: boolean;
  code: string;
  error: string | null;
}

export interface PhoneStatus {
  bot: string;
  paired: boolean;
  code: string;
  error: string | null;
}

export interface Memory {
  id: string;
  text: string;
  created_at: number;
}

/** The hands-free voice sphere's state ("hidden" puts it away). */
export type OrbState = "hidden" | "listening" | "thinking" | "speaking";

/** Your words as you speak them (`final` once you've finished). */
export interface TranscriptPayload {
  text: string;
  final: boolean;
}

/** A line for the voice, with the feeling to say it with. */
export interface SayPayload {
  text: string;
  mood?: string | null;
  /** A real answer (not an "On it."), so the sphere may show for it. */
  reply?: boolean;
  /** Keep a Bluetooth mic held (more of this reply follows). */
  quick?: boolean;
}

// ---------------------------------------------------------------------------
// Flows
// ---------------------------------------------------------------------------

export interface Flow {
  id: string;
  name: string;
  /** Application the flow was recorded against, e.g. "chrome.exe". */
  app: string;
  steps: ActionStep[];
  prompt: string;
  /** Data URL of the thumbnail captured at record time. */
  thumbnail?: string | null;
  created_at: number;
  last_run?: number | null;
  run_count: number;
  hotkey?: string | null;
}

// ---------------------------------------------------------------------------
// Watchers
// ---------------------------------------------------------------------------

export type WatcherCondition =
  | { kind: "pixel_color"; color: string; tolerance: number }
  | { kind: "region_changed"; threshold: number }
  | { kind: "text_appears"; text: string }
  | { kind: "text_disappears"; text: string }
  | { kind: "vision"; question: string };

export type WatcherAction =
  | { kind: "click"; x: number; y: number }
  | { kind: "run_flow"; flow_id: string }
  | { kind: "notify" }
  | { kind: "type"; text: string };

export interface Watcher {
  id: string;
  name: string;
  region: { x: number; y: number; w: number; h: number };
  condition: WatcherCondition;
  action: WatcherAction;
  /** Poll cadence in milliseconds. */
  interval_ms: number;
  enabled: boolean;
  /** Stop after the first trigger. */
  once: boolean;
  created_at: number;
  last_checked?: number | null;
  last_triggered?: number | null;
  trigger_count: number;
  status: "idle" | "watching" | "triggered" | "error";
  message?: string | null;
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export type ProviderId =
  | "ollama"
  | "gemini"
  | "openrouter"
  | "openai"
  | "anthropic"
  | "nvidia"
  | "9router"
  | "xai"
  | "groq"
  | "mistral"
  | "meta"
  | "custom";

export interface ProviderConfig {
  id: ProviderId;
  /** Display label shown in the settings list. */
  label: string;
  /** Base URL; for Ollama this is the local daemon. */
  base_url: string;
  model: string;
  api_key: string;
  enabled: boolean;
}

export type BackdropMode = "acrylic" | "mica" | "tabbed" | "none";

export type BrainMode = "auto" | "backup" | "one";

export interface Settings {
  /** Provider consulted first. */
  active_provider: ProviderId;
  /** Consulted when the active provider errors or times out. */
  fallback_provider: ProviderId | null;
  /** How Izuki uses the brains: "auto" (fastest, switches freely), "backup" (the fallback only when the chosen one can't answer), "one" (only the chosen brain). */
  brain_mode: BrainMode;
  providers: ProviderConfig[];

  hotkey_draw: string;
  hotkey_replay: string;
  hotkey_panic: string;
  /** Push-to-talk: press it, speak, and Izuki acts on it — no wake word needed. */
  hotkey_voice: string;
  /** Hold it, drag one mark anywhere on screen, let go — no toolbar, no window. */
  hotkey_quickdraw: string;
  /** Hold to dictate into whatever box you're already in. */
  hotkey_dictate: string;
  hotkey_ask?: string;
  /** Quick Touch: one press opens the compact contextual capsule. */
  hotkey_quick_touch?: string;
  /** manual_hey (all routes), manual (no wake stream) or hey (wake only). */
  quick_touch_activation?: "manual_hey" | "manual" | "hey";
  /** ctrl_right, right_hold, middle_hold, side1, side2 or off. A short right-click stays untouched. */
  quick_touch_gesture?: "ctrl_right" | "right_hold" | "middle_hold" | "side1" | "side2" | "off";
  /** click-to-record (default), hold-to-talk or continuous conversation. */
  quick_touch_recording?: "click" | "hold" | "continuous";
  /** Keep a small Quick Touch button at the bottom-right of the desktop. */
  quick_touch_floating?: boolean;
  /** Tidy dictation (fillers, false starts, grammar) before typing it. */
  dictate_tidy: boolean;

  /** Paint the captured frame behind the overlay so the screen looks frozen. */
  freeze_screen: boolean;
  /** Snap targets to real UI Automation controls before clicking. */
  magnetic_hand: boolean;
  control_style: "mouse" | "precision";
  orb_style: "liquid" | "ferrofluid" | "dew" | "ripple" | "constellation" | "particles" | "face" | "ferro" | "toon" | `toon:${string}` | `buddy:${string}` | `model:${string}`;
  orb_response: number;
  /** Each 3D face's look, as JSON { faceId: look } (see lib/faces.ts). */
  avatar?: string;
  /** The Roku's developer password, for updating the Izuki channel. */
  roku_dev_password?: string;
  /** Update the TV's Izuki channel by itself. */
  tv_channel_auto?: boolean;
  automatic_update_checks: boolean;
  /** Download an update by itself while the PC is idle (installing still waits for a click). */
  auto_update_download: boolean;
  economy_mode: boolean;
  /** Show the predicted next click after enough samples. */
  ghost_hand: boolean;
  /** Run OCR over marks before asking the model. */
  ocr_enabled: boolean;
  /** Every committed draw becomes a saved flow. */
  autosave_flows: boolean;
  /** Ask before executing a plan. */
  confirm_before_act: boolean;
  /** Pointer travel time in ms for the humanised cursor path. */
  move_duration_ms: number;
  /** Mock mode performs no real input; it only animates the hand. */
  dry_run: boolean;

  /** Always-listening "Hey Izuki" wake word. Off by default — it holds a live mic stream. */
  voice_wake_enabled: boolean;
  /** Show a typed chat box on the Draw tab instead of (or alongside) the mic. */
  chat_mode: boolean;
  /**
   * How a voice/chat command is carried out. "background" never touches the
   * person's cursor, keys or active window: every step goes through the page
   * (the extension) or Windows UI Automation, and a step that needs the real
   * mouse is done another way or reported as needing Focus. "focus" puts up
   * the same overlay the draw flow uses and may use the mouse and keys.
   */
  execution_mode: "background" | "focus";
  /** Automatic: the least disruptive way per step; the mouse only when nothing else works and you've paused. Overrides execution_mode. */
  execution_auto: boolean;

  /** Floating chat availability; legacy setting name retained. */
  follow_mode_enabled: boolean;
  /** Optional hand during active screen actions, off by default. */
  action_hand_enabled: boolean;
  /** The Island at the top of the screen (live activities). On by default. */
  island_enabled: boolean;
  /** When music plays, the orb comes up and flows with it. */
  music_visuals: boolean;
  /** App colour theme: auto, nova, ocean, sunset, forest, rose, gold, graphite, custom. */
  app_theme: string;
  /** The colour for the "custom" theme (#rrggbb). */
  app_theme_color: string;
  /** Panel layout: "stage" (NOVA: conversation, live task stage, floating dock) or "classic" (tab row). */
  panel_layout: "stage" | "classic";
  /** The TV's address on the home Wi-Fi ("" = find it). */
  tv_host: string;
  tv_pair: string;
  tv_voice: boolean;
  tv_orb: string;
  lan_link: boolean;
  linked_devices: Array<{ name: string; kind: string; token: string; added: number }>;
  buddy_speaks: boolean;
  buddy_acts: boolean;
  buddy_breaks: boolean;
  recall_enabled: boolean;
  screen_time_enabled: boolean;
  /** "What Izuki did": a local list of Izuki's actions (actlog.rs). */
  keep_activity: boolean;
  /** Focus mode also dims everything but the window in front (haze.rs). */
  focus_dims: boolean;
  /** Sites Izuki may act in though they look careful (bank, health…); and sites it never touches. */
  sites_allowed: string[];
  sites_blocked: string[];
  home_city: string;
  learn_city: boolean;
  /** Saved flows clear after this many days unused (0 = keep). */
  flows_keep_days: number;
  /** How sure the wake-word detector must be before it wakes. */
  wake_sensitivity: "relaxed" | "normal" | "strict";
  /** The Island may briefly offer help on its own (an error, a question, a video). */
  island_suggestions: boolean;
  /** The Island's waveform while music plays. */
  island_wave: "auto" | "silk" | "pillars" | "bars" | "mirror" | "neon" | "dots";
  /** Always at the top like an iPhone's Dynamic Island (not only on hover). */
  island_always: boolean;
  /** The one-time switch to "hidden until the mouse reaches the top" happened. */
  island_hidden_v1: boolean;
  /** Drag it anywhere on screen (off: along the top). */
  island_free: boolean;
  /** The Island's look (Windhawk-style themes). */
  island_style: "default" | "glass" | "bubble" | "squircle" | "outline" | "aero" | "nova" | "windows" | "dot" | "strip" | "notch" | "float";
  /** How big the Island is. */
  island_size?: "small" | "normal" | "large";
  /** Glass opacity, percent (50–100). */
  island_opacity?: number;
  /** Glass blur in px (0–24). */
  island_blur?: number;
  /** Accent colour for the rim and glow. */
  island_accent?: string;
  /** Draw the soft shadow (off is flatter and cheaper). */
  island_shadow?: boolean;
  /** A brighter, frostier glass for the Screen notch and Float. */
  island_light_glass?: boolean;
  /** Springy transitions; off is calm/low-power. */
  island_motion?: boolean;
  /** Open the task panel automatically when a task starts. */
  island_auto_expand?: boolean;
  /** A click picked by eye gets a second look from a pointing model (Gemini) first. */
  sharp_eye: boolean;
  /** Use UI-TARS (OpenRouter, paid) for that second look. */
  sharp_eye_tars: boolean;
  /** Box what Izuki is about to click, for half a second first. */
  click_highlight: boolean;
  /** FL Studio link key (written into FL's Izuki script). */
  fl_key: string;
  /** The desktop mate: your character living on the desktop. */
  mate_enabled: boolean;
  /** The moving character's pet: it follows along. */
  buddy_pet: "none" | "cat" | "dog";
  /** How the moving character plays its poses: held and blended, or frame by frame like an old game. */
  buddy_motion: "smooth" | "retro";
  /** The desktop mate was switched off once for everyone (1.0.89). */
  mate_reset_v2: boolean;
  mate_pet: string;
  mate_chatty: string;
  mate_voice: boolean;
  mate_wander: boolean;
  /** Air control: your hand in front of the camera drives the PC. */
  /** In 3D apps (Blender, Unity…), a pinch dragged turns the model. */
  air_3d?: boolean;
  /** Air control: a small camera window — you and your hand, with edge warnings. */
  air_mirror?: boolean;
  air_enabled: boolean;
  /** Your own Air gestures: a taught hand pose and what it does
   * ("keys:ctrl+s", "type:words", "say:a request"). */
  air_gestures: Array<{ name: string; pose: number[]; action: string }>;
  /** How the Air pointer follows your hand. */
  air_mode: "fast" | "balanced" | "precision";
  /** Air's single active lane: hand tracking (default) or eye tracking. */
  air_control_mode: "hand" | "eye";
  /** How quickly an eye look crosses the screen. */
  air_eye_sensitivity: "calm" | "standard" | "quick";
  /** Opt-in: two deliberate blinks click. A single blink never clicks. */
  air_eye_clicks: boolean;
  /** The emergency stop for Air and Eye control (default Ctrl+Alt+Shift+X). */
  eye_stop_hotkey: string;
  /** The linked phone may work this PC (trackpad, typing, keys, a look at the screen). */
  phone_remote: boolean;
  /** The paired phone may run PowerShell here (changes only after it confirms the exact command). */
  phone_terminal: boolean;
  /** What the quick gestures do (src/lib/airActions.ts); missing = the default. */
  air_bindings: Record<string, string>;
  /** Air control as a game controller (lean = arrow keys, pinch = Space). */
  air_game: boolean;
  air_game_keys: "arrows" | "wasd";
  /** Once a day, what has sat in the Recycle Bin for 30+ days is cleared for good. */
  tidy_recycle_auto: boolean;
  /** Close a background helper that has had no window for ten minutes. */
  close_orphans_auto: boolean;
  /** PC Care: the Island says when antivirus, firewall, space or a drive needs attention. */
  pc_care_alerts: boolean;
  /** Once a day, extra copies of the same download go to the Recycle Bin. */
  tidy_dupes_auto: boolean;
  /** Press "Skip ad" on YouTube by itself. */
  auto_skip_ads: boolean;
  /** Press "Reject all" on cookie banners by itself. */
  auto_reject_cookies: boolean;
  /** How Izuki asks before consequential actions (docs/APPROVALS.md). */
  approval_mode: "manual" | "smart" | "auto";
  /** Size of the follow-mode hand, in px. */
  follow_hand_size: number;

  backdrop: BackdropMode;
  start_with_windows: boolean;
  /** Hand cursor trail length, 0 disables the trail. */
  trail_length: number;

  /** Set once the first-run welcome tour has finished or been skipped. */
  onboarding_seen: boolean;

  /** Which mark shape a fresh draw session — and quickdraw — starts on. */
  default_draw_shape: ShapeKind;
  /** Ink for drawn marks: a hex colour, "auto" (per-shape colours) or "gradient" (per-shape gradients). */
  ink_color: string;
  /** Show a live caption of what Izuki is doing/saying near the hand. */
  show_captions: boolean;
  /** Keep Izuki's last answer on screen after the orb goes (until ×). */
  keep_reply: boolean;
  /** A line of light around the screen edges while Izuki listens, thinks and talks. */
  edge_glow: boolean;
  /** Only the glowing edges show Izuki is there — no orb or character. */
  glow_only: boolean;
  /** Speak responses out loud, independent of `show_captions`. */
  speak_responses: boolean;
  /**
   * "edge" (Microsoft's free natural voices, online), "natural" (Kokoro, on
   * this PC), "orpheus" (Groq), "openai" (ChatGPT), "gemini" (Gemini, free key)
   * or "system" (Windows).
   */
  voice_engine: "edge" | "natural" | "orpheus" | "openai" | "gemini" | "azure" | "elevenlabs" | "system";
  /** Kokoro voice id, e.g. "af_heart". */
  voice_name: string;
  /** Groq key for the Orpheus voice. */
  groq_api_key: string;
  /** Cloud voice name ("" = the character's own). */
  cloud_voice: string;
  /** Azure Speech key + region: the official, free route to the Natural voices. */
  azure_speech_key: string;
  azure_speech_region: string;
  /** ElevenLabs key (free plan's monthly allowance). */
  elevenlabs_key: string;
  /** Izuki's character (voices.rs): "nova", "leo", "rex"… */
  persona: string;
  /** The user's name for it ("" = the character's). */
  persona_name: string;
  /** A natural voice of the user's choosing ("" = the character's). */
  persona_voice: string;
  /** Extra personality, in the user's words. */
  persona_style: string;
  /** Speed (%) and pitch (Hz) on top of the character's. */
  voice_rate: number;
  voice_pitch: number;
  voices_v2: boolean;
  /** Show the voice sphere while Izuki answers typed/push-to-talk requests. */
  sphere_on_replies: boolean;
  /** Microphone name to listen with ("" = automatic). */
  mic_device: string;
  /** Show your own words live as you talk. */
  show_transcript: boolean;
  /** Talk over Izuki to interrupt it (it listens while it answers). */
  barge_in: boolean;
  /** Send error reports (no keys, screenshots or chats) so bugs get fixed. */
  send_bug_reports: boolean;
  /** Turn other apps' sound down while Izuki listens. */
  duck_while_listening: boolean;
  /** Spoken requests send as soon as they are transcribed (hands-free). */
  dictation_autosend: boolean;
  /** Double-check your words with a cloud speech model (Groq or Gemini key). */
  cloud_ears: boolean;
  /** PC Boost: notice a struggling PC and offer to speed it up. */
  pc_boost: boolean;
  /** Match the voice and the character's gender (off = my own choice). */
  match_voice_face: boolean;
  /** …and do the safe part (old temp files, hogging background helpers) by itself. */
  pc_boost_auto: boolean;
  /** Last confirmed Windows High Performance state, refreshed in PC Boost. */
  pc_boost_power_plan: boolean;
  /** Language Izuki should expect while listening; "auto" detects it. */
  speech_language: string;
  /** Telegram bot token from @BotFather — Izuki on your phone. */
  telegram_token: string;
  /** The paired Telegram chat (0 = none). */
  telegram_chat_id: number;
  /** The code sent to the bot once to pair. */
  telegram_code: string;
  /** Discord bot token — Izuki on your phone through Discord. */
  discord_token: string;
  /** The paired Discord user ("" = none). */
  discord_user_id: string;
  /** Let the paired phone do things on this PC. */
  phone_controls_pc: boolean;
  android_enabled: boolean;
  android_addr: string;
  adult_ok: boolean;
  chat_auto_run: boolean;
  /** Ollama answers without thinking first (faster); deep thinking still thinks. */
  local_no_thinking?: boolean;
  /** Your free Composio key — Izuki in Gmail, Calendar, Drive, Slack… */
  composio_api_key: string;
  /** "Call Izuki" — the hands-free phone page through a free tunnel. */
  call_enabled: boolean;
  call_token: string;
  composio_user_id: string;
  /** Heads-up: new emails as they arrive. */
  heads_up_email: boolean;
  /** Heads-up: a few minutes before a meeting. */
  heads_up_calendar: boolean;
  /** A short brief every morning. */
  morning_brief: boolean;
  /** "HH:MM" local time for the morning brief. */
  morning_brief_at: string;
  /** Heads-ups as Windows notifications on this PC. */
  heads_up_pc: boolean;
  /** Heads-ups sent to the paired phone. */
  heads_up_phone: boolean;
  /** Stripe restricted (read-only) key — stays on this PC. */
  stripe_key: string;
  /** Shopify store address and Admin API token (read only). */
  shopify_store: string;
  shopify_token: string;
  /** How the user writes, for drafts Izuki writes for them to send. */
  writing_style: string;
  /** Izuki learns your daily requests and how you write, on this PC. */
  learn_from_me: boolean;
  /** The character pops up beside the Island to point and cheer. */
  island_reactions: boolean;
  /** Team room: the AIs found on this PC answer when named there. */
  team_connected: boolean;
  /** Conversations answered by the owner's own ChatGPT first (room.rs ask_chatgpt). */
  chatgpt_first?: boolean;
  /** Every question and its answer saved to today's Study log note. */
  study_log: boolean;
  /** Heads-up when missions finish. */
  heads_up_missions: boolean;
  /** Waiting missions start by themselves after 10 minutes away. */
  missions_when_away?: boolean;
  /** "22:00-07:00", empty: off. Heads-ups wait and come as one summary. */
  quiet_hours: string;
  /** The user's n8n workflows, started by name. */
  n8n_hooks: N8nHook[];
  /** The user's n8n address and API key — to import their workflows. */
  n8n_url: string;
  n8n_api_key: string;
  /** Private calendar links (.ics) from Blackboard, Canvas… for due dates. */
  school_feeds: string[];
  /** Heads-up: school work due soon. */
  heads_up_school: boolean;
  /** How long a conversation waits for you before closing (seconds, 5…1800). */
  follow_up_secs: number;
  /** Chat/caption look: matched to the screen, or fixed. */
  chat_style: "auto" | "dark" | "light" | "gradient" | "custom";
  /** Text colour for `chat_style: "custom"`. */
  chat_color: string;
}

// ---------------------------------------------------------------------------
// Runtime events pushed from Rust
// ---------------------------------------------------------------------------

export interface DesktopBounds {
  x: number;
  y: number;
  w: number;
  h: number;
  scale: number;
}

export interface OverlayOpenPayload {
  desktop: DesktopBounds;
  freeze: boolean;
  mode: "draw" | "watch" | "preview" | "follow" | "quickdraw";
  /** The mark shape to start on — only set for `mode: "quickdraw"`. */
  shape?: ShapeKind | null;
}

/** Gemini-style pointing: one region a reply explains, 0–1000 across the
 *  screenshot, so the same numbers chip correctly on any screen size. */
export interface Callout {
  /** One short spoken label — “Save button”, “Step 2”. */
  label: string;
  /** Left/top edge and size, 0–1000 across the whole screenshot. */
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Push-to-talk state, sent from the config panel's mic to the overlay. */
export interface ListeningPayload {
  active: boolean;
  /** Legacy follow preference: keeps the floating chat available. */
  follow: boolean;
}

/** One line Izuki said, for the overlay's live caption box. */
export interface CaptionPayload {
  text: string;
  /** Reveal word-by-word at speaking pace (voice is on) vs. near-instantly. */
  paced: boolean;
  /** The voice's real pace, measured from its first audio — the words keep step with it. */
  msPerWord?: number;
}

/** Real cursor position, virtual-desktop pixels — driving the hand in follow mode. */
export interface CursorPosition {
  x: number;
  y: number;
}

export interface HandCommand {
  /** Virtual-desktop coordinates the hand should travel to. */
  x: number;
  y: number;
  /** Set for drags — where the sketchy arrow should point to. */
  x2?: number | null;
  y2?: number | null;
  action: Intent;
  duration_ms: number;
  label?: string | null;
  /** For "draw": circle, box, underline, arrow or note — and a note's words. */
  shape?: string | null;
  text?: string | null;
  /** The desktop's real pixel bounds when sent — the overlay maps points with these. */
  desktop?: DesktopBounds | null;
  /** "Show where I'll click" is on: box the spot first. */
  highlight?: boolean;
}

export interface StatusEvent {
  kind: "info" | "working" | "success" | "error";
  message: string;
  detail?: string | null;
}

/** One of the user's n8n workflows (a webhook Izuki can call by name). */
export interface N8nHook {
  name: string;
  url: string;
}

// ---------------------------------------------------------------------------
// Voices and characters (voices.rs)
// ---------------------------------------------------------------------------

export interface Persona {
  id: string;
  name: string;
  /** Everyday · Accents · Languages · Characters */
  group: string;
  blurb: string;
  /** Natural (Edge) voice, e.g. "en-GB-SoniaNeural". */
  voice: string;
  rate: number;
  pitch: number;
  /** On-device (Kokoro) voice for when offline. */
  kokoro: string;
  orpheus: string;
  openai: string;
  /** e.g. "en-NG", "es-ES". */
  lang: string;
  style: string;
  sample: string;
  /** Swears and roasts. */
  spicy: boolean;
}

export interface VoiceCatalog {
  personas: Persona[];
  voices: Array<{ id: string; label: string }>;
}

/** One free model on the person's key that answered a real request (freebrains.rs). */
export interface FreeModel {
  id: string;
  /** Shown a picture, it said what was in it: it can drive the screen. */
  sees: boolean;
  /** How long its short test answer took. */
  ms: number;
}

/** What a search of the person's key found. */
export interface FreeSearch {
  /** Best for Izuki first: screen models, then chat-only ones. */
  working: FreeModel[];
  listed: number;
  tried: number;
}

/** A key the user just copied (keys.rs). */
export interface FoundKey {
  kind: "gemini" | "groq" | "openrouter" | "xai" | "nvidia" | "anthropic" | "openai" | "composio" | "telegram";
  label: string;
  key: string;
}

export interface N8nImport {
  hooks: N8nHook[];
  /** Workflows left out, and why. */
  skipped: string[];
}

/** A Nova Note: study notes kept on this PC. */
/** One note pointing at another. */
export interface NoteLink {
  id: string;
  title: string;
  /** What the note called it, which may not be its exact title. */
  said: string;
}

/** A note's place in the web of notes. */
export interface NoteLinks {
  /** Notes this one points at. */
  out: NoteLink[];
  /** Notes that point here. */
  back: NoteLink[];
  /** Filed in the same chapter, without anyone writing a link. */
  shelf: NoteLink[];
}

export interface Note {
  id: string;
  title: string;
  text: string;
  source: string;
  created_at: number;
  updated_at: number;
  /** Flashcards: [question, answer]. */
  cards: Array<[string, string]>;
  /** Teacher mode's running lesson note. */
  lesson: boolean;
  context?: { subject: string; chapter: string; topic: string };
  entries?: Array<{ kind: string; topic: string; text: string; source: string; at: number; source_digest?: string }>;
}

/** What's playing on the PC, as the Island shows it. */
export interface NowPlaying {
  title: string;
  artist: string;
  /** "Spotify", "Chrome", "Media Player"… */
  app: string;
  playing: boolean;
  /** Cover art as a data: URL, when the player shares one. */
  art?: string;
}

export interface IslandStatus {
  media: NowPlaying | null;
  /** A film or game fills the screen — the Island steps aside. */
  fullscreen: boolean;
  /** One-tap help for what's in front ("Explain this video"). */
  suggestions: Suggestion[];
  /** Changes when the app or page in front changes. */
  context: string;
  /** Something just copied, and what to do with it ("Translate what you copied"). */
  clip?: Suggestion[];
  /** Seconds left in a focus session. */
  focus_left?: number | null;
  /** Live activities: timers, downloads, screenshots, charging. */
  activities?: Activity[];
  /** The last few things copied (newest first). */
  copies?: string[];
  /** The weather now where the user lives: [place, °C, "🌤️ partly cloudy"]. */
  weather?: [string, number, string] | null;
  /** The page's title when a web browser is in front ("Ask about this page"). */
  page?: string | null;
  /** Missions running right now: [the current one, how many more wait]. */
  missions?: [string, number] | null;
  /** A terminal lesson in progress ("CMD lesson · step 3 of 9 · mkdir"). */
  lesson?: string | null;
  /** A change waiting for your OK: [id, app, what it would do]. */
  approval?: [string, string, string] | null;
  /** How many approvals are waiting (approvals.rs); `approval` is the oldest. */
  approvals_waiting?: number;
  /** Lecture Mode recording: [title, seconds so far]. */
  lecture?: [string, number] | null;
  /** Screen recording running now: seconds so far (shots.rs). */
  recording?: number | null;
  /** School work due in the next 7 days: [how many, the next one, its unix ms]. */
  due?: [number, string, number] | null;
  /** Business websites down at their last check: [name, url]. */
  sites_down?: Array<[string, string]>;
  /** Quiet hours right now: no peeks. */
  quiet?: boolean;
}

/** Something happening right now, with its smart next steps. */
export interface Activity {
  id: string;
  kind: "timer" | "download" | "downloading" | "screenshot" | "charging" | "update";
  icon: string;
  title: string;
  detail: string;
  actions: Array<{ label: string; op: string }>;
}

export interface Suggestion {
  label: string;
  /** What Izuki is asked when it's tapped. */
  ask: string;
  icon: string;
  /** Worth a gentle peek without being asked (an error, a question, a video). */
  strong: boolean;
}

/** Air and Eye control's safety state, from Rust (airsafe.rs). */
export interface AirSafety {
  /** The emergency stop latched: Air control is off until turned on again. */
  stopped: boolean;
  /** The eye pointer is paused, and why, in plain words. */
  paused: string | null;
  /** The emergency stop's watchers are running (the eye pointer needs this). */
  ready: boolean;
  /** The emergency key combination, as shown ("Ctrl+Alt+Shift+X"). */
  stop_key: string;
  /** This build lets the eye lane move the real mouse (false: the eye cursor is drawn only). */
  eye_mouse: boolean;
}


/** A file the Smart File Organizer would move, and where to. */
export interface OrganizerMove {
  from: string;
  to: string;
  /** The folder it lands in, e.g. `Music_Production`. */
  category: string;
  bytes: number;
}

/** Something the organizer deliberately leaves alone, and why. */
export interface OrganizerSkip {
  path: string;
  why: string;
}

/** What an organization would do. Nothing has moved yet. */
export interface OrganizerPlan {
  sources: string[];
  moves: OrganizerMove[];
  skipped: OrganizerSkip[];
  /** Skipped entries left out of `skipped` because the list was long. */
  skipped_more: number;
  bytes: number;
  folders: string[];
}

/** What an organization did. */
export interface OrganizerDone {
  moved: number;
  bytes: number;
  /** The undo log, written before the first file moved. */
  undo_log: string;
  problems: string[];
}

/** What an undo did. */
export interface OrganizerRestored {
  restored: number;
  problems: string[];
}

/** The last organization still waiting to be undone. */
export interface OrganizerLast {
  at: string;
  files: number;
}

/** approvals.rs — docs/APPROVALS.md. */
export type ApprovalKind =
  | "routine" | "send" | "publish" | "share" | "submit" | "agreement" | "delete" | "command" | "install" | "unsubscribe"
  | "purchase" | "credential" | "delete_forever" | "security" | "school_submit" | "graded_test";
export type ApprovalTier = "routine" | "consequential" | "always_ask" | "never";
export type ApprovalScope = "session" | "until" | "always";
export interface ApprovalRequest {
  id: string;
  app: string;
  /** What Izuki prepared, in full. */
  draft: string;
  at: number;
  state: "waiting" | "approved" | "running" | "sending" | "sent" | "done" | "rejected" | "failed" | "expired" | "cancelled" | "void";
  result?: string;
  kind: ApprovalKind;
  tier: ApprovalTier;
  surface: string;
  site?: string;
  target: string;
  consequence: string;
  /** "Yes, send it". */
  yes: string;
  rememberable: boolean;
}
export interface ApprovalGrant {
  id: string;
  kind: ApprovalKind | null;
  app: string | null;
  site: string | null;
  scope: ApprovalScope;
  until: number | null;
  created: number;
  uses: number;
}
export interface ApprovalEntry {
  at: number;
  kind: ApprovalKind | null;
  app: string;
  site: string;
  target: string;
  decision: string;
  by: string;
  surface: string;
  mode: string;
}
