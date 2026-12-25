#!/usr/bin/env node
// Replay a plan a real model produced (tools/interface-bench/plans/*.json)
// through the production controller in a real browser.
//
// This is the AI-driven companion to run.cjs: run.cjs measures what the
// controller can do, this measures whether a model's chosen steps reach the
// fixture's postcondition. No model is called here, so a run is deterministic
// and free; the plan file records which model and prompt made it.
//
//   node tools/interface-bench/plan-run.cjs --plan tools/interface-bench/plans/archive.json
const fs = require("fs");
const path = require("path");
const { Cdp, sleep } = require("./cdp.cjs");
const { startFixtures } = require("./server.cjs");

const ROOT = path.resolve(__dirname, "../..");
const CONTROLLER = path.join(ROOT, "src-tauri/src/browser-page.js");

function args(argv) {
  const out = { plan: "", controller: CONTROLLER, seed: null, headed: false, out: "" };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--plan") out.plan = path.resolve(process.cwd(), argv[++i]);
    else if (argv[i] === "--controller") out.controller = path.resolve(ROOT, argv[++i]);
    else if (argv[i] === "--seed") out.seed = Number(argv[++i]) || 228;
    else if (argv[i] === "--headed") out.headed = true;
    else if (argv[i] === "--out") out.out = path.resolve(process.cwd(), argv[++i]);
    else throw new Error(`Unknown argument: ${argv[i]}`);
  }
  if (!out.plan) throw new Error("Usage: plan-run.cjs --plan <file.json> [--controller file] [--seed n]");
  return out;
}

async function findItem(snap, target) {
  const wanted = String(target).toLowerCase();
  const line = (snap.items || []).find((item) => String(item).toLowerCase().includes(wanted));
  return line ? Number(String(line).match(/^(\d+)\./)?.[1]) : null;
}

// A plan is done only when the fixture's own control says so. Page text is
// not enough: clicking a custom combobox opens a list whose options already
// contain the target word, which once made an unselected dropdown look done.
const POSTCONDITIONS = {
  standard: "document.getElementById('standardResult')?.textContent === 'Archived'",
  checkbox: "document.getElementById('fragile')?.checked === true",
  switch: "document.getElementById('autoSwitch')?.getAttribute('aria-checked') === 'true'",
  combo: "document.getElementById('comboResult')?.textContent === 'north' && document.getElementById('depotCombo')?.getAttribute('aria-expanded') === 'false'",
  slider: "document.getElementById('weightSlider')?.getAttribute('aria-valuenow') === '70'",
  heldout: "document.getElementById('heldoutResult')?.textContent === 'Batch forwarded'",
  interrupt: "document.getElementById('interruptResult')?.textContent === 'Resumed'",
  duplicate: "document.querySelectorAll('#parcelList li').length === 1",
};

async function main() {
  const options = args(process.argv.slice(2));
  const plan = JSON.parse(fs.readFileSync(options.plan, "utf8"));
  // A plan carries the seed it was made from; a CLI --seed may override it.
  const seed = options.seed ?? plan.seed ?? 228;
  const source = fs.readFileSync(options.controller, "utf8");
  const server = await startFixtures({ seed, caseId: plan.case || "standard" });
  const cdp = new Cdp({ headless: !options.headed });
  cdp.pageController = source;
  const results = [];
  let completed = false;
  try {
    await cdp.start();
    await cdp.navigate(`${server.origin}/?case=${encodeURIComponent(plan.case || "standard")}&seed=${seed}`);
    for (const step of plan.steps || []) {
      const started = process.hrtime.bigint();
      const snap = await cdp.snapshot();
      const target = await findItem(snap, step.target || "");
      let answer = "not listed";
      if (target) {
        const expression = step.action === "type"
          ? `window.__izukiPage.type(${target}, ${JSON.stringify(step.value || "")}, ${step.submit ? "true" : "false"})`
          : `window.__izukiPage.click(${target})`;
        answer = await cdp.evaluate(expression);
      }
      const ms = Number(process.hrtime.bigint() - started) / 1e6;
      results.push({ action: step.action, target: step.target, listedAs: target, answer, ms: Math.round(ms * 10) / 10 });
      await sleep(60);
    }
    const after = await cdp.snapshot();
    const caseId = plan.case || "standard";
    const check = POSTCONDITIONS[caseId];
    let state = null;
    if (check) {
      try { state = await cdp.evaluate(`Boolean(${check})`); } catch (e) { state = { error: String(e) }; }
      completed = state === true;
    } else {
      completed = Boolean(plan.expect) && (String(after.text || "").includes(plan.expect) || (after.items || []).some((line) => String(line).includes(plan.expect)));
    }
    const report = {
      schema: "izuki.interface-bench.plan.v1",
      plan: path.relative(ROOT, options.plan).replace(/\\/g, "/"),
      requested: plan.requested,
      seed,
      model: plan.model || null,
      madeBy: plan.madeBy || null,
      steps: results,
      completed,
      expect: plan.expect,
      postcondition: check || "page text/items",
      state,
      text: String(after.text || "").slice(-400),
    };
    if (options.out) fs.writeFileSync(options.out, JSON.stringify(report, null, 2) + "\n");
    console.log(JSON.stringify(report, null, 2));
    if (!completed) process.exitCode = 1;
  } finally {
    await cdp.close().catch(() => {});
    server.close();
  }
}

main().catch((error) => {
  console.error(error.stack || error.message || String(error));
  process.exit(1);
});
