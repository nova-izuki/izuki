import type { ProviderConfig, ProviderId } from "./types";

/** Direct APIs that are no longer available. Their saved keys are not used. */
const RETIRED: ReadonlySet<ProviderId> = new Set<ProviderId>(["meta"]);
export const isRetiredProvider = (id: ProviderId) => RETIRED.has(id);

function localAddress(address: string): boolean {
  try {
    const raw = address.trim();
    const host = new URL(raw.includes("://") ? raw : "http://" + raw)
      .hostname.replace(/^\[|\]$/g, "").toLowerCase();
    return ["localhost", "::1", "::", "0.0.0.0"].includes(host) || /^127(?:\.\d{1,3}){3}$/.test(host);
  } catch {
    return false;
  }
}

/** An enabled candidate can be checked, but this is not evidence it works. */
export function canProbeProvider(p?: ProviderConfig): p is ProviderConfig {
  return !!p && !isRetiredProvider(p.id) && !!p.model.trim() && !!p.base_url.trim() &&
    (!!p.api_key.trim() || p.id === "ollama" || p.id === "9router" ||
      (p.id === "custom" && localAddress(p.base_url)));
}

export type ConnectionState = {
  stage: "saved" | "checking" | "ready" | "needs_attention";
  text: string;
};
type CheckResult = { ok: boolean; text: string; receipt?: symbol };
type Record = { config: ProviderConfig; state: ConnectionState; receipt: symbol; revision?: string; job?: Promise<CheckResult> };

// Compare the exact connection and enabled intent in memory only. Turning
// a provider off invalidates an outstanding check and its prior evidence.
export function sameConnection(a?: ProviderConfig, b?: ProviderConfig): boolean {
  return !!a && !!b && a.id === b.id && a.model === b.model &&
    a.base_url === b.base_url && a.api_key === b.api_key && a.enabled === b.enabled;
}

const saved: ConnectionState = {
  stage: "saved", text: "Saved. Connection not checked this session.",
};
const checking: ConnectionState = {
  stage: "checking", text: "Checking the saved connection...",
};
const failed: ConnectionState = {
  stage: "needs_attention", text: "Connection not confirmed. Check the key, model and address in Settings.",
};
const stale: CheckResult = {
  ok: false, text: "The connection changed while it was checked. Check it again.",
};

function checkedState(p: ProviderConfig, response: string): ConnectionState {
  // The existing Rust probe checks reachability/key/model-list, not actual
  // generation. Require exact selected model evidence even from legacy responses.
  const result = response.trim().replace(/^ok\s*(?:—|-)\s*/i, "");
  if (!/^ok\s*(?:—|-)\s*/i.test(response.trim())) return failed;
  if (p.id === "ollama" && result !== p.model + " is ready") {
    return { stage: "needs_attention", text: "Ollama answered, but the selected model is not ready. Choose or download it first." };
  }
  if (p.id === "9router" && result !== "9Router is running, using " + p.model) return failed;
  if (p.id !== "ollama" && p.id !== "9router" &&
      result !== "key accepted, using " + p.model &&
      result !== "key accepted, using " + p.model.trim()) return failed;
  return { stage: "ready", text: "Connection checked this session. Actual answers and provider limits can vary." };
}

type Sources = {
  current: (id: ProviderId) => ProviderConfig | undefined;
  saved: (id: ProviderId) => Promise<{config: ProviderConfig; revision: string}>;
  flush: () => Promise<void>;
  probe: (id: ProviderId, expectedRevision: string) => Promise<{revision: string; response: string}>;
};

