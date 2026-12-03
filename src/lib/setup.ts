/**
 * Getting Izuki connected without anything technical: what's set up, and
 * putting a key where it belongs the moment the user copies it (keys.rs
 * recognises it on the clipboard; KeyCatcher.tsx offers it).
 */
import { api, IS_TAURI } from "./ipc";
import { useIzuki } from "./store";
import type { FoundKey, ProviderId, Settings, Setup } from "./types";

const LOCAL: ProviderId[] = ["ollama", "custom", "9router"];

const PROVIDER_OF: Partial<Record<FoundKey["kind"], ProviderId>> = {
  gemini: "gemini",
  openrouter: "openrouter",
  xai: "xai",
  nvidia: "nvidia",
  anthropic: "anthropic",
  openai: "openai",
};

/** Can Izuki think — is its brain a local model, or one with a key? */
export function brainReady(s: Settings): boolean {
  const p = s.providers.find((x) => x.id === s.active_provider);
  if (!p) return false;
  return LOCAL.includes(p.id) || !!p.api_key.trim();
}

/** Whether this exact key is already saved somewhere. */
export function keySaved(s: Settings, f: FoundKey): boolean {
  const k = f.key.trim();
  return (
    s.providers.some((p) => p.api_key.trim() === k) ||
    s.groq_api_key.trim() === k ||
    s.composio_api_key.trim() === k ||
    s.telegram_token.trim() === k
  );
}

/** Keys the user just went off to get — taken without asking when they're copied. */
const expecting = new Set<FoundKey["kind"]>();
export function expectKey(kind: FoundKey["kind"]) {
  expecting.add(kind);
}
export function isExpected(kind: FoundKey["kind"]) {
  return expecting.has(kind);
}

export const KEY_PAGES: Record<"gemini" | "composio" | "groq" | "nvidia", string> = {
  gemini: "https://aistudio.google.com/apikey",
  composio: "https://dashboard.composio.dev/",
  groq: "https://console.groq.com/keys",
  // Signed in: Settings → API Keys (it asks to sign in first).
  nvidia: "https://build.nvidia.com/settings/api-keys",
};

export async function openLink(url: string) {
  if (IS_TAURI) {
    const { openUrl } = await import("@tauri-apps/plugin-opener");
    await openUrl(url);
  } else {
    window.open(url, "_blank");
  }
}

/** Where each brain's key (or download) comes from, for Settings' "Get a key" button. */
export const PROVIDER_PAGES: Partial<Record<ProviderId, { url: string; label: string }>> = {
  gemini: { url: KEY_PAGES.gemini, label: "Get a free key" },
  groq: { url: KEY_PAGES.groq, label: "Get a free key" },
  nvidia: { url: KEY_PAGES.nvidia, label: "Get a free key" },
  openrouter: { url: "https://openrouter.ai/settings/keys", label: "Get a free key" },
  mistral: { url: "https://console.mistral.ai/api-keys", label: "Get a free key" },
  xai: { url: "https://console.x.ai/", label: "Get a key" },
  openai: { url: "https://platform.openai.com/api-keys", label: "Get a key" },
  anthropic: { url: "https://console.anthropic.com/settings/keys", label: "Get a key" },
  ollama: { url: "https://ollama.com/download", label: "Download Ollama" },
  "9router": { url: "https://github.com/diegosouzapw/OmniRoute", label: "Get OmniRoute" },
};

/** Brains whose copied key Izuki picks up by itself (keys.rs knows its shape). */
export const catchesKey = (id: ProviderId) => id in PROVIDER_OF || id === "groq";

/** Open the page for this brain's key; a key copied there is saved by itself when Izuki's window is back (KeyCatcher). */
export function getProviderKey(id: ProviderId) {
  const page = PROVIDER_PAGES[id];
  if (!page) return;
  // Only the kinds keys.rs recognises on the clipboard (Mistral and Meta keys have no telltale prefix).
  if (catchesKey(id)) expectKey(id as FoundKey["kind"]);
  void openLink(page.url);
}

/** Send them to get a free key; it's picked up when they copy it. */
export function getKey(kind: "gemini" | "composio" | "groq" | "nvidia") {
  expectKey(kind);
  void openLink(KEY_PAGES[kind]);
}

