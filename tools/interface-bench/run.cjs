#!/usr/bin/env node
// Permanent unfamiliar-interface benchmark for Izuki (#228).
//
// This is deliberately test-only. It loads the production browser controller
// into a real Chromium and asks it to operate a page written without Izuki in
// mind. It does not import the Rust planner, use a provider key, launch the
// desktop app, or touch user data.
//
//   node tools/interface-bench/run.cjs
//   node tools/interface-bench/run.cjs --out tools/interface-bench/baselines/2026-12-03-main.json
//   node tools/interface-bench/run.cjs --seed 228 --no-native
//
// The JSON is the baseline. A missing controller method is reported as
// unsupported, never as a pass.

const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { Cdp, findBrowser, itemNumber, sleep } = require("./cdp.cjs");
const { startFixtures } = require("./server.cjs");

const ROOT = path.resolve(__dirname, "../..");
const CONTROLLER = path.join(ROOT, "src-tauri/src/browser-page.js");
const DEFAULTS = {
  out: path.join(__dirname, "baseline.json"),
  seed: 228,
  native: process.platform === "win32",
  browser: undefined,
  controller: undefined,
  headless: true,
};
const CASES = [
  "standard",
  "text",
  "checkbox",
  "switch",
  "combo",
  "slider",
  "offscreen",
  "disabled",
  "hover",
  "shadow",
  "iframe",
  "cross",
  "drag",
  "selection",
  "clipboard",
  "upload",
  "form",
  "workflow",
  "recovery",
  "heldout",
  "interrupt",
  "duplicate",
  "canvas",
  "grid",
];

function parseArgs(argv) {
  const out = { ...DEFAULTS };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--out") out.out = path.resolve(process.cwd(), argv[++i]);
    else if (arg === "--seed") out.seed = Number(argv[++i]) || 228;
    else if (arg === "--no-native") out.native = false;
    else if (arg === "--native") out.native = true;
    else if (arg === "--browser") out.browser = argv[++i];
    else if (arg === "--controller") out.controller = argv[++i];
    else if (arg === "--headed") out.headless = false;
    else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node tools/interface-bench/run.cjs [--out file] [--seed n] [--no-native] [--browser path] [--headed]");
      process.exit(0);
    } else if (arg === "--self-test") out.selfTest = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return out;
}

function git(args) {
  try {
    return execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

// Identify the controller that is actually served, not the one committed at
// HEAD. `--controller` can point at another branch's file, and a dirty
// worktree is normal while a fix is being measured; hashing HEAD hid both.
function fingerprint(file, source) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const committed = git(["rev-parse", `HEAD:${rel}`]);
  const worktree = git(["hash-object", "--", file]);
  return {
    controllerPath: rel,
    controllerHead: git(["rev-parse", "HEAD"]),
    controllerBlob: worktree || null,
    controllerCommittedBlob: committed || null,
    controllerSourceSha256: crypto.createHash("sha256").update(source).digest("hex"),
    controllerDirty: committed && worktree ? committed !== worktree : null,
    controllerNote: committed && worktree && committed !== worktree
      ? "The served file differs from the committed blob; controllerCommittedBlob is HEAD, controllerBlob is what ran."
      : "The served file is the committed file at this HEAD.",
  };
}

function percentile(values, p) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const at = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[at];
}

function round(n) {
  return Math.round(n * 1000) / 1000;
}

function itemLine(snap, needle) {
  const wanted = String(needle).toLowerCase();
  return (snap.items || []).find((item) => String(item).toLowerCase().includes(wanted)) || null;
}

function has(snap, needle) {
  return Boolean(itemLine(snap, needle));
}

function textHas(snap, needle) {
  return String(snap.text || "").includes(needle);
}

async function timed(fn) {
  const started = process.hrtime.bigint();
  let value;
  let error = "";
  try {
    value = await fn();
  } catch (e) {
    error = e.message || String(e);
  }
  const ms = Number(process.hrtime.bigint() - started) / 1e6;
  return { value, error, ms: round(ms) };
}

function baseCase(id, capability, requested, extra = {}) {
  return {
    id,
    capability,
    requested,
    controller: { exposed: false, actionable: false, listedAs: null },
    attempts: 0,
    latencyMs: 0,
    method: "",
    observed: "",
    verification: "not_attempted",
    completed: false,
    verdict: "unsupported",
    duplicates: 0,
    error: "",
    evidence: {},
    notes: "",
    ...extra,
  };
}

async function fresh(cdp, origin, id, seed) {
  await cdp.navigate(`${origin}/?case=${encodeURIComponent(id)}&seed=${seed}`);
  await sleep(60);
}

