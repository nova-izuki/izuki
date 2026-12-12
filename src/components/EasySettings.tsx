import { useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { api } from "../lib/ipc";
import { useIzuki } from "../lib/store";
import { brainReady } from "../lib/setup";
import type { Settings } from "../lib/types";
import { jumpTo } from "./JumpBar";

/**
 * Settings for people who don't want settings: one tap for the recommended
 * setup, and three plain questions underneath. Everything else is under
 * Advanced settings below, unchanged.
 */

// What "Use recommended settings" picks. Never the microphone or an AI key.
export const EASY_PICKS: Partial<Settings> = {
  approval_mode: "smart",
  learn_from_me: true,
  control_style: "precision",
  click_highlight: true,
  confirm_before_act: true,
  quick_touch_activation: "manual",
  quick_touch_gesture: "ctrl_right",
  quick_touch_recording: "click",
};

export function EasySettings() {
  const settings = useIzuki((s) => s.settings);
  const patch = useIzuki((s) => s.patchSettings);
  const setSetupOpen = useIzuki((s) => s.setSetupOpen);
  const setTab = useIzuki((s) => s.setTab);
  const [said, setSaid] = useState<string | null>(null);

  const useRecommended = () => {
    patch(EASY_PICKS);
    const brain = brainReady(settings);
    setSaid(brain ? "Recommended settings are on. Change any answer below." : "Recommended settings are on. Last step: pick Izuki's AI.");
    if (!brain) setSetupOpen(true);
  };
  const set = (p: Partial<Settings>) => {
    setSaid(null);
    patch(p);
  };
  const seeMemory = () => {
    setTab("draw");
    setTimeout(() => jumpTo("draw-memory"), 300);
  };

  return (
    <div className="izk-card izk-easy flex flex-col gap-4 p-4" id="settings-easy">
      <div>
        <div className="text-[16px] font-semibold tracking-[-0.01em] text-izk-ink">Make Izuki yours</div>
        <div className="mt-0.5 text-[12px] leading-snug text-izk-muted">Three simple choices. Izuki handles the rest.</div>
      </div>
      <button type="button" onClick={useRecommended} className="izk-btn-primary izk-no-drag inline-flex h-[40px] items-center justify-center gap-2 px-4 text-[13px] font-semibold">
        <Sparkles size={15} /> Use recommended settings
      </button>
      {said && (
        <div role="status" className="-mt-2 text-[11.5px] text-izk-muted">
          {said}
        </div>
      )}
      <Choice
        title="When should Izuki ask permission?"
        value={settings.approval_mode ?? "smart"}
        onChange={(v) => set({ approval_mode: v as Settings["approval_mode"] })}
        options={[
          ["manual", "Always ask before taking action"],
          ["smart", "Ask only when it matters"],
          ["auto", "Handle routine tasks automatically"],
        ]}
      />
      <Choice
        title="How do you want to talk to Izuki?"
        value={settings.voice_wake_enabled ? "voice" : "keys"}
        onChange={(v) => set({ voice_wake_enabled: v === "voice" })}
        options={[
          ["voice", "Voice: say “Hey Nova”"],
          ["keys", "Keyboard and mouse"],
        ]}
      />
      <Choice
        title="Should Izuki learn your preferences?"
        value={settings.learn_from_me ? "yes" : "no"}
        onChange={(v) => set({ learn_from_me: v === "yes" })}
        options={[
          ["yes", "Yes, remember how I work"],
          ["no", "No, don't learn from my activity"],
        ]}
      >
        <p className="text-[11px] leading-snug text-izk-muted">
          When on, it keeps (on this PC only) the things you ask for most days, so it can offer them, and how you write. Never passwords.{" "}
          <button type="button" onClick={seeMemory} className="izk-no-drag font-semibold text-izk-ink underline decoration-white/30 underline-offset-2">
            See or delete what it remembers
          </button>
          {" · "}
          <button
            type="button"
            onClick={() => void api.forgetLearnedStyle().then(() => setSaid("Izuki forgot how you write."), (e) => setSaid(String(e)))}
            className="izk-no-drag font-semibold text-izk-ink underline decoration-white/30 underline-offset-2"
          >
            Forget how I write
          </button>
        </p>
      </Choice>
      <p className="text-[11px] leading-snug text-izk-muted">Payments, passwords, permanent deletion and school submissions always need your approval, whatever you pick.</p>
    </div>
  );
}

/** One question, its answers stacked; the one in use is ticked. */
function Choice({
  title,
  value,
  onChange,
  options,
  children,
}: {
  title: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="text-[12.5px] font-semibold text-izk-ink">{title}</div>
      <div role="radiogroup" aria-label={title} className="flex flex-col gap-1">
        {options.map(([v, label]) => {
          const on = v === value;
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(v)}
              className={`izk-easy-choice izk-no-drag flex items-center gap-2.5 rounded-[12px] border px-3 py-2 text-left text-[12px] transition-colors ${on ? "is-on text-izk-ink" : "border-white/10 bg-white/[0.03] text-izk-muted hover:bg-white/[0.06] hover:text-izk-ink"}`}
            >
              <span className="izk-easy-dot grid h-[16px] w-[16px] flex-none place-items-center rounded-full border border-white/25">{on && <Check size={11} strokeWidth={3} />}</span>
              {label}
            </button>
          );
        })}
      </div>
      {children}
    </div>
  );
}
