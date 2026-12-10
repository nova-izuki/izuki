import { useState } from "react";
import { MousePointer2, Mic, Sparkles } from "lucide-react";
import { useIzuki } from "../lib/store";
import { api } from "../lib/ipc";
import { Row, Section, Toggle } from "./ui";

/**
 * The three choices people actually make about Quick Touch. Everything else
 * (chords, gestures) stays one line below, in plain language, and nothing
 * here changes ordinary right-click or takes the mic without being asked.
 */
export function QuickTouchCard() {
  const settings = useIzuki((s) => s.settings);
  const patch = useIzuki((s) => s.patchSettings);
  const mode = settings.quick_touch_activation ?? "manual";
  const gesture = settings.quick_touch_gesture ?? "ctrl_right";
  const recording = settings.quick_touch_recording ?? "click";
  // The three choices have one setup most people want. "Auto" sets exactly
  // those, never turns the microphone on, and keeps the old values so one tap
  // can put them back.
  const [auto, setAuto] = useState<null | { said: string; undo: () => void }>(null);
  const recommended = () => {
    const before = {
      activation: mode,
      gesture,
      recording,
      wake: !!settings.voice_wake_enabled,
    };
    patch({
      quick_touch_activation: "manual",
      quick_touch_gesture: "ctrl_right",
      quick_touch_recording: "click",
      voice_wake_enabled: false,
    });
    setAuto({
      said: "Set to Manual only, Ctrl + right-click and click to record. Hey Nova is off.",
      undo: () => {
        patch({
          quick_touch_activation: before.activation,
          quick_touch_gesture: before.gesture,
          quick_touch_recording: before.recording,
          voice_wake_enabled: before.wake,
        });
        setAuto(null);
      },
    });
  };

  const setMode = (value: "manual_hey" | "manual" | "hey") => {
    patch({
      quick_touch_activation: value,
      // Manual-only must not leave a wake-word stream running. Hey-only
      // turns it on; the combined option leaves the person's own choice.
      // Choosing a mode that includes Hey Nova is the explicit consent for
      // wake listening; Manual only always turns it off.
      voice_wake_enabled: value !== "manual",
    });
  };

  return (
    <Section
      id="settings-quick-touch"
      title="Quick Touch"
      group="Keys"
      foldable
      hint="The small capsule beside your pointer. Plain right-click is never captured; only the gesture you choose opens it. Hand users can assign Quick Touch to an Air-control quick gesture."
    >
      <Row
        label="In a hurry?"
        hint="One tap sets the three choices below to the recommended setup. It never turns the microphone or Hey Nova on."
      >
        <button
          type="button"
          aria-label="Set the recommended Quick Touch setup"
          onClick={recommended}
          className="izk-btn-primary izk-no-drag px-3 py-1.5 text-[11px] font-semibold"
        >
          Auto: recommended
        </button>
      </Row>
      {auto && (
        <div role="status" className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-izk-muted">
          <span>{auto.said}</span>
          <button
            type="button"
            aria-label="Undo the Quick Touch change"
            onClick={auto.undo}
            className="izk-pill izk-no-drag px-2 py-0.5 text-[10.5px] font-semibold"
          >
            Undo
          </button>
        </div>
      )}
      <p className="mt-1.5 text-[10.5px] leading-snug text-izk-muted">
        Recommended: Manual only, so nothing listens until you open the capsule. Ctrl + right-click, so a plain right-click still works. Click to record, so a click starts and a click finishes.
      </p>
      <div className="izk-divider" />
      <Row
        label="How I open it"
        hint={
          mode === "manual"
            ? "No wake-word listening. Shortcuts, gestures and the capsule still use the microphone only when you open them."
            : mode === "hey"
              ? "Hey Nova only. Manual gestures and the Quick Touch shortcut stay quiet."
              : "Manual gestures and Hey Nova both open this capsule. Hey Nova keeps its wake listener active; the capsule's own microphone opens when you activate it."
        }
        icon={<Sparkles size={14} strokeWidth={2.3} />}
      >
        <select
          aria-label="Quick Touch activation"
          className="izk-field izk-no-drag max-w-[184px] py-1 text-[11.5px]"
          value={mode}
          onChange={(e) => setMode(e.target.value as "manual_hey" | "manual" | "hey")}
        >
          <option value="manual_hey">Manual + Hey Nova</option>
          <option value="manual">Manual only (recommended)</option>
          <option value="hey">Hey Nova only</option>
        </select>
      </Row>
      <div className="izk-divider" />
      <Row
        label="Mouse gesture"
        hint={
          gesture === "ctrl_right"
            ? "Hold Ctrl and click the right button. An ordinary right-click still opens the normal menu."
            : gesture === "right_hold"
              ? "Hold the right button still for a moment. A normal short right-click still opens the normal menu."
              : gesture === "middle_hold"
              ? "Hold the middle button for a moment. A short middle-click still pastes and starts autoscroll."
              : gesture === "off"
                ? "No pointer gesture. Use the keyboard shortcut, a hand gesture in Air control, the floating control or Hey Nova."
                : "Press the chosen side button; the other side button keeps its normal back/forward behaviour."
        }
        icon={<MousePointer2 size={14} strokeWidth={2.3} />}
      >
        <select
          aria-label="Quick Touch mouse gesture"
          className="izk-field izk-no-drag max-w-[184px] py-1 text-[11.5px]"
          value={gesture}
          onChange={(e) =>
            patch({ quick_touch_gesture: e.target.value as typeof settings.quick_touch_gesture })
          }
        >
          <option value="ctrl_right">Ctrl + right-click (recommended)</option>
          <option value="right_hold">Right-button hold</option>
          <option value="middle_hold">Middle-button hold</option>
          <option value="side1">Side button 1</option>
          <option value="side2">Side button 2</option>
          <option value="off">Off</option>
        </select>
      </Row>
      <div className="izk-divider" />
      <Row
        label="Floating button"
        hint="A small Quick Touch button at the bottom-right of the desktop. Off by default so the screen stays clear."
      >
        <Toggle
          label="Floating Quick Touch button"
          checked={!!settings.quick_touch_floating}
          onChange={(v) => patch({ quick_touch_floating: v })}
        />
      </Row>
      <div className="izk-divider" />
      <Row
        label="Try it"
        hint="Opens the capsule beside the pointer and starts listening immediately; press Escape or Cancel to stop."
      >
        <button
          type="button"
          onClick={() => void api.quickTouchShow().catch(() => undefined)}
          className="izk-pill izk-no-drag px-3 py-1.5 text-[11px] font-semibold"
        >
          Open Quick Touch
        </button>
      </Row>
      <div className="izk-divider" />
      <Row
        label="When I speak"
        hint={
          recording === "click"
            ? "Click once, let go and speak freely. Click finish when done — you can keep using other apps while it records."
            : recording === "hold"
              ? "Hold the shortcut or gesture, speak, release to finish."
              : "Speak naturally. After each answer the capsule listens again by itself; stop talking and it ends the conversation. The finish button ends it immediately."
        }
        icon={<Mic size={14} strokeWidth={2.3} />}
      >
        <select
          aria-label="Quick Touch recording mode"
          className="izk-field izk-no-drag max-w-[184px] py-1 text-[11.5px]"
          value={recording}
          onChange={(e) =>
            patch({ quick_touch_recording: e.target.value as typeof settings.quick_touch_recording })
          }
        >
          <option value="click">Click to record (recommended)</option>
          <option value="hold">Hold to talk</option>
          <option value="continuous">Continuous</option>
        </select>
      </Row>
    </Section>
  );
}
