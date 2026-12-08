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
          <option value="manual">Manual only</option>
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
          <option value="ctrl_right">Ctrl + right-click</option>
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
          <option value="click">Click to record</option>
          <option value="hold">Hold to talk</option>
          <option value="continuous">Continuous</option>
        </select>
      </Row>
    </Section>
  );
}
