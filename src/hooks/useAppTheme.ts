import { useEffect } from "react";
import { api, EV, on } from "../lib/ipc";
import { applyTheme } from "../lib/themes";

/**
 * Put the app's colours on the overlay window and keep them in step.
 *
 * The config panel owns settings and applies the theme there; the overlay is
 * a separate webview, so it reads the same two fields at start and follows
 * `izuki://settings-changed`. "Auto" moves with the time of day, like the
 * panel. If the read fails, the stylesheet's default colours stay.
 */
export function useAppTheme() {
  useEffect(() => {
    let alive = true;
    let latest = { theme: "nova", color: "" };
    const paint = () => {
      if (alive) applyTheme(latest.theme, latest.color);
    };
    const load = async () => {
      try {
        const s = await api.getSettings();
        if (!alive) return;
        latest = {
          theme: s.app_theme || "nova",
          color: s.app_theme_color || "",
        };
        paint();
      } catch {
        /* Keep the default colours. */
      }
    };
    void load();
    const off = on(EV.settingsChanged, () => void load());
    const timer = window.setInterval(paint, 10 * 60_000);
    return () => {
      alive = false;
      window.clearInterval(timer);
      void off.then((stop) => stop());
    };
  }, []);
}
