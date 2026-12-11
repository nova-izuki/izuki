import { useState } from "react";
import { Sparkles } from "lucide-react";
import { useIzuki } from "../lib/store";
import { brainReady } from "../lib/setup";
import type { Settings } from "../lib/types";
import { Segmented } from "./ui";

/**
 * Settings for people who don't want settings: one "set it all up" tap and
 * three plain questions, A B C. Everything else stays below, unchanged.
 */

// What "Set it all up for me" picks. Never the microphone or an AI key.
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
  const [done, setDone] = useState<null | { said: string; before: Partial<Settings> }>(null);

  const setAll = () => {
    const before = Object.fromEntries(Object.keys(EASY_PICKS).map((k) => [k, settings[k as keyof Settings]])) as Partial<Settings>;
    patch(EASY_PICKS);
    const brain = brainReady(settings);
    setDone({
      said: brain
        ? "Done: Izuki asks before anything big, learns how you work, and shows each click first."
        : "Done: Izuki asks before anything big, learns how you work, and shows each click first. Last step: pick its AI.",
      before,
    });
    if (!brain) setSetupOpen(true);
  };

  // Answering a question yourself makes the old Undo stale.
  const set = (p: Partial<Settings>) => {
    setDone(null);
    patch(p);
  };

  return (
    <div className="izk-card izk-easy flex flex-col gap-3 p-4" id="settings-easy">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold tracking-[-0.01em] text-izk-ink">Easy settings</div>
          <div className="mt-0.5 text-[11.5px] leading-snug text-izk-muted">One tap does it all, or answer three questions. The rest is below if you ever want it.</div>
        </div>
        <button type="button" onClick={setAll} className="izk-btn-primary izk-no-drag inline-flex h-[38px] items-center gap-2 px-4 text-[12.5px] font-semibold">
          <Sparkles size={15} /> Set it all up for me
        </button>
      </div>
      {done && (
        <div role="status" className="flex flex-wrap items-center gap-2 text-[11.5px] text-izk-muted">
          <span>{done.said}</span>
          <button
            type="button"
            onClick={() => {
              patch(done.before);
              setDone(null);
            }}
            className="izk-pill izk-no-drag px-2 py-0.5 text-[10.5px] font-semibold"
          >
            Undo
          </button>
        </div>
      )}
      <Question letter="A" title="Before Izuki does something big">
        <Segmented
          size="sm"
          value={settings.approval_mode ?? "smart"}
          onChange={(v) => set({ approval_mode: v })}
          options={[
            { value: "manual", label: "Always ask me" },
            { value: "smart", label: "Ask when it matters" },
            { value: "auto", label: "Just do it" },
          ]}
        />
      </Question>
      <Question letter="B" title="How you call Izuki">
        <Segmented
          size="sm"
          value={settings.voice_wake_enabled ? "voice" : "keys"}
          onChange={(v) => set({ voice_wake_enabled: v === "voice" })}
          options={[
            { value: "voice", label: "Say “Hey Nova”" },
            { value: "keys", label: "Keys and clicks only" },
          ]}
        />
      </Question>
      <Question letter="C" title="Learn how I talk and work">
        <Segmented
          size="sm"
          value={settings.learn_from_me ? "yes" : "no"}
          onChange={(v) => set({ learn_from_me: v === "yes" })}
          options={[
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ]}
        />
      </Question>
      <p className="text-[10.5px] leading-snug text-izk-muted">
        Payments, passwords, deleting for good and handing in school work always ask, whatever you pick.
      </p>
    </div>
  );
}

function Question({ letter, title, children }: { letter: string; title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="izk-easy-letter grid h-[24px] w-[24px] flex-none place-items-center rounded-full text-[11px] font-bold">{letter}</span>
      <span className="min-w-[150px] flex-1 text-[12.5px] font-medium text-izk-ink">{title}</span>
      {children}
    </div>
  );
}