/**
 * Smart Connect: put a pasted setup (keys.rs read it) in its brain's place
 * and test it for real. Called only after the person saw what was found and
 * said yes. If the test fails, what was there before is put back.
 */
export async function applySetup(found: Setup): Promise<{ ok: boolean; text: string }> {
  const id = found.provider;
  const st = useIzuki.getState();
  const s = st.settings;
  const before = s.providers.find((p) => p.id === id);
  if (!id || !before || found.problems.length || found.missing.length) return { ok: false, text: "Nothing was saved." };
  const becomeBrain = !brainReady(s) || s.active_provider === id;
  st.patchSettings({
    providers: s.providers.map((p) =>
      p.id === id
        ? {
            ...p,
            enabled: true,
            ...(found.key ? { api_key: found.key } : {}),
            ...(found.model ? { model: found.model } : {}),
            ...(id === "custom" && found.base_url ? { base_url: found.base_url } : {}),
          }
        : p,
    ),
    ...(becomeBrain ? { active_provider: id } : {}),
  });
  await st.flushSettings();
  const r = await api.probeProvider(id).catch((e) => String(e));
  if (r.toLowerCase().startsWith("ok")) {
    window.dispatchEvent(new CustomEvent("izuki:key", { detail: id }));
    return { ok: true, text: becomeBrain ? `${before.label} works — Izuki thinks with it now.` : `${before.label} works — added as another brain.` };
  }
  // A paste that doesn't work never replaces one that did.
  const now = useIzuki.getState().settings;
  st.patchSettings({
    providers: now.providers.map((p) => (p.id === id ? before : p)),
    active_provider: s.active_provider,
  });
  await st.flushSettings();
  return { ok: false, text: `Testing it said: ${r} Nothing was changed.` };
}

/**
 * Put a key where it belongs and check it works. Resolves to what to tell
 * the user (`ok` false when the service said no).
 */
export async function applyKey(found: FoundKey): Promise<{ ok: boolean; text: string }> {
  const st = useIzuki.getState();
  const s = st.settings;
  expecting.delete(found.kind);
  const provider = PROVIDER_OF[found.kind];
  let result: { ok: boolean; text: string };
  if (provider) {
    // It becomes the brain when there isn't a working one yet.
    const becomeBrain = !brainReady(s) || s.active_provider === provider;
    st.patchSettings({
      providers: s.providers.map((p) => (p.id === provider ? { ...p, api_key: found.key, enabled: true } : p)),
      ...(becomeBrain ? { active_provider: provider } : {}),
    });
    await st.flushSettings();
    const r = await api.probeProvider(provider).catch((e) => String(e));
    const ok = r.toLowerCase().startsWith("ok");
    result = ok
      ? { ok, text: becomeBrain ? `${found.label} works — Izuki can think now! 🧠` : `${found.label} works — added as another brain.` }
      : { ok, text: `Saved your ${found.label}, but checking it said: ${r}` };
  } else if (found.kind === "composio") {
    st.patchSettings({ composio_api_key: found.key });
    await st.flushSettings();
    result = await api
      .appsTest(found.key)
      .then(() => ({ ok: true, text: "Composio key works — now tap an app to sign in. 🔌" }))
      .catch((e) => ({ ok: false, text: `Saved your Composio key, but checking it said: ${String(e)}` }));
  } else if (found.kind === "groq") {
    // One Groq key does it all: hearing, the Human voice, and a fast free
    // brain (the brain too when there isn't a working one yet).
    const becomeBrain = !brainReady(s);
    st.patchSettings({
      groq_api_key: found.key,
      providers: s.providers.map((p) => (p.id === "groq" ? { ...p, api_key: found.key, enabled: true } : p)),
      ...(becomeBrain ? { active_provider: "groq" as ProviderId } : {}),
    });
    await st.flushSettings();
    result = {
      ok: true,
      text: becomeBrain
        ? "Groq key added — Izuki can think now, and the Human voice and sharper hearing are ready. 🧠🎙️"
        : "Groq key added — the Human voice, sharper hearing and a fast backup brain are ready. 🎙️",
    };
  } else {
    st.patchSettings({ telegram_token: found.key });
    await st.flushSettings();
    result = { ok: true, text: "Telegram bot added — pair it in Settings → Izuki on your phone. 📲" };
  }
  window.dispatchEvent(new CustomEvent("izuki:key", { detail: found.kind }));
  return result;
}
