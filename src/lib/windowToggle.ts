/** Tuck Izuki away in one press, and a keyboard shortcut that hides or brings
 *  back Izuki from any app. The shortcut is registered through Tauri's own
 *  global-shortcut plugin, already part of the app; the key is kept on this PC. */
import { useSyncExternalStore } from "react";
import { IS_TAURI } from "./ipc";
import { useIzuki } from "./store";

export const DEFAULT_TUCK_KEY = "Ctrl+Alt+H";
/** The plain reason shown in Settings when the key could not be registered. */
export const TUCK_KEY_PROBLEM = "That key didn't work. Another app may already use it — pick another.";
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
  if (!IS_TAURI) return;
  try {
    await (await windowNow()).minimize();
  } catch {
    /* the window may already be gone */
  }
}

/** Bring Izuki back from the tray, the taskbar or behind another app. */
export async function bringBackIzuki(): Promise<void> {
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

/** The shortcut's one job: put Izuki away when it is in front, otherwise bring
 *  it back — whichever app you are in. */
export async function toggleIzuki(): Promise<void> {
  if (!IS_TAURI) return;
  if (document.hasFocus()) await tuckIzuki();
  else await bringBackIzuki();
}

/** Register the shortcut with the current handler. A page reload leaves the
 *  old handler on the native side, so replace it rather than skip it. */
function registerCurrent(force: boolean): Promise<void> {
  if (!IS_TAURI) return Promise.resolve();
  queue = queue
    .then(async () => {
      const want = key;
      if (!want) return;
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
  // Saving any shortcut in Settings makes the core re-bind its own set, which
  // clears every global shortcut first. Put this one back once the save lands.
  let timer: number | undefined;
  let last = hotkeyStamp(useIzuki.getState().settings);
  useIzuki.subscribe((state) => {
    const stamp = hotkeyStamp(state.settings);
    if (stamp === last) return;
    last = stamp;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => void registerCurrent(false), 700);
  });
  // Coming back to the panel is a free chance to check the key is still ours.
  const wake = () => void registerCurrent(false);
  window.addEventListener("focus", wake);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) wake();
  });
}

function hotkeyStamp(settings: {
  hotkey_draw: string;
  hotkey_replay: string;
  hotkey_panic: string;
  hotkey_voice: string;
  hotkey_quickdraw: string;
  hotkey_dictate: string;
  hotkey_ask?: string;
  hotkey_quick_touch?: string;
}): string {
  return [
    settings.hotkey_draw,
    settings.hotkey_replay,
    settings.hotkey_panic,
    settings.hotkey_voice,
    settings.hotkey_quickdraw,
    settings.hotkey_dictate,
    settings.hotkey_ask ?? "",
    settings.hotkey_quick_touch ?? "",
  ].join("|");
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
