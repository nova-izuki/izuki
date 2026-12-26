import { useState } from "react";
import { AlertTriangle, Check, BadgeCheck } from "lucide-react";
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
  // The recommended button's result: shown only after the saved settings were read back.
  const [done, setDone] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const useRecommended = async () => {
    setSaid(null);
    setDone(null);
    setSaving(true);
    patch(EASY_PICKS);
    try {
      await useIzuki.getState().flushSettings();
      const saved = await api.getSettings();
      const missed = (Object.keys(EASY_PICKS) as (keyof Settings)[]).filter((k) => saved[k] !== EASY_PICKS[k]);
      if (missed.length) {
        setDone({ ok: false, text: `Some settings didn't stick (${missed.join(", ")}). Press the button again, or set them below.` });
        return;
      }
      const brain = brainReady(saved);
      setDone({
        ok: true,
        text: `Saved and checked. Izuki now asks only when it matters and learns how you work, on this PC only.${brain ? "" : " Last step: pick Izuki's AI."}`,
      });
      if (!brain) setSetupOpen(true);
    } catch (e) {
      setDone({ ok: false, text: `Couldn't confirm the save: ${String(e)}. Press the button again.` });
    } finally {
      setSaving(false);
    }
  };
  const set = (p: Partial<Settings>) => {
    setSaid(null);
    setDone(null);
    patch(p);
  };
  const seeMemory = () => {
    setTab("draw");
    setTimeout(() => jumpTo("draw-memory"), 300);
  };

  return (
    <div className="izk-card izk-easy izk-liquid flex flex-col gap-4 p-4" id="settings-easy">
      <div>
        <div className="text-[16px] font-semibold tracking-[-0.01em] text-izk-ink">Make Izuki yours</div>
        <div className="mt-0.5 text-[12px] leading-snug text-izk-muted">A few simple choices. Izuki handles the rest.</div>
      </div>
      <button
        type="button"
        onClick={() => void useRecommended()}
        disabled={saving}
        className="izk-btn-primary izk-no-drag inline-flex h-[40px] items-center justify-center gap-2 px-4 text-[13px] font-semibold disabled:opacity-70"
      >
        <BadgeCheck size={15} /> {saving ? "Saving…" : "Use recommended settings"}
      </button>
      {done && (
        <div role="status" className={`izk-easy-done izk-settle -mt-1 flex items-start gap-2 rounded-[12px] border px-3 py-2 text-[12px] leading-snug ${done.ok ? "is-ok" : "is-bad"}`}>
          {done.ok ? <Check size={14} strokeWidth={3} className="mt-[1px] flex-none" /> : <AlertTriangle size={14} className="mt-[1px] flex-none" />}
          <span>{done.text}</span>
        </div>
      )}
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
        title="How should Izuki work while it does something?"
        value={settings.execution_auto ? "auto" : settings.execution_mode}
        onChange={(v) => set(v === "auto" ? { execution_auto: true } : { execution_mode: v as Settings["execution_mode"], execution_auto: false })}
        options={[
          ["auto", "Automatic: the least disruptive way for each step"],
          ["focus", "Focus: watch each step on screen"],
          ["background", "Background: never uses your mouse, keys or window"],
        ]}
      >
        <p className="text-[11px] leading-snug text-izk-muted">
          Automatic uses the page or the app's own controls first; it moves your mouse only when nothing else works and you have paused. Focus shows the hand on screen and may use your mouse and keys. Background is strict: if a step needs the real mouse or keyboard, Izuki first tries another way; if none works, it stops and says so.
        </p>
      </Choice>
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
