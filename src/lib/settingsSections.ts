import type { TabId } from "./store";
import { matchScore, rank, searchTerms } from "./search";

/** One Settings section as both the section bar and the search see it. */
export interface SettingsSection {
  /** Anchor of the section card on the page, or the wrapper around it. */
  id: string;
  /** Short name on the section bar chip. */
  label: string;
  /** Full name shown in the search suggestions. */
  name: string;
  /** Extra words the search should find this section by. */
  keywords: string;
  /** Another tab to open first (the Style shortcuts on the bar). */
  tab?: TabId;
  /** A plain block on the page, not a foldable card (Easy settings, Offline AI). */
  plain?: boolean;
}

/**
 * The one list of Settings sections, in bar order. The section bar, its chips
 * while a search runs and the search suggestions all read it, so a chip and
 * the section it jumps to never fall out of step.
 */
export const SETTINGS_SECTIONS: SettingsSection[] = [
  { id: "settings-easy", label: "✨ Easy", name: "Easy settings", keywords: "easy simple auto recommended make izuki yours permission voice learn lazy quick", plain: true },
  { id: "settings-brain", label: "🧠 AI", name: "Brain & AI keys", keywords: "model gemini groq ollama provider api meta llama facebook openai chatgpt claude nvidia" },
  { id: "settings-offline-ai", label: "📴 Offline AI", name: "Offline AI on this PC", keywords: "offline local ollama no internet download model pc", plain: true },
  { id: "settings-shortcuts", label: "⌨️ Shortcuts", name: "Shortcuts & hotkeys", keywords: "wake voice keyboard command tuck hide show bring back minimise dictate dictation wispr flow talk to type voice typing type what I say speech to text hold a key tidy filler words um" },
  { id: "settings-quick-touch", label: "👆 Quick Touch", name: "Quick Touch", keywords: "quick touch capsule pointer right click gesture trackpad activate record hey nova wake" },
  { id: "settings-execution", label: "🖱️ Control", name: "Mouse, precision & screen control", keywords: "jarvis click screen accuracy automation mouse precision control" },
  { id: "settings-permissions", label: "✅ Permissions", name: "Izuki's permissions", keywords: "approval approve ask yes confirm permissions manual smart auto-approve auto approve remember don't ask again allowed revoke reset" },
  { id: "settings-theme", label: "🖌️ App colours", name: "App colours", keywords: "theme background colour color glow auto by time of day day night ocean nova gold sunset mode" },
  { id: "settings-layout", label: "📐 Layout", name: "Layout", keywords: "nova stage classic tabs dock layout" },
  { id: "settings-look", label: "🎨 Look", name: "Orb, captions & appearance", keywords: "liquid ferrofluid water ripple constellation theme visual orb orbs caption captions chat colour character face faces" },
  { id: "settings-glow", label: "🌈 Glow", name: "Glowing screen edges", keywords: "glow glowing screen edge edges ambient light" },
  { id: "settings-air", label: "🖐️ Air control", name: "Air control", keywords: "air hand gesture pinch camera wave control" },
  { id: "settings-system", label: "🪟 System", name: "Window & battery", keywords: "power idle background performance speed window battery close minimize tray" },
  { id: "settings-autonomous", label: "🪄 On its own", name: "On its own", keywords: "skip ads youtube cookie banner reject autonomous automatic chores" },
  { id: "settings-boost", label: "🛡️ PC Care", name: "PC Care", keywords: "pc boost lag slow speed fast temp clean memory cpu unlag duplicate downloads 24/7 antivirus firewall defender virus security drive disk health space alerts restart windows update services daemons harden telemetry remote registry care" },
  { id: "style-looks", label: "🎨 Looks & tweaks", name: "Looks & tweaks", keywords: "looks tweaks style vibe mood wallpaper accent colour color taskbar theme desktop windows", tab: "style" },
  { id: "style-layouts", label: "▤ Windows layouts", name: "Windows layouts", keywords: "windows layouts taskbar arrange classic studio workspace photo gallery room to breathe desktop", tab: "style" },
  { id: "settings-flstudio", label: "🎹 FL Studio", name: "FL Studio", keywords: "fl studio beats producer music daw afrobeats trap drill amapiano midi loopmidi make a beat" },
  { id: "settings-phone", label: "📱 Phone", name: "Phone & Android", keywords: "iphone ios mobile hands free siri accessibility phone android telegram" },
  { id: "settings-android", label: "🤖 Android", name: "Control my Android", keywords: "android phone tap type swipe wifi wi-fi remote control" },
  { id: "settings-discord", label: "💬 Discord", name: "Discord & reminders", keywords: "notify notification calendar alert discord reminders telegram" },
  { id: "settings-tv", label: "📺 TV", name: "Control my TV", keywords: "roku samsung lg android tv fire television" },
  { id: "settings-extension", label: "🧩 Browser", name: "Browser extension", keywords: "chrome edge side panel ask page extension browser" },
  { id: "settings-access", label: "🔒 Privacy", name: "What Izuki can access", keywords: "privacy permissions access microphone camera screen accounts keys revoke turn off trust" },
  { id: "settings-sites", label: "🌐 Sites", name: "Sites Izuki can use", keywords: "sites websites signed in logged in bank paypal allow block passwords extension browser" },
  { id: "settings-activity", label: "📝 What Izuki did", name: "What Izuki did", keywords: "history log actions activity audit what happened changes clicked" },
  { id: "settings-mydata", label: "🗂️ Your data", name: "Your data: copy or erase", keywords: "export download backup copy erase delete everything wipe reset data gdpr privacy" },
  { id: "settings-help", label: "❓ Help", name: "Help & tour", keywords: "tour guide how" },
  { id: "settings-bug", label: "🐞 Something wrong?", name: "Something wrong? — report a bug", keywords: "bug report problem wrong broke error github issue log" },
  { id: "settings-updates", label: "⬆️ Updates", name: "Updates", keywords: "download version release" },
  { id: "settings-follow", label: "📣 Follow Izuki", name: "Follow Izuki", keywords: "follow socials youtube twitter x instagram tiktok linkedin github news links izukiapp" },
  { id: "settings-support", label: "☕ Support Izuki", name: "Support Izuki", keywords: "support coffee donate tip buy builder sponsor thanks" },
];

