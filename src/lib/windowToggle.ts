/** Tuck Izuki away in one press, and a keyboard shortcut that hides or brings
 *  back Izuki from any app. The shortcut is registered through Tauri's own
 *  global-shortcut plugin, already part of the app; the key is kept on this PC. */
import { useSyncExternalStore } from "react";
import { EV, IS_TAURI, on } from "./ipc";
import { canonicalShortcut } from "./hotkeys";
import { useIzuki } from "./store";

export const DEFAULT_TUCK_KEY = "Ctrl+Alt+H";
const TUCK_KEY_PROBLEM = "That key didn't work. Another app may already use it — pick another.";
const TUCK_KEY_USED = "Another Izuki shortcut already uses that key. Pick another.";
const STORAGE_KEY = "izuki.tuckKey";

export type TuckShortcut = { key: string; problem: string };

function storedKey(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)?.trim();
    if (saved) return saved;
  } catch {
    /* no storage: the default still works */
  }
  return DEFAULT_TUCK_KEY;
}

/** The chords the core already binds for its own actions (hotkey::rebind). */
function savedHotkeys(): string[] {
  const s = useIzuki.getState().settings;
  return [
    s.hotkey_draw,
    s.hotkey_replay,
    s.hotkey_panic,
    s.hotkey_voice,
    s.hotkey_quickdraw,
    s.hotkey_dictate,
    s.hotkey_ask ?? "",
    s.hotkey_quick_touch ?? "",
    // The eye-control emergency stop: hiding Izuki on that key would be a surprise.
    s.eye_stop_hotkey ?? "",
  ].filter((k) => k.trim());
}

function clashesWithSaved(combo: string): boolean {
  const want = canonicalShortcut(combo);
  return !!want && savedHotkeys().some((k) => canonicalShortcut(k) === want);
}

let key = storedKey();
let problem = "";
let snapshot: TuckShortcut = { key, problem };
const listeners = new Set<() => void>();
let installed = false;
let boundKey = "";
let queue: Promise<void> = Promise.resolve();

function publish() {
  snapshot = { key, problem };
  for (const listener of listeners) listener();
}

async function windowNow() {
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  return getCurrentWindow();
}

/** Tuck Izuki away: minimise its window. Izuki keeps working. */
export async function tuckIzuki(): Promise<void> {
  if (!IS_TAURI) {
    // Browser preview: let the checks see that the key is wired to the action.
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("izuki-preview:izuki://window-tuck"));
    }
    return;
  }
  try {
    await (await windowNow()).minimize();
  } catch {
    /* the window may already be gone */
  }
}

async function bringBackIzuki(): Promise<void> {
  if (!IS_TAURI) return;
  try {
    const win = await windowNow();
    await win.show();
    await win.unminimize();
    await win.setFocus();
  } catch {
    /* nothing more to do */
  }
}

/** Where the hide/show shortcut goes: tuck Izuki when it is on screen and not
 *  minimised, otherwise bring it back (from the taskbar or the tray). */
export function tuckOrBringBack(visible: boolean, minimized: boolean): "tuck" | "back" {
  return visible && !minimized ? "tuck" : "back";
}

/** The shortcut's one job: put Izuki away when it is on screen, otherwise
 *  bring it back — whichever app you are in. The window's own state decides,
 *  not DOM focus (WebView2 can report no DOM focus while the window is up). */
async function toggleIzuki(): Promise<void> {
  if (!IS_TAURI) return;
  try {
    const win = await windowNow();
    const visible = await win.isVisible();
    const minimized = await win.isMinimized();
    if (tuckOrBringBack(visible, minimized) === "tuck") await tuckIzuki();
    else await bringBackIzuki();
  } catch {
    // If the window state cannot be read, use the old focused rule: a focused
    // Izuki tucks, anything else comes back. Never trap Izuki in the taskbar.
    if (document.hasFocus()) await tuckIzuki();
    else await bringBackIzuki();
  }
}

/** Register the shortcut with the current handler. A page reload leaves the
 *  old handler on the native side, so replace it rather than skip it. */
function registerCurrent(force: boolean): Promise<void> {
  if (!IS_TAURI) return Promise.resolve();
  queue = queue
    .then(async () => {
      const want = key;
      if (!want) return;
      // Never take over a chord the core uses for another Izuki action:
      // unregistering it would silently switch that shortcut off.
      if (clashesWithSaved(want)) {
        boundKey = "";
        if (problem !== TUCK_KEY_USED) {
          problem = TUCK_KEY_USED;
          publish();
        }
        return;
      }
      try {
        const gs = await import("@tauri-apps/plugin-global-shortcut");
        if (!force && boundKey === want) {
          const still = await gs.isRegistered(want).catch(() => false);
          if (still) return;
        }
        if (boundKey && boundKey !== want) {
          await gs.unregister(boundKey).catch(() => undefined);
          boundKey = "";
        }
        if (await gs.isRegistered(want).catch(() => false)) {
          await gs.unregister(want).catch(() => undefined);
        }
        await gs.register(want, (event) => {
          if (event?.state === "Pressed") void toggleIzuki();
        });
        boundKey = want;
        if (problem) {
          problem = "";
          publish();
        }
      } catch {
        boundKey = "";
        if (problem !== TUCK_KEY_PROBLEM) {
          problem = TUCK_KEY_PROBLEM;
          publish();
        }
      }
    })
    .catch(() => undefined);
  return queue;
}

/** Pick a different key for the shortcut. */
export function setTuckKey(next: string): void {
  const clean = next.trim();
  if (!clean || clean === key) return;
  key = clean;
  try {
    localStorage.setItem(STORAGE_KEY, key);
  } catch {
    /* it still works until Izuki closes */
  }
  publish();
  void registerCurrent(true);
}

/** Call once when the panel starts. */
export function installWindowToggle(): void {
  if (!IS_TAURI || installed) return;
  installed = true;
  void registerCurrent(true);
  const wake = () => void registerCurrent(false);
  // Settings are saved through the store; this fires only after the core has
  // re-bound its own shortcuts (which clears every global shortcut first), so
  // it is the moment to put ours back. Coming back to the panel checks too.
  void on(EV.settingsChanged, wake);
  window.addEventListener("focus", wake);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) wake();
  });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The current key and any problem, for Settings and the button's tooltip. */
export function useTuckShortcut(): TuckShortcut {
  return useSyncExternalStore(subscribe, () => snapshot, () => snapshot);
}