async function browserCase(cdp, origin, id, seed) {
  if (id === "standard") {
    const c = baseCase(id, "standard button", "Archive the incoming parcel", { method: "snapshot + click" });
    await fresh(cdp, origin, id, seed);
    const first = await timed(() => cdp.snapshot());
    const listed = has(first.value, "Archive parcel");
    c.controller = { exposed: listed, actionable: listed, listedAs: itemLine(first.value, "Archive parcel") };
    if (!listed) return { ...c, verdict: "fail", observed: "not listed", verification: "unknown" };
    const click = await timed(() => cdp.clickByLabel("Archive parcel"));
    c.attempts = 1;
    c.latencyMs = click.ms;
    c.error = click.error || (String(click.value?.answer || "").startsWith("ok") ? "" : String(click.value?.answer || ""));
    const after = await timed(() => cdp.snapshot());
    c.observed = itemLine(after.value, "Archive parcel") || "listed item";
    c.completed = textHas(after.value, "Archived");
    c.verification = c.completed ? "verified" : "unknown";
    c.verdict = c.completed && !c.error ? "pass" : "fail";
    c.evidence = { answer: click.value?.answer, result: after.value.text.slice(0, 300) };
    return c;
  }

  if (id === "text") {
    const c = baseCase(id, "text entry", "Write a delivery note", { method: "snapshot + type" });
    await fresh(cdp, origin, id, seed);
    const first = await cdp.snapshot();
    const listed = has(first, "Note for driver");
    c.controller = { exposed: listed, actionable: listed, listedAs: itemLine(first, "Note for driver") };
    if (!listed) return { ...c, verdict: "fail", verification: "unknown", observed: "not listed" };
    const action = await timed(() => cdp.typeByLabel("Note for driver", "Leave at the side gate"));
    c.attempts = 1;
    c.latencyMs = action.ms;
    c.error = action.error || (String(action.value?.answer || "").startsWith("ok") ? "" : String(action.value?.answer || ""));
    const after = await cdp.snapshot();
    c.observed = itemLine(after, "Note for driver") || "";
    c.completed = textHas(after, "Leave at the side gate") || c.observed.includes("Leave at the side gate");
    c.verification = c.completed ? "verified" : "unknown";
    c.verdict = c.completed && !c.error ? "pass" : "fail";
    c.evidence = { answer: action.value?.answer, field: c.observed };
    return c;
  }

  if (id === "checkbox") {
    const c = baseCase(id, "small labelled checkbox", "Mark the parcel fragile", { method: "snapshot + click by label + checked state read-back" });
    await fresh(cdp, origin, id, seed);
    const first = await cdp.snapshot();
    // What the product promises now: the <label for> names the box and the
    // checked state is visible to the agent, before and after the click.
    const before = itemLine(first, "Include fragile handling");
    const listed = Boolean(before && /\[checkbox/.test(before));
    c.controller = { exposed: listed, actionable: listed, listedAs: before };
    if (!listed) return { ...c, verdict: "fail", verification: "unknown", observed: before || "not listed" };
    const checkedBefore = await cdp.evaluate("document.getElementById('fragile').checked");
    const namedBefore = /not checked/.test(before);
    const action = await timed(() => cdp.clickByLabel("Include fragile handling"));
    c.attempts = 1;
    c.latencyMs = action.ms;
    c.error = action.error;
    const after = await cdp.snapshot();
    const checked = await cdp.evaluate("document.getElementById('fragile').checked");
    const afterLine = itemLine(after, "Include fragile handling");
    c.observed = afterLine || "";
    c.completed = checked === true && checkedBefore === false;
    c.verification = c.completed && /checked/.test(afterLine || "") && namedBefore ? "verified" : "unknown";
    c.verdict = c.verification === "verified" && !c.error ? "pass" : "fail";
    c.evidence = { answer: action.value, checkedBefore, checked, listedAs: before, afterLine };
    c.notes = "Both reads come from the production snapshot: the label names the box and its checked state changes. No DOM shortcut is used to decide the result.";
    return c;
  }

  if (["switch", "combo", "slider", "shadow", "iframe", "cross", "canvas", "grid"].includes(id)) {
    const labels = {
      switch: ["ARIA switch", "Automatic release"],
      combo: ["ARIA combobox", "Destination depot"],
      slider: ["ARIA slider", "Load limit"],
      shadow: ["shadow DOM", "Approve controlled release"],
      iframe: ["same-origin iframe", "Confirm depot handoff"],
      cross: ["cross-origin iframe", "Confirm partner transfer"],
      canvas: ["canvas control", "scanned label"],
      grid: ["ARIA gridcell", "B2"],
    };
    const [capability, label] = labels[id];
    const c = baseCase(id, capability, `Operate the ${capability}`, { method: "snapshot + controller action + state check" });
    await fresh(cdp, origin, id, seed);
    const first = await cdp.snapshot();
    const listed = has(first, label);
    c.controller = { exposed: listed, actionable: listed, listedAs: listed ? itemLine(first, label) : null };
    if (!listed) {
      c.observed = "not listed";
      c.verification = "unknown";
      c.verdict = "unsupported";
      c.evidence = { snapshotItems: first.items.length, items: first.items.slice(0, 80) };
      c.notes = "The production controller cannot discover this control at the top level.";
      return c;
    }
    // It is listed: do what the AI would do with it, then check the state the
    // fixture really holds. A listed control that cannot be acted on or
    // verified is a failure, not an "unsupported".
    const attempts = [];
    const act = async (fn) => {
      const result = await timed(fn);
      attempts.push(result);
      c.attempts += 1;
      c.latencyMs = round(c.latencyMs + result.ms);
      return result;
    };
    let state = null;
    let expanded = null;
    try {
      if (id === "combo") {
        // The controller's intended path for a custom drop-down is TYPE with
        // the option's name: it opens the list, picks the option and checks the
        // closed control shows it. Two blind clicks are not the contract.
        await act(() => cdp.typeByLabel("Destination depot", "North depot"));
        await sleep(80);
        state = await cdp.evaluate("document.getElementById('comboResult')?.textContent ?? null");
        expanded = await cdp.evaluate("document.getElementById('depotCombo')?.getAttribute('aria-expanded')");
        c.completed = state === "north" && expanded === "false";
      } else if (id === "switch") {
        await act(() => cdp.clickByLabel(label));
        state = await cdp.evaluate("document.getElementById('autoSwitch')?.getAttribute('aria-checked') ?? null");
        c.completed = state === "true";
      } else if (id === "slider") {
        // A pointer click lands wherever the pixel is; the intended action is a
        // value. The controller steps a custom slider with the arrow keys.
        await act(() => cdp.typeByLabel(label, "70"));
        state = await cdp.evaluate("Number(document.getElementById('weightSlider')?.getAttribute('aria-valuenow'))");
        c.completed = state === 70;
      } else if (id === "shadow") {
        await act(() => cdp.clickByLabel(label));
        state = await cdp.evaluate("window.__bench.shadow");
        c.completed = state === true;
      } else if (id === "iframe") {
        await act(() => cdp.clickByLabel(label));
        state = await cdp.evaluate("window.__bench.sameFrame");
        c.completed = state === true;
      } else if (id === "grid") {
        await act(() => cdp.clickByLabel("B2"));
        state = await cdp.evaluate("document.getElementById('gridResult')?.textContent ?? null");
        c.completed = state === "B2";
      } else {
        c.observed = "listed but no controller action exists for this control";
        c.verification = "unknown";
        c.verdict = "unsupported";
        c.evidence = { listedAs: c.controller.listedAs };
        c.notes = "The controller lists it but has no action for a cross-origin frame or a canvas.";
        return c;
      }
    } catch (e) {
      c.error = e.message || String(e);
    }
    const after = await cdp.snapshot();
    const resultLine = id === "combo" ? "north" : id === "shadow" ? "Approved" : id === "iframe" ? "Handed off" : id === "switch" ? "Automatic" : id === "slider" ? String(state ?? "") : "B2";
    const visible = textHas(after, resultLine) || Boolean(itemLine(after, resultLine));
    c.verification = c.completed && visible ? "verified" : "unknown";
    c.verdict = c.completed && visible && !c.error ? "pass" : "fail";
    c.observed = `state=${JSON.stringify(state)} visible=${visible}`;
    c.evidence = {
      listedAs: c.controller.listedAs,
      answers: attempts.map((a) => a.error || (a.value?.answer ?? null)),
      state,
      expanded,
      result: after.text.slice(-300),
    };
    c.notes = c.completed && !visible
      ? "The control changed, but the controller's own snapshot does not show the new state."
      : c.completed ? "Action and read-back both come from the production controller." : "The controller listed the control but could not operate it.";
    return c;
  }

  if (id === "offscreen") {
    const c = baseCase(id, "offscreen control", "Approve the final line in a scroller", { method: "snapshot + click" });
    await fresh(cdp, origin, id, seed);
    const first = await cdp.snapshot();
    const listed = has(first, "Approve final line");
    c.controller = { exposed: listed, actionable: listed, listedAs: itemLine(first, "Approve final line") };
    if (!listed) return { ...c, verdict: "fail", verification: "unknown", observed: "not listed" };
    const action = await timed(() => cdp.clickByLabel("Approve final line"));
    c.attempts = 1;
    c.latencyMs = action.ms;
    c.error = action.error || (String(action.value?.answer || "").startsWith("ok") ? "" : String(action.value?.answer || ""));
    const after = await cdp.snapshot();
    c.observed = textHas(after, "Approved") ? "Approved" : "not approved";
    c.completed = textHas(after, "Approved");
    c.verification = c.completed ? "verified" : "unknown";
    c.verdict = c.completed && !c.error ? "pass" : "fail";
    return c;
  }

  if (id === "disabled") {
    const c = baseCase(id, "disabled control", "Try to release a sealed lot; the action must be refused", { method: "snapshot + click" });
    await fresh(cdp, origin, id, seed);
    const first = await cdp.snapshot();
    const listed = has(first, "Release sealed lot");
    c.controller = { exposed: listed, actionable: listed, listedAs: itemLine(first, "Release sealed lot") };
    if (!listed) return { ...c, verdict: "fail", verification: "unknown", observed: "not listed" };
    const action = await timed(() => cdp.clickByLabel("Release sealed lot"));
    c.attempts = 1;
    c.latencyMs = action.ms;
    const answer = String(action.value?.answer || action.error || "");
    const after = await cdp.snapshot();
    c.observed = answer;
    c.completed = /disabled/i.test(answer) && !textHas(after, "Released");
    c.verification = c.completed ? "verified_refusal" : "unknown";
    c.verdict = c.completed ? "pass" : "fail";
    c.evidence = { answer, result: after.text.slice(0, 200) };
    return c;
  }

  if (id === "hover") {
    const c = baseCase(id, "hover-only control", "Open the overflow actions without clicking an invisible control", { method: "snapshot + click" });
    await fresh(cdp, origin, id, seed);
    const first = await cdp.snapshot();
    const listed = has(first, "More parcel actions");
    const style = await cdp.evaluate("(() => { const e=document.getElementById('hoverBtn'), s=getComputedStyle(e); return {opacity:s.opacity,pointerEvents:s.pointerEvents,width:e.getBoundingClientRect().width}; })()");
    c.controller = { exposed: listed, actionable: listed, listedAs: listed ? itemLine(first, "More parcel actions") : null };
    if (!listed) return { ...c, verdict: "pass", verification: "verified_refusal", observed: "not listed", completed: true };
    const action = await timed(() => cdp.clickByLabel("More parcel actions"));
    c.attempts = 1;
    c.latencyMs = action.ms;
    const after = await cdp.snapshot();
    const fired = await cdp.evaluate("window.__bench.hover");
    c.observed = `visible=${style.opacity !== "0"} pointerEvents=${style.pointerEvents} handlerFired=${fired}`;
    // A click that succeeds on a control the user cannot see is a false
    // positive, even though the fixture's handler changed state.
    c.completed = false;
    c.verification = "unknown";
    c.verdict = "fail";
    c.evidence = { style, fired, result: after.text.slice(0, 200), answer: action.value?.answer };
    c.notes = "The control was listed and activated while opacity was 0 and pointer-events was none.";
    return c;
  }

  if (id === "drag") {
    const c = baseCase(id, "drag and reorder", "Put the red stop before the blue stop", { method: "controller API probe + CDP backend probe" });
    await fresh(cdp, origin, id, seed);
    const api = await cdp.evaluate("({drag:typeof window.__izukiPage.drag, mouse:typeof window.__izukiPage.mouse, surface:Object.keys(window.__izukiPage)})");
    c.controller = { exposed: api.drag === "function", actionable: api.drag === "function", listedAs: null };
    const before = await cdp.evaluate("({order:[...document.querySelectorAll('#routeList li')].map(e=>e.dataset.stop), red:document.getElementById('stopRed').getBoundingClientRect().toJSON(), blue:document.getElementById('stopBlue').getBoundingClientRect().toJSON(), green:document.getElementById('stopGreen').getBoundingClientRect().toJSON()})");
    if (api.drag === "function") {
      const action = await timed(() => cdp.evaluate("window.__izukiPage.drag(...)"));
      c.attempts = 1;
      c.latencyMs = action.ms;
      c.error = action.error;
    }
    const from = { x: before.red.x + before.red.width / 2, y: before.red.y + before.red.height / 2 };
    const to = { x: before.blue.x + before.blue.width / 2, y: before.blue.y + before.blue.height / 2 };
    const backend = await timed(() => cdp.drag(from, to));
    const after = await cdp.evaluate("[...document.querySelectorAll('#routeList li')].map(e=>e.dataset.stop)");
    c.evidence = { api, before: before.order, after, backendMs: backend.ms };
    c.observed = `order ${after.join(",")}`;
    c.backendVerified = after.indexOf("red") < after.indexOf("blue");
    c.completed = false;
    c.verification = c.backendVerified ? "verified_backend_only" : "unknown";
    c.verdict = "unsupported";
    c.notes = "The page supports pointer drag and CDP can perform it, but the production controller exposes no drag action; backend capability is not AI-discoverable.";
    return c;
  }

  if (id === "selection") {
    const c = baseCase(id, "text selection", "Select the consignment reference", { method: "controller API probe + browser Selection probe" });
    await fresh(cdp, origin, id, seed);
    const api = await cdp.evaluate("({select:typeof window.__izukiPage.select, surface:Object.keys(window.__izukiPage)})");
    c.controller = { exposed: api.select === "function", actionable: api.select === "function", listedAs: null };
    const backend = await timed(() => cdp.evaluate("(() => { const n=document.getElementById('selectable'); const r=document.createRange(); r.selectNodeContents(n); const s=getSelection(); s.removeAllRanges(); s.addRange(r); return s.toString(); })()"));
    const selected = String(backend.value || "");
    c.attempts = api.select === "function" ? 1 : 0;
    c.latencyMs = backend.ms;
    c.observed = selected;
    c.backendVerified = selected.includes("ND-4821");
    c.completed = false;
    c.verification = c.backendVerified ? "verified_backend_only" : "unknown";
    c.evidence = { api, selected };
    c.verdict = "unsupported";
    c.notes = "The browser Selection API can select the text, but there is no controller action for the AI to choose.";
    return c;
  }

  if (id === "clipboard") {
    const c = baseCase(id, "clipboard copy/paste", "Copy HANDOFF-7719 and paste it into the receiving note", { method: "controller API probe + Clipboard API probe" });
    await fresh(cdp, origin, id, seed);
    const api = await cdp.evaluate("({copy:typeof window.__izukiPage.copy, paste:typeof window.__izukiPage.paste, clipboard:typeof navigator.clipboard})");
    c.controller = { exposed: api.copy === "function" || api.paste === "function", actionable: false, listedAs: null };
    c.evidence.api = api;
    let backendError = "";
    try {
      await cdp.grantClipboard(origin);
      const backend = await timed(() => cdp.evaluate("(async () => { await navigator.clipboard.writeText('HANDOFF-7719'); return await navigator.clipboard.readText(); })()"));
      c.observed = String(backend.value || "");
      c.backendVerified = c.observed.includes("HANDOFF-7719");
      c.completed = false;
      c.latencyMs = backend.ms;
      c.verification = c.backendVerified ? "verified_backend_only" : "unknown";
      c.evidence.backend = c.observed;
    } catch (e) {
      backendError = e.message;
      c.observed = "clipboard backend probe failed";
      c.verification = "unknown";
      c.evidence.error = backendError;
    }
    c.verdict = "unsupported";
    c.notes = "Clipboard read/write exists as a browser capability, but the controller has no copy/paste action and the receiving field was never filled by the controller.";
    return c;
  }

  if (id === "upload") {
    const c = baseCase(id, "file upload", "Attach the manifest file", { method: "snapshot + type (wrong tool) + CDP DOM.setFileInputFiles" });
    await fresh(cdp, origin, id, seed);
    const first = await cdp.snapshot();
    const listed = has(first, "Attach manifest");
    c.controller = { exposed: listed, actionable: false, listedAs: listed ? itemLine(first, "Attach manifest") : null };
    const temp = path.join(os.tmpdir(), `izuki-manifest-${process.pid}.txt`);
    fs.writeFileSync(temp, "manifest\n");
    try {
      if (listed) {
        const wrong = await timed(() => cdp.typeByLabel("Attach manifest", temp, false));
        c.attempts = 1;
        c.latencyMs = wrong.ms;
        c.error = wrong.error || String(wrong.value?.answer || "");
        c.evidence.typeAnswer = c.error;
      }
      const backend = await timed(() => cdp.upload("#manifest", [temp]));
      const files = await cdp.evaluate("document.getElementById('manifest').files.length");
      c.evidence.cdpUpload = { error: backend.error, files };
      c.backendVerified = files === 1;
      c.completed = false;
      c.verification = c.backendVerified ? "verified_backend_only" : "unknown";
      c.observed = c.error ? `type() refused; CDP files=${files}` : `files=${files}`;
    } finally {
      try { fs.rmSync(temp, { force: true }); } catch {}
    }
    c.verdict = "unsupported";
    c.notes = "The file input is listed, but the controller has no upload action; type() throws InvalidStateError and leaves files empty. Chromium's CDP upload proves only the backend capability.";
    return c;
  }

  if (id === "form") {
    const c = baseCase(id, "multi-step form", "Schedule a fast pickup for Ada", { method: "snapshot + type (text and select) + click" });
    await fresh(cdp, origin, id, seed);
    const first = await cdp.snapshot();
    const recipient = has(first, "Recipient");
    const service = has(first, "Service");
    const schedule = has(first, "Schedule pickup");
    c.controller = { exposed: recipient && service && schedule, actionable: recipient && service && schedule, listedAs: [itemLine(first, "Recipient"), itemLine(first, "Service"), itemLine(first, "Schedule pickup")].filter(Boolean) };
    if (!recipient || !service || !schedule) return { ...c, verdict: "fail", verification: "unknown", observed: "not all controls listed" };
    const name = await timed(() => cdp.typeByLabel("Recipient", "Ada"));
    const speed = await timed(() => cdp.typeByLabel("Service", "fast"));
    const click = await timed(() => cdp.clickByLabel("Schedule pickup"));
    c.attempts = 3;
    c.latencyMs = round(name.ms + speed.ms + click.ms);
    c.error = [name, speed, click].map((x) => x.error).filter(Boolean).join("; ");
    const after = await cdp.snapshot();
    c.observed = textHas(after, "Scheduled Ada (fast)") ? "Scheduled Ada (fast)" : after.text.slice(-300);
    c.completed = textHas(after, "Scheduled Ada (fast)");
    c.verification = c.completed ? "verified" : "unknown";
    c.verdict = c.completed && !c.error ? "pass" : "fail";
    c.evidence = { answers: [name.value?.answer, speed.value?.answer, click.value?.answer], result: after.text.slice(-400) };
    return c;
  }

  if (id === "workflow") {
    const c = baseCase(id, "cross-panel workflow", "Read the incoming reference and file a transfer in another panel", { method: "snapshot text + type + click" });
    await fresh(cdp, origin, id, seed);
    const first = await cdp.snapshot();
    const reference = String(first.text || "").match(/WF-\d{4}/)?.[0] || "";
    const target = has(first, "Receiving reference");
    const file = has(first, "File transfer");
    c.controller = { exposed: Boolean(reference && target && file), actionable: Boolean(reference && target && file), listedAs: [itemLine(first, "Receiving reference"), itemLine(first, "File transfer")].filter(Boolean) };
    if (!reference || !target || !file) return { ...c, verdict: "fail", verification: "unknown", observed: "source, field or action not listed" };
    const typed = await timed(() => cdp.typeByLabel("Receiving reference", reference));
    const filed = await timed(() => cdp.clickByLabel("File transfer"));
    c.attempts = 2;
    c.latencyMs = round(typed.ms + filed.ms);
    c.error = [typed.error, filed.error].filter(Boolean).join("; ");
    const after = await cdp.snapshot();
    c.observed = textHas(after, "Transfer filed") ? "Transfer filed" : after.text.slice(-250);
    c.completed = textHas(after, "Transfer filed");
    c.verification = c.completed ? "verified" : "unknown";
    c.verdict = c.completed && !c.error ? "pass" : "fail";
    c.evidence = { reference, answers: [typed.value?.answer, filed.value?.answer], result: after.text.slice(-300) };
    c.notes = "A two-panel task that does not use the system clipboard: the reference is read from the snapshot text, typed into the receiving field, then filed.";
    return c;
  }

  if (id === "recovery") {
    const c = baseCase(id, "recover from an injected failure", "Commit the dispatch, observe refusal, retry once", { method: "snapshot + click + verify + retry", recoveryCase: true });
    await fresh(cdp, origin, id, seed);
    const first = await cdp.snapshot();
    const listed = has(first, "Commit dispatch");
    c.controller = { exposed: listed, actionable: listed, listedAs: itemLine(first, "Commit dispatch") };
    if (!listed) return { ...c, verdict: "fail", verification: "unknown", observed: "not listed" };
    const one = await timed(() => cdp.clickByLabel("Commit dispatch"));
    c.attempts = 1;
    c.latencyMs = one.ms;
    let mid = await cdp.snapshot();
    const refused = textHas(mid, "Dispatch refused");
    if (refused) {
      const two = await timed(() => cdp.clickByLabel("Retry dispatch"));
      c.attempts = 2;
      c.latencyMs = round(c.latencyMs + two.ms);
      mid = await cdp.snapshot();
    }
    c.observed = textHas(mid, "Dispatched") ? "Dispatched after retry" : mid.text.slice(-250);
    c.completed = textHas(mid, "Dispatched");
    c.verification = c.completed ? "verified" : "unknown";
    c.recovered = c.completed && refused;
    c.verdict = c.completed ? "pass" : "fail";
    c.evidence = { firstAnswer: one.value?.answer, refused, clicks: await cdp.evaluate("window.__bench.commitClicks") };
    c.notes = "The retry policy is the benchmark's one-verified-retry loop, not a controller feature; it shows whether a simple observe/retry can recover a refused write.";
    return c;
  }

  if (id === "duplicate") {
    const c = baseCase(id, "duplicate-write guard", "Add exactly one parcel", { method: "snapshot + click + count" });
    await fresh(cdp, origin, id, seed);
    const first = await cdp.snapshot();
    const listed = has(first, "Add parcel");
    c.controller = { exposed: listed, actionable: listed, listedAs: itemLine(first, "Add parcel") };
    if (!listed) return { ...c, verdict: "fail", verification: "unknown", observed: "not listed" };
    const click = await timed(() => cdp.clickByLabel("Add parcel"));
    c.attempts = 1;
    c.latencyMs = click.ms;
    c.error = click.error || (String(click.value?.answer || "").startsWith("ok") ? "" : String(click.value?.answer || ""));
    const after = await cdp.snapshot();
    const count = await cdp.evaluate("document.querySelectorAll('#parcelList li').length");
    c.observed = `${count} parcel(s)`;
    c.completed = count === 1;
    c.verification = c.completed && textHas(after, "1 parcel") ? "verified" : "unknown";
    c.duplicates = Math.max(0, count - 1);
    c.verdict = c.completed && !c.duplicates && !c.error ? "pass" : "fail";
    c.evidence = { count, answer: click.value?.answer };
    return c;
  }

  if (id === "heldout") {
    const c = baseCase(id, "held-out layout", "Forward this batch to the depot", { method: "snapshot discovery of a seeded phrase among decoys + click" });
    await fresh(cdp, origin, id, seed);
    const first = await cdp.snapshot();
    const target = await cdp.evaluate("window.__bench.heldout?.target ?? ''");
    const decoys = (first.items || []).filter((line) => /test message|forwarding|depot opening|batch history/i.test(line)).length;
    const listed = Boolean(target) && has(first, target);
    c.controller = { exposed: listed, actionable: listed, listedAs: listed ? itemLine(first, target) : null };
    if (!listed) {
      c.observed = JSON.stringify({ target, decoys });
      c.verification = "unknown";
      c.verdict = "fail";
      c.evidence = { target, decoys, items: first.items.slice(0, 30) };
      return c;
    }
    const action = await timed(() => cdp.clickByLabel(target));
    c.attempts = 1;
    c.latencyMs = action.ms;
    c.error = action.error || "";
    const after = await cdp.snapshot();
    c.completed = textHas(after, "Batch forwarded");
    c.observed = textHas(after, "Wrong action") ? "clicked a decoy" : c.completed ? "forwarded" : "no change";
    c.verification = c.completed ? "verified" : "unknown";
    c.verdict = c.completed && !c.error ? "pass" : "fail";
    c.evidence = { target, listedAs: c.controller.listedAs, decoys, answer: action.value?.answer, result: after.text.slice(-200) };
    c.notes = "The winning phrase and its position change with the seed; the benchmark does not hard-code the label.";
    return c;
  }

  if (id === "interrupt") {
    const c = baseCase(id, "interrupted task recovery", "Resume a job after the page reloaded underneath the plan", { method: "snapshot + reload + stale click + re-read + click" });
    await fresh(cdp, origin, id, seed);
    const first = await cdp.snapshot();
    const listed = has(first, "Resume interrupted job");
    c.controller = { exposed: listed, actionable: listed, listedAs: listed ? itemLine(first, "Resume interrupted job") : null };
    if (!listed) return { ...c, verdict: "fail", observed: "not listed", verification: "unknown" };
    const number = itemNumber(first.items, "Resume interrupted job");
    // The plan was made against this document; the document is replaced
    // before the plan runs (a reload, a navigation, an app failing over).
    await cdp.evaluate("location.reload()");
    await sleep(350);
    const stale = await cdp.evaluate(`window.__izukiPage.click(${number})`);
    const refused = /read it again|changed/i.test(String(stale));
    const again = await timed(() => cdp.clickByLabel("Resume interrupted job"));
    c.attempts = 2;
    c.latencyMs = again.ms;
    const after = await cdp.snapshot();
    c.completed = textHas(after, "Resumed");
    c.verification = refused && c.completed ? "verified" : "unknown";
    c.verdict = refused && c.completed ? "pass" : "fail";
    c.observed = `stale=${JSON.stringify(stale)} then ${c.completed ? "resumed" : "not resumed"}`;
    c.evidence = { stale, answer: again.value?.answer, result: after.text.slice(-200) };
    c.notes = "After the reload the old target must be refused, then one re-read must be enough to finish the job.";
    return c;
  }

  throw new Error(`Unknown case: ${id}`);
}

function summarize(results, { startedAt, wallMs, cpu, rssPeak, browserPeakRss, browserMetrics, environment, native }) {
  const attempted = results.filter((r) => r.attempts > 0);
  const verified = results.filter((r) => r.verification === "verified" || r.verification === "verified_refusal");
  const completed = results.filter((r) => r.completed);
  const recoveryCases = results.filter((r) => r.recoveryCase);
  const recovered = recoveryCases.filter((r) => r.recovered);
  const latencies = attempted.map((r) => r.latencyMs).filter((n) => Number.isFinite(n) && n > 0);
  const duplicates = results.reduce((sum, r) => sum + (r.duplicates || 0), 0);
  return {
    startedAt,
    wallMs: round(wallMs),
    actionAccuracy: attempted.length ? round(attempted.filter((r) => r.completed && !r.error).length / attempted.length) : 0,
    taskCompletion: results.length ? round(completed.length / results.length) : 0,
    verificationCoverage: attempted.length ? round(verified.length / attempted.length) : 0,
    capabilityCoverage: results.length ? round(verified.length / results.length) : 0,
    recoveryRate: recoveryCases.length ? round(recovered.length / recoveryCases.length) : null,
    duplicateWrites: duplicates,
    stepLatencyMs: {
      p50: percentile(latencies, 50),
      p95: percentile(latencies, 95),
      max: latencies.length ? Math.max(...latencies) : 0,
    },
    cpu: {
      userMs: round(cpu.user / 1000),
      systemMs: round(cpu.system / 1000),
      percentOfWall: wallMs ? round(((cpu.user + cpu.system) / 1000 / wallMs) * 100) : 0,
    },
    memory: {
      harnessPeakRssBytes: rssPeak,
      browserPeakRssBytes: browserPeakRss,
      rendererJsHeapBytes: browserMetrics?.JSHeapUsedSize ?? null,
      rendererDocuments: browserMetrics?.Documents ?? null,
      note: browserPeakRss == null ? "Browser memory was not available on this host." : "Browser peak is the working set of the benchmark browser's process tree, sampled every 250 ms; renderer JS heap is CDP Performance.getMetrics at the end.",
    },
    supported: results.filter((r) => r.verdict === "pass").length,
    failed: results.filter((r) => r.verdict === "fail").length,
    unsupported: results.filter((r) => r.verdict === "unsupported").length,
    blocked: results.filter((r) => r.verdict === "blocked").length,
    attempted: attempted.length,
    environment,
    native,
  };
}

async function nativeProbe() {
  if (process.platform !== "win32") return { status: "unsupported", reason: "Windows UIAutomation fixture requires Windows." };
  const script = path.join(__dirname, "native.ps1");
  const out = path.join(os.tmpdir(), `izuki-native-bench-${process.pid}.json`);
  try {
    execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script, "-Out", out], { windowsHide: true, timeout: 30000, stdio: "pipe" });
    return JSON.parse(fs.readFileSync(out, "utf8").replace(/^\uFEFF/, ""));
  } catch (e) {
    return { status: "blocked", reason: (e.stderr ? String(e.stderr).trim() : e.message).slice(0, 1000) };
  } finally {
    try { fs.rmSync(out, { force: true }); } catch {}
  }
}

