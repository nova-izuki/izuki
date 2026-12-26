/**
 * Getting Izuki connected without anything technical: what's set up, and
 * putting a key where it belongs the moment the user copies it (keys.rs
 * recognises it on the clipboard; KeyCatcher.tsx offers it).
 */
import { api, IS_TAURI } from "./ipc";
import { useIzuki } from "./store";
import type { FoundKey, ProviderConfig, ProviderId, Settings } from "./types";
import { canProbeProvider, createProviderChecks, isRetiredProvider, sameConnection } from "./providerReadiness";
export { isRetiredProvider } from "./providerReadiness";
/** Honest display name, including for a brain whose API is closed. */
export const providerLabel = (p: { id: ProviderId; label: string }) =>
  isRetiredProvider(p.id) ? "Meta Llama (closed)" : p.label;

const PROVIDER_OF: Partial<Record<FoundKey["kind"], ProviderId>> = {
  gemini: "gemini",
  openrouter: "openrouter",
  xai: "xai",
  nvidia: "nvidia",
  anthropic: "anthropic",
  openai: "openai",
  groq: "groq",
};

/** Historical name: this checks configuration, not live provider availability. */
export function brainReady(s: Settings): boolean {
  const p = s.providers.find(x => x.id === s.active_provider);
  return !!p?.enabled && canProbeProvider(p);
}

const checks = createProviderChecks({
  current: id => useIzuki.getState().settings.providers.find(p => p.id === id),
  saved: id => api.getProviderProbeConfig(id),
  flush: () => useIzuki.getState().flushSettings(),
  probe: (id, revision) => api.probeProviderAtRevision(id, revision),
});
let selectionRevision = 0;
const applyOperations = new Map<ProviderId, symbol>();
useIzuki.subscribe((next, previous) => {
  if (next.settings.providers !== previous.settings.providers) checks.invalidate(next.settings.providers);
  if (next.settings.active_provider !== previous.settings.active_provider ||
      next.settings.brain_mode !== previous.settings.brain_mode ||
      next.settings.fallback_provider !== previous.settings.fallback_provider) selectionRevision++;
});

export const subscribeProviderChecks = checks.subscribe;
export const providerChecksVersion = checks.version;
export const providerConnectionState = (p?: ProviderConfig, includeDisabled = false) => checks.state(p, includeDisabled);
export const checkProviderConnection = (id: ProviderId, allowDisabled = false) => checks.check(id, allowDisabled);
export const configuredProviderCandidates = (s: Settings) => s.providers.filter(p => p.enabled && canProbeProvider(p));
export const verifiedProviderCount = (s: Settings) => configuredProviderCandidates(s).filter(p => checks.state(p).stage === "ready").length;

/** Manual, one-click connection check. Re-read enabled configuration before each request. */
export async function checkConfiguredConnections() {
  const candidates = configuredProviderCandidates(useIzuki.getState().settings).map(p => ({ ...p }));
  for (const candidate of candidates) {
    const p = useIzuki.getState().settings.providers.find(x => x.id === candidate.id);
    if (p?.enabled && canProbeProvider(p) && sameConnection(candidate, p)) {
      await checkProviderConnection(p.id);
    }
  }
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
  if (isRetiredProvider(id)) return;
  const page = PROVIDER_PAGES[id];
  if (!page) return;
  // Only the kinds keys.rs recognises on the clipboard (Mistral keys have no telltale prefix).
  if (catchesKey(id)) expectKey(id as FoundKey["kind"]);
  void openLink(page.url);
}

/** Send them to get a free key; it's picked up when they copy it. */
export function getKey(kind: "gemini" | "composio" | "groq" | "nvidia") {
  expectKey(kind);
  void openLink(KEY_PAGES[kind]);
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
    const becomeBrain = !brainReady(s) || s.active_provider === provider;
    const selectedAtStart = selectionRevision;
    const operation = Symbol();
    applyOperations.set(provider, operation);
    st.patchSettings({
      providers: s.providers.map((p) => (p.id === provider ? { ...p, api_key: found.key, enabled: true } : p)),
      ...(provider === "groq" ? { groq_api_key: found.key } : {}),
    });
    // Bind the newly copied key before the first await. The checker flushes
    // and snapshots synchronously, so A can never borrow B's later result.
    const applied = useIzuki.getState().settings.providers.find(p => p.id === provider);
    const stillApplies = () => applyOperations.get(provider) === operation &&
      sameConnection(applied, useIzuki.getState().settings.providers.find(p => p.id === provider));
    const checked = await checkProviderConnection(provider);
    const hasCurrentReceipt = () => checks.isCurrentReceipt(provider, checked);
    const backendReceiptCurrent = checked.ok && await checks.verifyCurrentReceipt(provider, checked);
    const now = useIzuki.getState().settings;
    // A valid result may fill a missing selection, but must not undo a newer
    // manual choice (even A-to-B-to-A), disable, or a second pasted key.
    if (backendReceiptCurrent && hasCurrentReceipt() && stillApplies() && becomeBrain && selectionRevision === selectedAtStart &&
        now.active_provider === s.active_provider && !brainReady(now) &&
        providerConnectionState(now.providers.find(p => p.id === provider)).stage === "ready") {
      st.patchSettings({ active_provider: provider });
      await st.flushSettings();
    }
    // Selection's second settings flush can yield to a disable/re-enable or
    // a newer check. Do not use a historical ok or someone else's receipt.
    const finalReceiptCurrent = checked.ok && backendReceiptCurrent && await checks.verifyCurrentReceipt(provider, checked);
    result = !stillApplies() || (checked.ok && (!finalReceiptCurrent || !hasCurrentReceipt()))
      ? { ok: false, text: "This connection was changed or replaced while checking. Check the current connection instead." }
      : checked.ok
        ? { ok: true, text: provider === "groq"
            ? "Groq connection checked. Voice and hearing have not been tested."
            : found.label + " connection checked. Actual answer availability can vary." }
        : { ok: false, text: found.label + ": " + checked.text };
    if (applyOperations.get(provider) === operation) applyOperations.delete(provider);
  } else if (found.kind === "composio") {
    st.patchSettings({ composio_api_key: found.key });
    await st.flushSettings();
    result = await api
      .appsTest(found.key)
      .then(() => ({ ok: true, text: "Composio key works — now tap an app to sign in. 🔌" }))
      .catch((e) => ({ ok: false, text: `Saved your Composio key, but checking it said: ${String(e)}` }));
  } else {
    st.patchSettings({ telegram_token: found.key });
    await st.flushSettings();
    result = { ok: true, text: "Telegram bot added — pair it in Settings → Izuki on your phone. 📲" };
  }
  window.dispatchEvent(new CustomEvent("izuki:key", { detail: found.kind }));
  return result;
}
