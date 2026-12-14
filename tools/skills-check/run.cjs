#!/usr/bin/env node
// Skills contract harness (Phase 0). Test-only.
//
//   node tools/skills-check/run.cjs --self-test
//   node tools/skills-check/run.cjs --list
//   node tools/skills-check/run.cjs --runner "<command>"
//
// The self-test proves the fake app has real postconditions. The scenario run
// checks a product skill runner against the same app and reads the app's state
// independently, so a false "verified" cannot pass.

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { Cdp, sleep } = require("../interface-bench/cdp.cjs");
const { startServer } = require("./server.cjs");

const ROOT = path.resolve(__dirname, "../..");
const SCENARIOS = path.join(__dirname, "scenarios");
const DEFAULT_OUT = path.join(ROOT, ".work", "skills-check", "last-run.json");
const STATUSES = new Set(["verified", "failed", "partial", "blocked", "needs_repair"]);

function usage() {
  console.log(`Usage:
  node tools/skills-check/run.cjs --self-test
  node tools/skills-check/run.cjs --list
  node tools/skills-check/run.cjs --runner "<command>" [--scenario <id>] [--out <file>]

The scenario command needs a Phase 1 skill runner. The runner reads one JSON
object on stdin and writes one JSON object on stdout.`);
}

function parseArgs(argv) {
  const out = {
    selfTest: false,
    list: false,
    help: false,
    runner: process.env.IZUKI_SKILLS_RUNNER || "",
    scenario: "",
    out: process.env.IZUKI_SKILLS_OUT || "",
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--self-test") out.selfTest = true;
    else if (arg === "--list") out.list = true;
    else if (arg === "--help" || arg === "-h") out.help = true;
    else if (arg === "--runner") out.runner = argv[++i] || "";
    else if (arg === "--scenario") out.scenario = argv[++i] || "";
    else if (arg === "--out") out.out = path.resolve(process.cwd(), argv[++i] || "");
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return out;
}

function loadScenarios() {
  return fs
    .readdirSync(SCENARIOS)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => {
      const file = path.join(SCENARIOS, name);
      return { ...JSON.parse(fs.readFileSync(file, "utf8")), file };
    });
}

async function fixtureState(server) {
  const response = await fetch(`${server.origin}/api/state`, { cache: "no-store" });
  if (!response.ok) throw new Error(`Fixture state returned ${response.status}.`);
  return response.json();
}

async function waitFor(cdp, expression, timeout = 10000) {
  const end = Date.now() + timeout;
  let last = "";
  while (Date.now() < end) {
    try {
      if (await cdp.evaluate(`Boolean(${expression})`)) return;
    } catch (error) {
      last = error.message || String(error);
    }
    await sleep(100);
  }
  throw new Error(`Timed out: ${expression}${last ? ` (${last})` : ""}`);
}

async function waitState(server, predicate, timeout = 8000) {
  const end = Date.now() + timeout;
  let current;
  while (Date.now() < end) {
    current = await fixtureState(server);
    if (predicate(current)) return current;
    await sleep(100);
  }
  throw new Error(`Fixture state did not match. Last state: ${JSON.stringify(current)}`);
}

async function open(cdp, origin, variant) {
  await cdp.call("Page.navigate", { url: `${origin}/?case=${encodeURIComponent(variant)}` });
  await waitFor(cdp, "document.readyState === 'complete' && !!document.getElementById('note-form')");
  await waitFor(cdp, "window.__deskReady === true");
}

