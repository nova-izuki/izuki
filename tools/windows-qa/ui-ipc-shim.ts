/**
 * Test-only IPC shim for tools/windows-qa/browser-check.mjs.
 * It re-exports the real preview ipc module and replaces only the watch_*
 * calls with a scriptable queue, so ShowMeOnce + the real store/Zustand state
 * can be driven in a headless browser without Tauri or any real recording.
 */
import * as real from "../../src/lib/ipc";

type SavedSkill = { task: string; appName: string; steps: string[] };

function state(): {
  stops: string[][];
  saved: SavedSkill[];
  startCalls: number;
  stopCalls: number;
  failStart: string;
  stopError: string;
} {
  const w = window as unknown as {
    __watchUi?: {
      stops: string[][];
      saved: SavedSkill[];
      startCalls: number;
      stopCalls: number;
      failStart: string;
      stopError: string;
    };
  };
  if (!w.__watchUi) {
    w.__watchUi = { stops: [], saved: [], startCalls: 0, stopCalls: 0, failStart: "", stopError: "" };
  }
  return w.__watchUi;
}

function sendStatus(message: string, kind: "info" | "success" | "error" = "info"): void {
  window.dispatchEvent(new CustomEvent(`izuki-preview:${real.EV.status}`, { detail: { kind, message } }));
}

export * from "../../src/lib/ipc";

export const api = {
  ...real.api,
  watchStart: async (): Promise<void> => {
    const s = state();
    s.startCalls++;
    if (s.failStart) {
      const message = s.failStart;
      s.failStart = "";
      throw new Error(message);
    }
    sendStatus("Izuki is watching. Do the task, then come back and press Done.");
  },
  watchStop: async (): Promise<string[]> => {
    const s = state();
    s.stopCalls++;
    if (s.stopError) {
      const message = s.stopError;
      s.stopError = "";
      throw new Error(message);
    }
    return s.stops.length ? [...s.stops.shift()!] : [];
  },
  watchSave: async (task: string, appName: string, steps: string[]): Promise<void> => {
    state().saved.push({ task, appName, steps: [...steps] });
  },
};