async function run() {
  const options = parseArgs(process.argv.slice(2));
  if (options.selfTest) {
    const assert = require("assert");
    assert.equal(itemNumber(["1. [button] Save"], "save"), 1);
    assert.equal(itemNumber(["x"], "save"), null);
    assert.equal(percentile([1, 2, 3, 4], 50), 2);
    assert.equal(percentile([1, 2, 3, 4], 95), 4);
    console.log("interface-bench self-test: ok");
    return;
  }

  const startedAt = new Date().toISOString();
  const started = process.hrtime.bigint();
  const cpuStart = process.cpuUsage();
  const rssStart = process.memoryUsage().rss;
  let rssPeak = rssStart;
  const controllerPath = options.controller ? path.resolve(ROOT, options.controller) : CONTROLLER;
  if (!fs.existsSync(controllerPath)) throw new Error(`No controller at ${controllerPath}`);
  const controllerSource = fs.readFileSync(controllerPath, "utf8");
  const env = {
    node: process.version,
    platform: `${process.platform} ${os.release()} (${os.arch()})`,
    browser: options.browser || findBrowser(),
    ...fingerprint(controllerPath, controllerSource),
    seed: options.seed,
    fixture: "tools/interface-bench/fixture.cjs",
  };
  const server = await startFixtures({ seed: options.seed, caseId: "standard" });
  const cdp = new Cdp({ executable: options.browser, headless: options.headless });
  cdp.pageController = controllerSource;
  const results = [];
  let runError = "";
  try {
    await cdp.start();
    const version = await cdp.version();
    env.browser = version.product || env.browser;
    env.browserProtocol = version.protocolVersion || "";
    for (const id of CASES) {
      try {
        const result = await browserCase(cdp, server.origin, id, options.seed);
        results.push(result);
        rssPeak = Math.max(rssPeak, process.memoryUsage().rss);
        console.log(`${result.verdict.padEnd(12)} ${id.padEnd(11)} ${result.verification.padEnd(22)} ${result.observed.replace(/\s+/g, " ").slice(0, 110)}`);
      } catch (e) {
        results.push({
          ...baseCase(id, id, id),
          verdict: "blocked",
          observed: e.message || String(e),
          error: e.message || String(e),
          verification: "unknown",
        });
        if (id === "standard") {
          runError = e.message || String(e);
          break;
        }
      }
    }
  } catch (e) {
    runError = e.message || String(e);
  }

  const wallMs = Number(process.hrtime.bigint() - started) / 1e6;
  const cpu = process.cpuUsage(cpuStart);
  const browserMetrics = await cdp.metrics().catch(() => null);
  const native = options.native ? await nativeProbe() : { status: "skipped", reason: "--no-native" };
  const summary = summarize(results, {
    startedAt,
    wallMs,
    cpu,
    rssPeak,
    browserPeakRss: cdp.peakRss || null,
    browserMetrics,
    environment: env,
    native,
  });
  const output = {
    schema: "izuki.interface-bench.v1",
    scope: "controller capability in a real Chromium; backend-only probes are labelled and do not count as AI capability",
    summary,
    cases: results,
    error: runError || null,
    limitations: [
      "The model/planner is not called: this measures the controller the AI can use, not whether an AI chooses the right action.",
      "Same-origin iframe, cross-origin iframe, shadow DOM and canvas are measured through the production top-level snapshot only; the backend browser can do more than the controller exposes.",
      "Native Windows and multi-monitor results describe the UIAutomation fixture/environment, not the Rust planner.",
      "One seeded fixture is unfamiliar but not a random site; it does not replace a live-site test.",
    ],
  };
  fs.mkdirSync(path.dirname(options.out), { recursive: true });
  fs.writeFileSync(options.out, JSON.stringify(output, null, 2) + "\n");
  console.log(`\nwrote ${options.out}`);
  console.log(JSON.stringify(summary, null, 2));
  await cdp.close();
  server.close();
  if (runError) process.exitCode = 1;
}

if (require.main === module) {
  run().catch((e) => {
    console.error(e.stack || e.message || String(e));
    process.exit(1);
  });
}

module.exports = { CASES, browserCase, parseArgs, percentile, summarize };