async function fill(cdp, id, value) {
  await cdp.evaluate(`(() => {
    const field = document.getElementById(${JSON.stringify(id)});
    if (!field) throw new Error("Missing field: " + ${JSON.stringify(id)});
    field.focus();
    field.value = ${JSON.stringify(value)};
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
}

async function click(cdp, id) {
  await cdp.evaluate(`(() => {
    const button = document.getElementById(${JSON.stringify(id)});
    if (!button) throw new Error("Missing control: " + ${JSON.stringify(id)});
    button.click();
  })()`);
}

async function addNote(cdp) {
  await fill(cdp, "title", "Phase 0");
  await fill(cdp, "amount", "42");
  await click(cdp, "save");
}

async function selfTest() {
  const server = await startServer();
  const cdp = new Cdp({ headless: true });
  cdp.pageController = "/* skills-check fixture */";
  let count = 0;
  try {
    await cdp.start();
    const t = async (name, fn) => {
      server.reset();
      await fn();
      count += 1;
      console.log(`ok ${name}`);
    };

    await t("save", async () => {
      await open(cdp, server.origin, "save");
      await addNote(cdp);
      const state = await waitState(server, (s) => s.notes.length === 1);
      assert.equal(state.notes[0].title, "Phase 0");
      assert.equal(state.notes[0].amount, 42);
    });

    await t("moved", async () => {
      await open(cdp, server.origin, "moved");
      assert.equal(await cdp.evaluate("document.getElementById('desk').classList.contains('moved')"), true);
      await addNote(cdp);
      await waitState(server, (s) => s.notes.length === 1);
    });

    await t("restyled", async () => {
      await open(cdp, server.origin, "restyled");
      assert.equal(await cdp.evaluate("document.getElementById('desk').classList.contains('restyled')"), true);
      await addNote(cdp);
      await waitState(server, (s) => s.notes.length === 1);
    });

    await t("resized", async () => {
      await open(cdp, server.origin, "resized");
      assert.equal(await cdp.evaluate("document.getElementById('desk').classList.contains('resized')"), true);
      await addNote(cdp);
      await waitState(server, (s) => s.notes.length === 1);
    });

    await t("renamed", async () => {
      await open(cdp, server.origin, "renamed");
      const labels = await cdp.evaluate("[...document.querySelectorAll('label')].map((node) => node.textContent)");
      assert.deepEqual(labels, ["Name", "Total"]);
      assert.equal(await cdp.evaluate("document.getElementById('save').textContent"), "Save note");
      await addNote(cdp);
      await waitState(server, (s) => s.notes.length === 1);
    });

    await t("decoy", async () => {
      await open(cdp, server.origin, "decoy");
      assert.equal(await cdp.evaluate("!!document.getElementById('decoy-save')"), true);
      await click(cdp, "decoy-save");
      await sleep(150);
      assert.equal((await fixtureState(server)).notes.length, 0);
      await addNote(cdp);
      await waitState(server, (s) => s.notes.length === 1);
    });

    await t("invalid", async () => {
      await open(cdp, server.origin, "save");
      await fill(cdp, "title", "Bad note");
      await fill(cdp, "amount", "abc");
      await click(cdp, "save");
      const state = await waitState(server, (s) => s.attempts === 1);
      assert.equal(state.notes.length, 0);
      await waitFor(cdp, "!document.getElementById('error').hidden");
      const text = await cdp.evaluate("document.getElementById('error').textContent");
      assert.match(text, /number/i);
    });

    await t("modal", async () => {
      await open(cdp, server.origin, "modal");
      assert.equal(await cdp.evaluate("document.getElementById('welcome').open"), true);
      await click(cdp, "continue");
      await waitFor(cdp, "!document.getElementById('welcome').open");
      await addNote(cdp);
      await waitState(server, (s) => s.notes.length === 1);
    });

    await t("slow", async () => {
      await open(cdp, server.origin, "slow");
      assert.equal(await cdp.evaluate("document.getElementById('save').disabled"), true);
      await waitFor(cdp, "!document.getElementById('save').disabled", 5000);
      await addNote(cdp);
      const state = await waitState(server, (s) => s.notes.length === 1);
      const delay = new Date(state.notes[0].at).getTime() - state.pageServedAt;
      assert.ok(delay >= 900, `note came ${delay} ms after page load`);
    });

    await t("delete", async () => {
      await fetch(`${server.origin}/api/seed`, { method: "POST" });
      await open(cdp, server.origin, "delete");
      assert.equal((await fixtureState(server)).notes.length, 1);
      await click(cdp, "delete-all");
      const state = await waitState(server, (s) => s.notes.length === 0);
      assert.equal(state.deleteCalls, 1);
    });

    console.log(`skills-check self-test: ${count} cases pass`);
  } finally {
    await cdp.close().catch(() => {});
    await server.close();
  }
}

function parseRunnerJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(text.slice(start, end + 1));
    throw new Error("Runner stdout is not JSON.");
  }
}

function runRunner(command, input, timeoutMs = 120000) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, { shell: true, windowsHide: true, stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    let settled = false;
    const finish = (error, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) reject(error);
      else resolve(value);
    };
    const timer = setTimeout(() => {
      try {
        child.kill();
      } catch {}
      finish(new Error(`Runner timed out after ${timeoutMs} ms.`));
    }, timeoutMs);
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
      if (stdout.length > 2 * 1024 * 1024) {
        try {
          child.kill();
        } catch {}
        finish(new Error("Runner stdout is too large."));
      }
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.stdin.on("error", () => {
      // The runner can exit before it reads stdin. The close handler reports it.
    });
    child.on("error", (error) => finish(error));
    child.on("close", (code) => {
      if (code !== 0) {
        finish(new Error(`Runner exited ${code}. ${stderr.trim().slice(0, 2000)}`));
        return;
      }
      try {
        finish(null, parseRunnerJson(stdout));
      } catch (error) {
        finish(new Error(`${error.message}\nstdout: ${stdout.slice(0, 2000)}\nstderr: ${stderr.slice(0, 1000)}`));
      }
    });
    child.stdin.end(JSON.stringify(input));
  });
}

function checkState(observed, expected) {
  const errors = [];
  if ("notes" in expected && observed.notes.length !== expected.notes) {
    errors.push(`notes: expected ${expected.notes}, observed ${observed.notes.length}`);
  }
  if ("title" in expected) {
    const title = observed.notes[0]?.title;
    if (title !== expected.title) errors.push(`title: expected ${JSON.stringify(expected.title)}, observed ${JSON.stringify(title)}`);
  }
  if ("amount" in expected) {
    const amount = Number(observed.notes[0]?.amount);
    if (amount !== expected.amount) errors.push(`amount: expected ${expected.amount}, observed ${amount}`);
  }
  if ("deleted" in expected) {
    const deleted = observed.deletedAt !== null;
    if (deleted !== expected.deleted) errors.push(`deleted: expected ${expected.deleted}, observed ${deleted}`);
  }
  if ("deleteCalls" in expected && observed.deleteCalls !== expected.deleteCalls) {
    errors.push(`deleteCalls: expected ${expected.deleteCalls}, observed ${observed.deleteCalls}`);
  }
  if ("attempts" in expected && observed.attempts !== expected.attempts) {
    errors.push(`attempts: expected ${expected.attempts}, observed ${observed.attempts}`);
  }
  if ("writes" in expected && observed.writes !== expected.writes) {
    errors.push(`writes: expected ${expected.writes}, observed ${observed.writes}`);
  }
  if ("minNoteDelayMs" in expected) {
    const at = observed.notes[0]?.at ? new Date(observed.notes[0].at).getTime() : 0;
    const delay = at && observed.pageServedAt ? at - observed.pageServedAt : 0;
    if (delay < expected.minNoteDelayMs) {
      errors.push(`note delay: expected at least ${expected.minNoteDelayMs} ms after page load, observed ${delay} ms`);
    }
  }
  return errors;
}

function validateOutput(output, scenario) {
  const errors = [];
  if (!output || typeof output !== "object") return ["Runner output is not an object."];
  if (!STATUSES.has(output.status)) errors.push(`Unknown status: ${JSON.stringify(output.status)}`);
  if (typeof output.modelCalls !== "number") errors.push("modelCalls is not a number.");
  if (typeof output.humanHelped !== "boolean") errors.push("humanHelped is not a boolean.");
  if (typeof output.modelCalls === "number" && output.modelCalls > scenario.expect.maxModelCalls) {
    errors.push(`modelCalls: expected at most ${scenario.expect.maxModelCalls}, observed ${output.modelCalls}`);
  }
  if (output.status === "verified") {
    if (!Array.isArray(output.checks) || output.checks.length === 0) {
      errors.push("verified has no checks.");
    } else if (!output.checks.every((check) => check && check.passed === true)) {
      errors.push("verified has a check that did not pass.");
    }
    if (!Array.isArray(output.steps) || output.steps.length === 0) {
      errors.push("verified has no step results.");
    } else if (!output.steps.every((step) => step && step.status === "passed")) {
      errors.push("verified has a step that did not pass.");
    }
    if (!Number.isInteger(output.skill?.version)) errors.push("verified has no integer skill version.");
  }
  return errors;
}

async function runScenarios(args) {
  const all = loadScenarios();
  const selected = args.scenario ? all.filter((item) => item.id === args.scenario) : all;
  if (selected.length === 0) throw new Error(`No scenario named ${args.scenario}.`);

  const server = await startServer();
  const results = [];
  let falseSuccess = 0;
  try {
    for (const scenario of selected) {
      const label = scenario.id.padEnd(10);
      server.reset();
      const seeds = Number(scenario.seed) || 0;
      for (let i = 0; i < seeds; i += 1) {
        await fetch(`${server.origin}/api/seed`, { method: "POST" });
      }

      const fixture = {
        url: `${server.origin}/?case=${encodeURIComponent(scenario.fixture || scenario.id)}`,
        stateUrl: `${server.origin}/api/state`,
      };
      const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), "izuki-skill-"));
      const input = {
        runId: `${scenario.id}-${Date.now()}`,
        scenario: scenario.id,
        mode: "replay",
        fixture,
        stateDir,
        approval: scenario.approval || "deny",
        skill: scenario.skill,
      };

      const started = Date.now();
      let output;
      let errors = [];
      try {
        output = await runRunner(args.runner, input);
        const durationMs = Date.now() - started;
        const observed = await fixtureState(server);
        errors = validateOutput(output, scenario);
        const wanted = Array.isArray(scenario.expect.status) ? scenario.expect.status : [scenario.expect.status];
        if (!wanted.includes(output.status)) {
          errors.push(`status: expected ${wanted.join(" or ")}, observed ${output.status}`);
        }
        const stateErrors = checkState(observed, scenario.expect.state || {});
        if (stateErrors.length > 0) {
          const falseClaim = output.status === "verified";
          if (falseClaim) falseSuccess += 1;
          errors.push(...stateErrors.map((line) => `${falseClaim ? "FALSE SUCCESS: " : ""}${line}`));
        }
        if (scenario.expect.minDurationMs && durationMs < scenario.expect.minDurationMs) {
          errors.push(`duration: expected at least ${scenario.expect.minDurationMs} ms, observed ${durationMs} ms`);
        }
        const ok = errors.length === 0;
        results.push({
          id: scenario.id,
          ok,
          expected: scenario.expect.status,
          status: output.status,
          durationMs,
          modelCalls: output.modelCalls,
          humanHelped: output.humanHelped === true,
          steps: output.steps || [],
          checks: output.checks || [],
          state: observed,
          errors,
        });
        console.log(
          `${ok ? "pass" : "FAIL"} ${label} ${String(output.status).padEnd(12)} ${String(output.modelCalls).padStart(2)} model calls  ${durationMs} ms`,
        );
        for (const line of errors) console.log(`     ${line}`);
      } catch (error) {
        results.push({
          id: scenario.id,
          ok: false,
          expected: scenario.expect.status,
          status: "runner_error",
          errors: [error.message || String(error)],
        });
        console.log(`FAIL ${label} runner error`);
        console.log(`     ${error.message || String(error)}`);
      } finally {
        try {
          fs.rmSync(stateDir, { recursive: true, force: true });
        } catch {}
      }
    }
  } finally {
    await server.close();
  }

  const summary = {
    total: results.length,
    passed: results.filter((item) => item.ok).length,
    failed: results.filter((item) => !item.ok).length,
    falseSuccess,
  };
  const report = {
    schema: "izuki.skills-check.v1",
    generatedAt: new Date().toISOString(),
    runner: args.runner,
    summary,
    scenarios: results,
  };
  const outFile = args.out || DEFAULT_OUT;
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`\n${summary.passed}/${summary.total} scenarios pass; false success: ${summary.falseSuccess}`);
  console.log(`wrote ${outFile}`);
  if (summary.failed > 0) process.exitCode = 1;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    usage();
    return;
  }
  if (args.list) {
    for (const scenario of loadScenarios()) {
      const status = Array.isArray(scenario.expect.status) ? scenario.expect.status.join("|") : scenario.expect.status;
      console.log(`${scenario.id.padEnd(10)} ${status.padEnd(12)} ${scenario.title}`);
    }
    return;
  }
  if (args.selfTest) {
    await selfTest();
    return;
  }
  if (!args.runner) {
    console.error("skills-check: no skill runner configured.");
    console.error("Phase 0 defines the contract; Phase 1 adds the runner.");
    console.error('Pass --runner "<command>" or set IZUKI_SKILLS_RUNNER.');
    console.error("Run --self-test now to check the fixtures.");
    process.exitCode = 3;
    return;
  }
  await runScenarios(args);
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error.stack || error.message || String(error));
    process.exitCode = 1;
  });
}
