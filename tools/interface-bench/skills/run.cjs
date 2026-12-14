#!/usr/bin/env node
// Skill lab (skills engine S3, docs/SKILLS-ENGINE.md): replay a saved skill
// on changed interfaces and score what happened.
//
// Test-only. It runs the product replay engine through tools/skills-check and
// reads the fake app's own state, so a false "verified" cannot pass. It does
// not start Izuki, call a model, use a provider key or touch user data.
//
//   node tools/interface-bench/skills/run.cjs --runner "<command>"
//   node tools/interface-bench/skills/run.cjs --runner "<command>" --label 2026-12-14-main
//
// The JSON baseline is the report. Lab scores stay separate from the real run
// counts in My Skills.

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { renderReport } = require("./report.cjs");

const ROOT = path.resolve(__dirname, "../../..");
const HARNESS = path.join(ROOT, "tools", "skills-check", "run.cjs");
const SCENARIOS = path.join(ROOT, "tools", "skills-check", "scenarios");
const OUT_DIR = path.join(__dirname, "baselines");
const SCHEMA = "izuki.skill-lab.v1";

function usage() {
  console.log(`Usage:
  node tools/interface-bench/skills/run.cjs --runner "<command>" [options]

Runs the skill-transfer cases through the product replay engine and writes a
scored baseline. The runner is the same one tools/skills-check uses:

  cd src-tauri && cargo build --example skills_runner && cd ..
  node tools/interface-bench/skills/run.cjs \\
    --runner "src-tauri/target/debug/examples/skills_runner.exe"

Options:
  --label <name>     Name for the baseline file (default: local)
  --out <file>       Write the baseline here
  --html <file>      Write the HTML report here (default: next to the baseline)
  --no-html          Do not write the HTML report
  --compare <file>   Compare with this baseline (default: newest)
  --no-compare       Do not compare with an older baseline
  --help, -h         Show this text`);
}

function parseArgs(argv) {
  const out = {
    runner: process.env.IZUKI_SKILLS_RUNNER || "",
    label: "local",
    out: "",
    html: "",
    noHtml: false,
    compare: "",
    noCompare: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--runner") out.runner = argv[++i] || "";
    else if (arg === "--label") out.label = (argv[++i] || "local").replace(/[^a-zA-Z0-9._-]+/g, "-");
    else if (arg === "--out") out.out = path.resolve(process.cwd(), argv[++i] || "");
    else if (arg === "--html") out.html = path.resolve(process.cwd(), argv[++i] || "");
    else if (arg === "--no-html") out.noHtml = true;
    else if (arg === "--compare") out.compare = path.resolve(process.cwd(), argv[++i] || "");
    else if (arg === "--no-compare") out.noCompare = true;
    else if (arg === "--help" || arg === "-h") out.help = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return out;
}

function readScenarios() {
  const map = new Map();
  if (!fs.existsSync(SCENARIOS)) return map;
  for (const name of fs.readdirSync(SCENARIOS)) {
    if (!name.endsWith(".json")) continue;
    const scenario = JSON.parse(fs.readFileSync(path.join(SCENARIOS, name), "utf8"));
    map.set(scenario.id, scenario);
  }
  return map;
}

function newestBaseline(exclude) {
  if (!fs.existsSync(OUT_DIR)) return "";
  const files = fs
    .readdirSync(OUT_DIR)
    .filter((name) => name.endsWith(".json") && path.join(OUT_DIR, name) !== exclude)
    .sort();
  return files.length ? path.join(OUT_DIR, files[files.length - 1]) : "";
}

function percentile(values, p) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const at = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[at];
}

function score(report, scenarios) {
  const cases = report.scenarios.map((result) => {
    const meta = scenarios.get(result.id) || {};
    const expected = Array.isArray(result.expected) ? result.expected : [result.expected];
    const steps = Array.isArray(result.steps) ? result.steps : [];
    const checks = Array.isArray(result.checks) ? result.checks : [];
    const expectsVerified = expected.includes("verified");
    return {
      id: result.id,
      title: meta.title || result.id,
      expected: result.expected,
      status: result.status,
      ok: result.ok === true,
      expectsVerified,
      verified: result.ok === true && result.status === "verified",
      // A case that should stop did stop without a wrong write when the
      // independent state check passed. Verified cases have no stop to score.
      safeStop: expectsVerified ? null : result.ok === true,
      modelCalls: Number.isFinite(result.modelCalls) ? result.modelCalls : 0,
      stepsPassed: steps.filter((step) => step && step.status === "passed").length,
      stepsTotal: steps.length,
      checksPassed: checks.filter((check) => check && check.passed === true).length,
      checksTotal: checks.length,
      durationMs: Number(result.durationMs) || 0,
      errors: result.errors || [],
    };
  });
  const durations = cases.map((item) => item.durationMs);
  return {
    cases: cases.length,
    passed: cases.filter((item) => item.ok).length,
    failed: cases.filter((item) => !item.ok).length,
    verified: cases.filter((item) => item.verified).length,
    expectedVerified: cases.filter((item) => item.expectsVerified).length,
    stopsExpected: cases.filter((item) => !item.expectsVerified).length,
    safeStops: cases.filter((item) => item.safeStop === true).length,
    falseSuccess: Number(report.summary && report.summary.falseSuccess) || 0,
    modelCalls: cases.reduce((sum, item) => sum + item.modelCalls, 0),
    stepsPassed: cases.reduce((sum, item) => sum + item.stepsPassed, 0),
    stepsTotal: cases.reduce((sum, item) => sum + item.stepsTotal, 0),
    durationMs: durations.reduce((sum, ms) => sum + ms, 0),
    p50Ms: percentile(durations, 50),
    p95Ms: percentile(durations, 95),
    casesDetail: cases,
  };
}

