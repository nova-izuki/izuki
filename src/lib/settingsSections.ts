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
}

/**
 * The one list of Settings sections, in bar order. The section bar
 * and search suggestions both read it, so a chip and
 * the section it jumps to never fall out of step.
 */
export const SETTINGS_SECTIONS: SettingsSection[] = [
  { id: "settings-easy", label: "Γ£¿ Easy", name: "Easy settings", keywords: "easy simple auto recommended make izuki yours permission voice learn lazy quick" },
  { id: "settings-brain", label: "≡ƒºá AI", name: "Brain & AI keys", keywords: "model gemini groq ollama provider api meta llama facebook openai chatgpt claude nvidia" },
  { id: "settings-offline-ai", label: "≡ƒô┤ Offline AI", name: "Offline AI on this PC", keywords: "offline local ollama no internet download model pc" },
  { id: "settings-shortcuts", label: "Γî¿∩╕Å Shortcuts", name: "Shortcuts & hotkeys", keywords: "wake voice keyboard command tuck hide show bring back minimise dictate dictation wispr flow talk to type voice typing type what I say speech to text hold a key tidy filler words um" },
  { id: "settings-quick-touch", label: "≡ƒæå Quick Touch", name: "Quick Touch", keywords: "quick touch capsule pointer right click gesture trackpad activate record hey nova wake" },
  { id: "settings-execution", label: "≡ƒû▒∩╕Å Control", name: "Mouse, precision & screen control", keywords: "jarvis click screen accuracy automation mouse precision control" },
  { id: "settings-permissions", label: "Γ£à Permissions", name: "Izuki's permissions", keywords: "approval approve ask yes confirm permissions manual smart auto-approve auto approve remember don't ask again allowed revoke reset" },
  { id: "settings-theme", label: "≡ƒûî∩╕Å App colours", name: "App colours", keywords: "theme background colour color glow auto by time of day day night ocean nova gold sunset mode" },
  { id: "settings-layout", label: "≡ƒôÉ Layout", name: "Layout", keywords: "nova stage classic tabs dock layout" },
  { id: "settings-look", label: "≡ƒÄ¿ Look", name: "Orb, captions & appearance", keywords: "liquid ferrofluid water ripple constellation theme visual orb orbs caption captions chat colour character face faces" },
  { id: "settings-glow", label: "≡ƒîê Glow", name: "Glowing screen edges", keywords: "glow glowing screen edge edges ambient light" },
  { id: "settings-air", label: "≡ƒûÉ∩╕Å Air control", name: "Air control", keywords: "air hand gesture pinch camera wave control" },
  { id: "settings-system", label: "≡ƒ¬ƒ System", name: "Window & battery", keywords: "power idle background performance speed window battery close minimize tray" },
  { id: "settings-autonomous", label: "≡ƒ¬ä On its own", name: "On its own", keywords: "skip ads youtube cookie banner reject autonomous automatic chores" },
  { id: "settings-boost", label: "≡ƒ¢í∩╕Å PC Care", name: "PC Care", keywords: "pc boost lag slow speed fast temp clean memory cpu unlag duplicate downloads 24/7 antivirus firewall defender virus security drive disk health space alerts restart windows update services daemons harden telemetry remote registry care" },
  { id: "style-looks", label: "≡ƒÄ¿ Looks & tweaks", name: "Looks & tweaks", keywords: "looks tweaks style vibe mood wallpaper accent colour color taskbar theme desktop windows", tab: "style" },
  { id: "style-layouts", label: "Γûñ Windows layouts", name: "Windows layouts", keywords: "windows layouts taskbar arrange classic studio workspace photo gallery room to breathe desktop", tab: "style" },
  { id: "settings-flstudio", label: "≡ƒÄ╣ FL Studio", name: "FL Studio", keywords: "fl studio beats producer music daw afrobeats trap drill amapiano midi loopmidi make a beat" },
  { id: "settings-phone", label: "≡ƒô▒ Phone", name: "Phone & Android", keywords: "iphone ios mobile hands free siri accessibility phone android telegram" },
  { id: "settings-android", label: "≡ƒñû Android", name: "Control my Android", keywords: "android phone tap type swipe wifi wi-fi remote control" },
  { id: "settings-discord", label: "≡ƒÆ¼ Discord", name: "Discord & reminders", keywords: "notify notification calendar alert discord reminders telegram" },
  { id: "settings-tv", label: "≡ƒô║ TV", name: "Control my TV", keywords: "roku samsung lg android tv fire television" },
  { id: "settings-extension", label: "≡ƒº⌐ Browser", name: "Browser extension", keywords: "chrome edge side panel ask page extension browser" },
  { id: "settings-access", label: "≡ƒöÆ Privacy", name: "What Izuki can access", keywords: "privacy permissions access microphone camera screen accounts keys revoke turn off trust" },
  { id: "settings-sites", label: "≡ƒîÉ Sites", name: "Sites Izuki can use", keywords: "sites websites signed in logged in bank paypal allow block passwords extension browser" },
  { id: "settings-activity", label: "≡ƒô¥ What Izuki did", name: "What Izuki did", keywords: "history log actions activity audit what happened changes clicked" },
  { id: "settings-mydata", label: "≡ƒùé∩╕Å Your data", name: "Your data: copy or erase", keywords: "export download backup copy erase delete everything wipe reset data gdpr privacy" },
  { id: "settings-help", label: "Γ¥ô Help", name: "Help & tour", keywords: "tour guide how" },
  { id: "settings-bug", label: "≡ƒÉ₧ Something wrong?", name: "Something wrong? ΓÇö report a bug", keywords: "bug report problem wrong broke error github issue log" },
  { id: "settings-updates", label: "Γ¼å∩╕Å Updates", name: "Updates", keywords: "download version release" },
  { id: "settings-follow", label: "≡ƒôú Follow Izuki", name: "Follow Izuki", keywords: "follow socials youtube twitter x instagram tiktok linkedin github news links izukiapp" },
  { id: "settings-support", label: "Γÿò Support Izuki", name: "Support Izuki", keywords: "support coffee donate tip buy builder sponsor thanks" },
];

/** Search suggestions and alias-visible cards use the same registry. */
const words = (section: SettingsSection) => `${section.label} ${section.name} ${section.keywords}`;
export const settingsSearchAnchors = (query: string) => {
  const terms = searchTerms(query);
  return SETTINGS_SECTIONS.filter(s => !s.tab && matchScore(terms, words(s)) > 0).map(s => s.id);
};
export const findSettings = (query: string) =>
  rank(SETTINGS_SECTIONS.filter(s => !s.tab), query, words, 4, true)
    .map(s => ({label:s.name, id:s.id}));
