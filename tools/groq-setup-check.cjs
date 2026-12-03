const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const vm = require("node:vm");
const js = ts.transpileModule(fs.readFileSync(path.join(__dirname, "../src/lib/setup.ts"), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

async function run(probe, next, hasWorkingBrain = false) {
  const events = [];
  const got = { kind: "groq", key: "fake-test-value", label: "Groq" };
  const store = {
    settings: {
      active_provider: "gemini",
      providers: [{ id: "gemini", api_key: hasWorkingBrain ? "fake-backup" : "" }, { id: "groq", api_key: "" }],
    },
    patchSettings(patch) { this.settings = { ...this.settings, ...patch }; },
    async flushSettings() { events.push("flush"); },
  };
  const exports = {};
  vm.runInNewContext(js, {
    exports,
    require(name) {
      if (name === "./store") return { useIzuki: { getState: () => store } };
      if (name === "./ipc") return { api: { async probeProvider(id) {
        assert.equal(id, "groq");
        assert.equal(store.settings.groq_api_key, got.key);
        assert.equal(store.settings.active_provider, "gemini");
        events.push("probe");
        if (next) store.patchSettings({ active_provider: next });
        return await probe();
      } } };
      throw Error(name);
    },
    window: { dispatchEvent() { events.push("key event"); } },
    CustomEvent: class {},
  });
  const result = await exports.applyKey(got);
  return { result, active: store.settings.active_provider, events };
}
(async () => {
  const good = await run(async () => "ok: connected");
  assert.equal(good.result.ok, true);
  assert.equal(good.active, "groq");
  assert.deepEqual(good.events, ["flush", "probe", "flush", "key event"]);
  const bad = await run(async () => { throw Error("private test error"); });
  assert.equal(bad.result.ok, false);
  assert.equal(bad.active, "gemini");
  assert(!bad.result.text.includes("private test error"));
  const stillUsing = await run(async () => "ok: connected", undefined, true);
  assert.equal(stillUsing.active, "gemini");
  const switched = await run(async () => "ok: connected", "ollama");
  assert.equal(switched.active, "ollama");
  console.log("Groq setup: checks the key, preserves the active brain on failure, and respects a new selection.");
})().catch((e) => { console.error(e); process.exitCode = 1; });
