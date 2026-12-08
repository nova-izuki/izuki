import { useEffect, useRef, useState } from "react";
import type {
  CoreQuality,
  CoreState,
  NovaCore as Core,
} from "../lib/novaCore.js";
import { EV, on } from "../lib/ipc";
import { IzukiMark } from "./IzukiMark";

export type { CoreState };

/** The core's detail on this PC: a level the person chose, or one measured once ("auto"). */
export const CORE_QUALITY_KEY = "izk-core-quality";
/** Sent on the window when the person picks a new level, so the core rebuilds at once. */
export const CORE_QUALITY_EVENT = "izk-core-quality";
const MEASURED_KEY = "izk-core-measured";
export type CoreQualityChoice = CoreQuality | "auto";

// The person's latest pick this session: it wins even when storage refused to save it.
let picked: CoreQualityChoice | null = null;

/** Apply a level the person picked: remember it (best effort) and rebuild the core. */
export function pickCoreQuality(q: CoreQualityChoice) {
  picked = q;
  try {
    localStorage.setItem(CORE_QUALITY_KEY, q);
  } catch {
    /* this PC won't remember it after a restart */
  }
  window.dispatchEvent(new Event(CORE_QUALITY_EVENT));
}

export function coreQualityChoice(): CoreQualityChoice {
  if (picked) return picked;
  try {
    const v = localStorage.getItem(CORE_QUALITY_KEY);
    return v === "immersive" || v === "balanced" || v === "lightweight"
      ? v
      : "auto";
  } catch {
    return "auto";
  }
}

/** The level to draw at: the person's choice, else what this PC measured, else Balanced. */
function qualityNow(): CoreQuality {
  const chosen = coreQualityChoice();
  if (chosen !== "auto") return chosen;
  try {
    const m = localStorage.getItem(MEASURED_KEY);
    return m === "lightweight" ? "lightweight" : "balanced";
  } catch {
    return "balanced";
  }
}

/**
 * NOVA's particle core in the panel (src/lib/novaCore.js). It moves only for
 * Izuki's real state and, while listening, the microphone level the core
 * measured (`izuki://voice-level`). It rests whenever the panel isn't in use,
 * and falls back to the still IZUKI mark where WebGL isn't available.
 */
export function NovaCore({
  state,
  rebuild = 0,
  small = false,
}: {
  state: CoreState;
  rebuild?: number;
  small?: boolean;
}) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const coreRef = useRef<Core | null>(null);
  const [failed, setFailed] = useState(false);
  const [quality, setQuality] = useState(qualityNow);
  useEffect(() => {
    const changed = () => setQuality(qualityNow());
    window.addEventListener(CORE_QUALITY_EVENT, changed);
    return () => window.removeEventListener(CORE_QUALITY_EVENT, changed);
  }, []);

  // The latest state, for a core that finishes loading after it changed.
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const host = boxRef.current;
    if (!host) return;
    let alive = true;
    let stop: (() => void) | undefined;
    // Loaded on demand: Three.js stays out of the panel's start-up, and
    // shares one copy with the 3D faces that load the same way.
    void import("../lib/novaCore.js")
      .then(({ createCore }) => {
        if (!alive) return;
        // A fresh canvas each time: the old one's GPU context is released on
        // cleanup, and a released context can't be used again.
        const canvas = document.createElement("canvas");
        canvas.className = "nova-core";
        canvas.setAttribute("aria-hidden", "true");
        host.appendChild(canvas);
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
        let core: Core;
        try {
          core = createCore(canvas, {
            quality: small ? "lightweight" : quality,
            reducedMotion: calm.matches,
            scale: small ? 0.32 : 1,
          });
        } catch {
          canvas.remove();
          setFailed(true);
          return;
        }
        coreRef.current = core;
        core.setState(stateRef.current);

        // Rest while the panel isn't the window in use (the app's `izk-away`).
        const sync = () =>
          core.setAwake(
            !document.documentElement.classList.contains("izk-away"),
          );
        sync();
        const away = new MutationObserver(sync);
        away.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["class"],
        });
        const box =
          typeof ResizeObserver === "undefined"
            ? null
            : new ResizeObserver(() => core.resize());
        box?.observe(canvas);
        const offLevel = on<number>(EV.voiceLevel, (l) =>
          core.setLevel(typeof l === "number" ? l : 0),
        );

        // "Auto": measure this PC's GPU once, at Balanced, and step down if a frame costs too much.
        let measure = 0;
        if (!small && coreQualityChoice() === "auto") {
          try {
            if (!localStorage.getItem(MEASURED_KEY)) {
              measure = window.setTimeout(() => {
                core.bench(10);
                // Budget: a 60 Hz frame is 16.7 ms and the core is a guest in it.
                const ms = core.bench(40);
                // Step the running core down now, unless the person picked a level meanwhile.
                if (ms > 4 && coreQualityChoice() === "auto") setQuality("lightweight");
                try {
                  localStorage.setItem(
                    MEASURED_KEY,
                    ms > 4 ? "lightweight" : "balanced",
                  );
                } catch {
                  /* private storage: measure again next time */
                }
              }, 2000);
            }
          } catch {
            /* no storage: stay at Balanced */
          }
        }

        stop = () => {
          window.clearTimeout(measure);
          away.disconnect();
          box?.disconnect();
          void offLevel.then((f) => f());
          core.dispose();
          canvas.remove();
          coreRef.current = null;
        };
      })
      .catch(() => alive && setFailed(true));

    return () => {
      alive = false;
      stop?.();
    };
  }, [small, quality]);

  useEffect(() => coreRef.current?.setState(state), [state]);
  useEffect(() => {
    if (rebuild) coreRef.current?.reconstruct();
  }, [rebuild]);

  if (failed)
    return <IzukiMark size={small ? 26 : 120} className="nova-core-still" />;
  return <span ref={boxRef} className="nova-core-box" aria-hidden="true" />;
}
