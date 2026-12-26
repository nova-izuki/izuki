import { turnAirOff, turnAirOn } from "./airPower";
import { airGameIntentRevision, useIzuki } from "./store";
import { api } from "./ipc";

async function commitAir(enabled: boolean) {
  const st = useIzuki.getState();
  st.patchSettings({ air_enabled: enabled });
  await st.flushSettings();
}

/** The same request generation and acknowledgement as the visible controls. */
export async function voiceAirPower(enabled: boolean, current: () => boolean): Promise<string> {
  const ok = enabled ? await turnAirOn(commitAir, false, { current }) : await turnAirOff(commitAir);
  return ok ? (enabled ? "Air control is on. Wave your hand at the camera." : "Air control is off.") :
    enabled ? "I couldn't confirm Air control started. Try again." : "I couldn't confirm Air control stopped. Use your emergency stop shortcut or try Stop again.";
}

export async function voiceAirGame(enabled: boolean, current: () => boolean): Promise<string> {
  const st = useIzuki.getState();
  if (!enabled) {
    if (!current()) return "Game controls request cancelled.";
    st.patchSettings({ air_game: false });
    try {
      await st.flushSettings();
      const saved = await api.getSettings();
      if (saved.air_game) throw Error("Game mode still on");
      return saved.air_enabled ? "Game controls off. Your hand moves the pointer again." : "Game controls off. Air control stays off.";
    } catch { return "I couldn't confirm game controls turned off."; }
  }
  let revision = airGameIntentRevision();
  const previousGame = st.settings.air_game;
  let wroteGame = false;
  const ownsPreference = () => revision === airGameIntentRevision();
  const rollback = async () => {
    if (!wroteGame || previousGame || !ownsPreference()) return;
    const now = useIzuki.getState();
    // Restore only our own tentative change. A newer explicit game setting,
    // even one that keeps it true, has a different intent revision.
    now.patchSettings({ air_game: previousGame });
    revision = airGameIntentRevision();
    await now.flushSettings();
    const saved = await api.getSettings();
    if (ownsPreference() && saved.air_game !== previousGame) throw Error("Game preference rollback not saved");
  };
  const ok = await turnAirOn(async active => {
    const now = useIzuki.getState();
    if (active) {
      now.patchSettings({ air_enabled: true, air_game: true });
      revision = airGameIntentRevision();
      wroteGame = true;
    } else {
      now.patchSettings({ air_enabled: false });
    }
    await now.flushSettings();
  }, false, { current: () => current() && ownsPreference(), saved: s => !!s.air_game, onUnconfirmed: rollback });
  return ok ? "Game controls on. Lean your hand to move, pinch to jump. Make a fist to pause." :
    "I couldn't confirm game controls started. Try again.";
}