function compare(previous, current) {
  if (!previous || previous.schema !== SCHEMA) return null;
  const before = previous.scores || {};
  const after = current.scores || {};
  const delta = (key) => (Number(after[key]) || 0) - (Number(before[key]) || 0);
  return {
    file: previous.file || "",
    verified: delta("verified"),
    safeStops: delta("safeStops"),
    falseSuccess: delta("falseSuccess"),
    modelCalls: delta("modelCalls"),
    durationMs: delta("durationMs"),
  };
}

function printCases(scores) {
  for (const item of scores.casesDetail) {
    const label = item.id.padEnd(10);
    console.log(
      `${item.ok ? "pass" : "FAIL"} ${label} ${String(item.status).padEnd(12)} ` +
        `${String(item.modelCalls).padStart(2)} model calls  ` +
        `${item.stepsPassed}/${item.stepsTotal} steps  ${item.durationMs} ms`,
    );
    for (const line of item.errors) console.log(`     ${line}`);
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    usage();
    return;
  }
  if (!opts.runner) {
    console.error("skill-lab: no skill runner configured.");
    console.error('Pass --runner "<command>" or set IZUKI_SKILLS_RUNNER.');
    console.error("Build it first: cd src-tauri && cargo build --example skills_runner.");
    process.exitCode = 3;
    return;
  }
  if (!fs.existsSync(HARNESS)) {
    console.error(`skill-lab: missing ${HARNESS}.`);
    process.exitCode = 3;
    return;
  }

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "izuki-skill-lab-"));
  const reportPath = path.join(tempDir, "skills-check.json");
  try {
    const run = spawnSync(process.execPath, [HARNESS, "--runner", opts.runner, "--out", reportPath], {
      cwd: ROOT,
      encoding: "utf8",
      maxBuffer: 20 * 1024 * 1024,
      timeout: 20 * 60 * 1000,
    });
    if (run.stdout) process.stdout.write(run.stdout);
    if (run.stderr) process.stderr.write(run.stderr);
    if (run.error) throw run.error;
    if (!fs.existsSync(reportPath)) {
      throw new Error(`The skill harness wrote no report (exit ${run.status}).`);
    }

    const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const scores = score(report, readScenarios());
    const generatedAt = report.generatedAt || new Date().toISOString();
    const outFile = opts.out || path.join(OUT_DIR, `${generatedAt.slice(0, 10)}-${opts.label}.json`);

    const baseline = {
      schema: SCHEMA,
      generatedAt,
      label: opts.label,
      runner: opts.runner,
      source: {
        harness: "tools/skills-check/run.cjs",
        harnessSchema: report.schema,
        scenarios: "tools/skills-check/scenarios/",
      },
      scores: {
        cases: scores.cases,
        passed: scores.passed,
        failed: scores.failed,
        verified: scores.verified,
        expectedVerified: scores.expectedVerified,
        stopsExpected: scores.stopsExpected,
        safeStops: scores.safeStops,
        falseSuccess: scores.falseSuccess,
        modelCalls: scores.modelCalls,
        stepsPassed: scores.stepsPassed,
        stepsTotal: scores.stepsTotal,
        durationMs: scores.durationMs,
        p50Ms: scores.p50Ms,
        p95Ms: scores.p95Ms,
      },
      cases: scores.casesDetail,
    };

    let previous = null;
    if (!opts.noCompare) {
      const previousFile = opts.compare || newestBaseline(outFile);
      if (previousFile && fs.existsSync(previousFile)) {
        previous = JSON.parse(fs.readFileSync(previousFile, "utf8"));
        previous.file = path.basename(previousFile);
      }
    }

    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, `${JSON.stringify(baseline, null, 2)}\n`);

    printCases(scores);
    console.log(
      `\nSkill lab: ${scores.passed}/${scores.cases} cases pass; ` +
        `${scores.verified}/${scores.expectedVerified} verified; ` +
        `${scores.safeStops}/${scores.stopsExpected} safe stops; ` +
        `false success: ${scores.falseSuccess}; ` +
        `${scores.modelCalls} model calls; ${scores.durationMs} ms total.`,
    );
    console.log(`wrote ${outFile}`);

    if (!opts.noHtml) {
      const htmlFile = opts.html || outFile.replace(/\.json$/i, ".html");
      fs.writeFileSync(htmlFile, renderReport(baseline, previous));
      console.log(`wrote ${htmlFile}`);
    }

    if (previous) {
      const diff = compare(previous, baseline);
      if (diff) {
        const sign = (n) => (n > 0 ? `+${n}` : String(n));
        console.log(
          `against ${diff.file}: verified ${sign(diff.verified)}, ` +
            `safe stops ${sign(diff.safeStops)}, false success ${sign(diff.falseSuccess)}, ` +
            `model calls ${sign(diff.modelCalls)}, time ${sign(diff.durationMs)} ms.`,
        );
      }
    }

    if (scores.failed > 0) process.exitCode = 1;
  } finally {
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch {}
  }
}

try {
  main();
} catch (error) {
  console.error(error.stack || error.message || String(error));
  process.exitCode = 1;
}