/** The words one section answers to: its chip, its search name and keywords. */
export const sectionWords = (section: SettingsSection) => `${section.label} ${section.name} ${section.keywords}`;

/** Does a section's own entry in the list match what was typed? */
export function entryMatches(section: SettingsSection, query: string): boolean {
  const terms = searchTerms(query);
  return terms.length > 0 && matchScore(terms, sectionWords(section)) > 0;
}

/**
 * Should this section card stay on the page while `query` runs? Its rendered
 * words, its group or its entry in the list can match. The search filter and
 * the bar chips both use this rule, so they always agree.
 */
export function settingsSectionMatches(id: string, text: string, group: string, query: string): boolean {
  const want = query.trim().toLowerCase();
  if (!want) return true;
  if (text.toLowerCase().includes(want) || group.toLowerCase().includes(want)) return true;
  const section = SETTINGS_SECTIONS.find((s) => s.id === id);
  return !!section && entryMatches(section, query);
}

/**
 * The bar chips while `query` runs, in bar order: entries whose section card
 * the search left showing, and entries without a card of their own (the Style
 * shortcuts, Easy settings, Offline AI) when their own words or the words they
 * show on the page match. `cards` holds the anchors of every section card on
 * the page; `shown` the anchors of the cards the search left showing;
 * `blocks` the rendered text of plain blocks by id. A listed card that is not
 * on the page gets no chip.
 */
export function matchingSections(
  query: string,
  cards: ReadonlySet<string>,
  shown: ReadonlySet<string>,
  blocks: ReadonlyMap<string, string> = new Map()
): SettingsSection[] {
  const q = query.trim();
  if (!q) return SETTINGS_SECTIONS;
  return SETTINGS_SECTIONS.filter((s) => {
    if (s.tab) return entryMatches(s, q);
    // A plain block is never hidden, so its chip stays while its entry or the
    // words it shows ("routine tasks" on Easy) match.
    if (s.plain) return settingsSectionMatches(s.id, blocks.get(s.id) ?? "", "", q);
    return cards.has(s.id) && shown.has(s.id);
  });
}

/** Search suggestions under the box: best matching sections on this page. */
export function findSettings(query: string, max = 4): SettingsSection[] {
  return rank(
    SETTINGS_SECTIONS.filter((s) => !s.tab),
    query,
    sectionWords,
    max,
    true
  );
}