/** Session-only evidence. No timers, automatic network requests or persistent keys. */
export function createProviderChecks(sources: Sources) {
  const records = new Map<ProviderId, Record>();
  const listeners = new Set<() => void>();
  let version = 0;
  const changed = () => { version++; for (const listener of listeners) listener(); };

  function state(p?: ProviderConfig, includeDisabled = false): ConnectionState {
    if (!p || isRetiredProvider(p.id)) return { stage: "needs_attention", text: "Choose an available AI connection." };
    if (!p.enabled && !includeDisabled) return { stage: "needs_attention", text: "Disabled in Settings." };
    if (!canProbeProvider(p)) return { stage: "needs_attention", text: "Add a connection, key (if needed) and model in Settings." };
    const checked = records.get(p.id);
    return checked && sameConnection(checked.config, p) ? checked.state : saved;
  }

  function invalidate(providers: ProviderConfig[]) {
    let dirty = false;
    for (const [id, rec] of records) {
      if (!sameConnection(rec.config, providers.find(p => p.id === id))) {
        records.delete(id);
        dirty = true;
      }
    }
    if (dirty) changed();
  }

  // A caller that awaits something else after a check must revalidate its
  // own opaque receipt, not a newer check for the same connection values.
  function isCurrentReceipt(id: ProviderId, result: CheckResult): boolean {
    const rec = records.get(id);
    return result.ok && !!result.receipt && rec?.receipt === result.receipt &&
      rec.state.stage === "ready" && sameConnection(rec.config, sources.current(id));
  }

  // After another await (such as saving optional selection), prove that the
  // exact record AND its admitted backend revision still apply. Never erase a
  // newer record if this operation lost its receipt while reading.
  async function verifyCurrentReceipt(id: ProviderId, result: CheckResult): Promise<boolean> {
    const rec = records.get(id);
    if (!rec || !isCurrentReceipt(id, result)) return false;
    try {
      const latest = await sources.saved(id);
      if (!isCurrentReceipt(id, result)) return false;
      if (latest.revision === rec.revision && sameConnection(rec.config, latest.config)) return true;
    } catch { /* Unknown current revision is not verified. */ }
    if (records.get(id) === rec) { records.delete(id); changed(); }
    return false;
  }

  function check(id: ProviderId, allowDisabled = false): Promise<CheckResult> {
    const config = sources.current(id);
    if (!canProbeProvider(config) || (!allowDisabled && !config.enabled)) {
      return Promise.resolve({ ok: false, text: state(config, allowDisabled).text });
    }
    const existing = records.get(id);
    if (existing?.job && existing.state.stage === "checking" && sameConnection(existing.config, config)) return existing.job;
    // Snapshot exact saved configuration; never log or persist the key.
    const record: Record = { config: { ...config }, state: checking, receipt: Symbol() };
    records.set(id, record);
    const current = () => records.get(id) === record && sameConnection(record.config, sources.current(id));
    const finish = (next: ConnectionState): CheckResult => {
      if (!current()) return stale;
      record.state = next;
      record.job = undefined;
      changed();
      if (!current()) return stale;
      return { ok: next.stage === "ready", text: next.text,
        ...(next.stage === "ready" ? { receipt: record.receipt } : {}) };
    };
    const forget = (): CheckResult => {
      if (records.get(id) === record) { records.delete(id); changed(); }
      return stale;
    };
    record.job = (async () => {
      try {
        await sources.flush();
        if (!current()) return stale;
        const saved = await sources.saved(id);
        if (!current() || !saved.revision || !sameConnection(record.config, saved.config)) return forget();
        const response = await sources.probe(id, saved.revision);
        if (!current() || response.revision !== saved.revision) return forget();
        const latest = await sources.saved(id);
        if (!current() || latest.revision !== saved.revision || !sameConnection(record.config, latest.config)) return forget();
        record.revision = saved.revision;
        return finish(checkedState(record.config, response.response));
      } catch {
        // A network/provider error can include an endpoint or a credential.
        // Show a useful, generic error instead of echoing raw diagnostics.
        return finish(failed);
      }
    })();
    changed();
    return record.job;
  }

  return {
    state, invalidate, check, isCurrentReceipt, verifyCurrentReceipt,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    version: () => version,
  };
}