import { useSyncExternalStore } from "react";
import { api, emit, EV, on } from "./ipc";
import type { AirSafety, Settings } from "./types";

type Phase = "idle" | "arming" | "stopping" | "arm-error" | "stop-error";
let phase: Phase = "idle";
const listeners = new Set<() => void>();
let generation = 0;
let armInFlight: Promise<boolean> | null = null;
let stopInFlight: Promise<boolean> | null = null;
let clearTour = false;
let pendingRollback: (() => Promise<void>) | null = null;
type Commit = (enabled: boolean) => Promise<void>;
type ArmOptions = { current?: () => boolean; saved?: (settings: Settings) => boolean; onUnconfirmed?: () => Promise<void> };

function setPhase(next: Phase) {
  phase = next;
  listeners.forEach(fn => fn());
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
export function useAirPower() {
  return useSyncExternalStore(subscribe, () => phase);
}
function removeTour() {
  if (!clearTour) return;
  clearTour = false;
  try { localStorage.removeItem("izuki.air.tour"); } catch { /* no storage */ }
}
export const remoteAirCommit: Commit = enabled => emit(EV.patchSettings, { air_enabled: enabled });

// A remote window's settings event is not an acknowledgement of persistence.
// Verify actual saved settings, rather than presenting the optimistic patch as a successful start.
async function waitSaved(mine: number, enabled: boolean, options: ArmOptions) {
  for (let i = 0; i < 20 && generation === mine && (options.current?.() ?? true); i++) {
    const settings = await api.getSettings();
    if (settings.air_enabled === enabled && (options.saved?.(settings) ?? true) && generation === mine && (options.current?.() ?? true)) return true;
    await new Promise(resolve => setTimeout(resolve, 125));
  }
  return false;
}

export function turnAirOn(commit: Commit, tour = false, options: ArmOptions = {}): Promise<boolean> {
  if (armInFlight || stopInFlight || phase === "stop-error" || options.current?.() === false) return Promise.resolve(false);
  const mine = ++generation;
  setPhase("arming");
  // A failed arm must never emit the positive setting or leave a future test request.
  const operation = (async () => {
    let armed = false;
    let confirmed = false;
    try {
      await api.airArm();
      armed = true;
      if (mine !== generation) return false;
      if (options.current?.() === false) throw Error("Air start cancelled");
      if (tour) {
        try { localStorage.setItem("izuki.air.tour", "1"); clearTour = true; } catch { /* no storage */ }
      }
      await commit(true);
      if (mine !== generation) return false;
      if (!(await waitSaved(mine, true, options))) {
        if (mine !== generation) return false;
        throw Error("Air control not saved");
      }
      if (mine !== generation) return false;
      if (options.current?.() === false) throw Error("Air start cancelled");
      clearTour = false;
      confirmed = true;
      setPhase("idle");
      return true;
    } catch {
      if (mine !== generation) return false;
      removeTour();
      if (armed) {
        try {
          await api.airStop();
          if (mine === generation) {
            await commit(false);
            if (mine === generation && !(await waitSaved(mine, false, {})) && mine === generation) throw Error("Air rollback not saved off");
          }
        }
        catch { if (mine === generation) setPhase("stop-error"); return false; }
      }
      if (mine === generation) setPhase("arm-error");
      return false;
    } finally {
      // Stop waits for this operation. Restore its own tentative preference
      // even if a newer controller generation invalidated the arm itself.
      if (!confirmed && options.onUnconfirmed) {
        try { await options.onUnconfirmed(); }
        catch {
          pendingRollback = options.onUnconfirmed;
          if (mine === generation) setPhase("stop-error");
        }
      }
    }
  })();
  armInFlight = operation;
  void operation.finally(() => { if (armInFlight === operation) armInFlight = null; });
  return operation;
}

export function turnAirOff(commit: Commit): Promise<boolean> {
  if (stopInFlight) return stopInFlight;
  const mine = ++generation;
  removeTour();
  const previous = armInFlight;
  setPhase("stopping");
  const operation = (async () => {
    // Stop now, even if an arm RPC is awaiting its reply. Do not accept a
    // new arm while cancellation is settling. Stop again after the old arm
    // settles in case native execution happened after the first stop.
    let firstFailed = false;
    try { await api.airStop(); } catch { firstFailed = true; }
    if (previous) await previous;
    try {
      if (previous) await api.airStop();
      else if (firstFailed) throw Error("Stop was not acknowledged");
      await commit(false);
      // Retry a failed tentative preference rollback before acknowledging Stop.
      const rollback = pendingRollback;
      if (rollback) { await rollback(); if (pendingRollback === rollback) pendingRollback = null; }
      if (!(await waitSaved(mine, false, {}))) throw Error("Air control not saved off");
      setPhase("idle");
      return true;
    } catch { setPhase("stop-error"); return false; }
  })();
  stopInFlight = operation;
  void operation.finally(() => { if (stopInFlight === operation) stopInFlight = null; });
  return operation;
}

// Native emergency stop can also arrive from another webview. This invalidates
// a local pending arm (not a promise of atomic ordering between webviews).
void on<AirSafety>(EV.airSafety, event => {
  if (event.stopped && phase === "arming") void turnAirOff(remoteAirCommit);
}).catch(() => undefined);

export const airPowerMessage = (state: Phase) => state === "arming" ? "Starting Air control…" :
  state === "stopping" ? "Stopping Air control…" :
  state === "arm-error" ? "Couldn't turn Air control on. Try again." :
  state === "stop-error" ? "Couldn't confirm Air stopped. Press your emergency stop shortcut or try Stop again." : "";
