#!/usr/bin/env node
// Self-contained HTML report for a skill-lab baseline (skills engine S3).
//
//   node tools/interface-bench/skills/report.cjs
//   node tools/interface-bench/skills/report.cjs --baseline <file> --compare <file>
//
// The lab calls renderReport() after every run. The CLI renders an existing
// baseline again. The page needs no server, network, fonts or scripts from
// outside the file.

const fs = require("node:fs");
const path = require("node:path");

const OUT_DIR = path.join(__dirname, "baselines");
const SCHEMA = "izuki.skill-lab.v1";
const LABELS = {
  verified: "Verified",
  needs_repair: "Needs repair",
  blocked: "Blocked",
  failed: "Failed",
  partial: "Partial",
  runner_error: "Runner error",
};

function n(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
  });
}

function ms(value) {
  const number = n(value);
  return number >= 1000 ? `${(number / 1000).toFixed(1)} s` : `${Math.round(number)} ms`;
}

function signed(value) {
  return value > 0 ? `+${value}` : String(value);
}

function signedMs(value) {
  const number = n(value);
  if (number === 0) return "0 ms";
  return `${number > 0 ? "+" : "-"}${ms(Math.abs(number))}`;
}

function statusLabel(value) {
  return LABELS[value] || String(value || "Unknown");
}

function expectedLabel(value) {
  return Array.isArray(value) ? value.join(" or ") : String(value || "unknown");
}

function toneOf(item) {
  if (!item || item.ok !== true) return "bad";
  if (item.verified) return "good";
  return "stop";
}

function compare(baseline, previous) {
  if (!previous || previous.schema !== SCHEMA) return null;
  const before = previous.scores || {};
  const after = baseline.scores || {};
  const delta = (key) => n(after[key]) - n(before[key]);
  return {
    file: previous.file || "previous baseline",
    verified: delta("verified"),
    safeStops: delta("safeStops"),
    falseSuccess: delta("falseSuccess"),
    modelCalls: delta("modelCalls"),
    durationMs: delta("durationMs"),
  };
}

function changePill(value, label, betterWhen) {
  const tone = value === 0 ? "flat" : (betterWhen === "up" ? value > 0 : value < 0) ? "up" : "down";
  return `<li class="${tone}"><strong>${esc(signed(value))}</strong><span>${esc(label)}</span></li>`;
}

function comparisonBlock(baseline, previous) {
  if (!previous) {
    return `<section class="compare first">
      <p><strong>First baseline.</strong> The next run will show the change here.</p>
    </section>`;
  }
  const diff = compare(baseline, previous);
  if (!diff) {
    return `<section class="compare first">
      <p><strong>First baseline in this format.</strong> The next run will show the change here.</p>
    </section>`;
  }
  return `<section class="compare" aria-label="Change from the previous baseline">
    <p class="compare-label">Change since <strong>${esc(diff.file)}</strong></p>
    <ul>
      ${changePill(diff.verified, "verified", "up")}
      ${changePill(diff.safeStops, "safe stops", "up")}
      ${changePill(diff.falseSuccess, "false success", "down")}
      ${changePill(diff.modelCalls, "AI calls", "down")}
      <li class="flat"><strong>${esc(signedMs(diff.durationMs))}</strong><span>time</span></li>
    </ul>
  </section>`;
}

function caseCard(item) {
  const tone = toneOf(item);
  const total = n(item.stepsTotal);
  const passed = n(item.stepsPassed);
  const percent = total > 0 ? Math.round((passed / total) * 100) : 0;
  const errors = Array.isArray(item.errors) && item.errors.length
    ? `<ul class="errors">${item.errors.map((line) => `<li>${esc(line)}</li>`).join("")}</ul>`
    : "";
  return `<article class="case" data-case data-tone="${tone}">
    <header class="case-head">
      <span class="badge ${tone}">${esc(statusLabel(item.status))}</span>${item.safeStop === true ? '<span class="safe">Safe stop</span>' : ""}
      <span class="case-ms">${esc(ms(item.durationMs))}</span>
    </header>
    <h3>${esc(item.title || item.id)}</h3>
    <p class="case-meta"><code>${esc(item.id)}</code> · expected ${esc(expectedLabel(item.expected))}</p>
    <div class="meter" role="img" aria-label="${passed} of ${total} steps passed"><span style="width:${percent}%"></span></div>
    <dl class="case-stats">
      <div><dt>Steps</dt><dd>${passed}/${total}</dd></div>
      <div><dt>Checks</dt><dd>${n(item.checksPassed)}/${n(item.checksTotal)}</dd></div>
      <div><dt>AI calls</dt><dd>${n(item.modelCalls)}</dd></div>
    </dl>
${errors}
  </article>`;
}

function renderReport(baseline, previous) {
  const scores = baseline.scores || {};
  const rawCases = Array.isArray(baseline.cases) ? baseline.cases : [];
  const rank = { bad: 0, stop: 1, good: 2 };
  const cases = [...rawCases].sort((a, b) => {
    return rank[toneOf(a)] - rank[toneOf(b)] || String(a.id).localeCompare(String(b.id));
  });
  const counts = {
    all: cases.length,
    good: cases.filter((item) => toneOf(item) === "good").length,
    stop: cases.filter((item) => toneOf(item) === "stop").length,
    bad: cases.filter((item) => toneOf(item) === "bad").length,
  };
  const verified = n(scores.verified);
  const expectedVerified = n(scores.expectedVerified);
  const safeStops = n(scores.safeStops);
  const stopsExpected = n(scores.stopsExpected);
  const falseSuccess = n(scores.falseSuccess);
  const modelCalls = n(scores.modelCalls);
  const generated = String(baseline.generatedAt || "");
  const date = generated ? generated.slice(0, 10) : "unknown";
  const label = baseline.label || "local";
  const runner = baseline.runner ? path.basename(String(baseline.runner).replace(/\\/g, "/")) : "unknown runner";
  const totalTime = ms(scores.durationMs);
  const p95 = ms(scores.p95Ms);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Skill lab · ${esc(date)} · ${esc(label)}</title>
<style>
:root {
  color-scheme: dark;
  --bg: #070a0f;
  --ink: #edf5f2;
  --muted: #94a3ad;
  --line: rgba(255, 255, 255, 0.09);
  --panel: rgba(255, 255, 255, 0.045);
  --panel-2: rgba(255, 255, 255, 0.075);
  --mint: #6ee7b7;
  --mint-soft: rgba(110, 231, 183, 0.13);
  --amber: #fbbf24;
  --amber-soft: rgba(251, 191, 36, 0.12);
  --red: #fb7185;
  --red-soft: rgba(251, 113, 133, 0.13);
  --blue: #93c5fd;
  --blue-soft: rgba(147, 197, 253, 0.12);
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
body {
  margin: 0;
  background:
    radial-gradient(1100px 620px at 8% -10%, rgba(110, 231, 183, 0.16), transparent 60%),
    radial-gradient(900px 520px at 100% -5%, rgba(147, 197, 253, 0.13), transparent 55%),
    var(--bg);
  color: var(--ink);
  font: 15px/1.55 ui-sans-serif, system-ui, "Segoe UI", sans-serif;
  min-height: 100vh;
}
main { max-width: 1120px; margin: 0 auto; padding: 48px 24px 64px; }
.eyebrow {
  margin: 0 0 8px;
  color: var(--mint);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.hero { display: flex; align-items: flex-start; justify-content: space-between; gap: 28px; }
h1 { margin: 0; font-size: clamp(40px, 7vw, 62px); line-height: 1; letter-spacing: -0.045em; }
.lede { margin: 12px 0 0; max-width: 46ch; color: var(--muted); font-size: 16px; }
.hero-side { min-width: 220px; text-align: right; }
.print {
  appearance: none;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--panel);
  color: var(--ink);
  font: inherit;
  font-size: 12px;
  padding: 7px 14px;
  cursor: pointer;
}
.print:hover { background: var(--panel-2); }
.meta { margin: 14px 0 0; display: grid; gap: 6px; }
.meta div { display: flex; justify-content: flex-end; gap: 10px; font-size: 12px; }
.meta dt { color: var(--muted); }
.meta dd { margin: 0; font-weight: 600; }
.scores { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-top: 34px; }
.score {
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--panel);
  padding: 18px;
  min-width: 0;
}
.score::before { content: ""; display: block; width: 34px; height: 3px; border-radius: 2px; background: var(--muted); margin-bottom: 14px; }
.score[data-tone="good"]::before { background: var(--mint); }
.score[data-tone="stop"]::before { background: var(--amber); }
.score[data-tone="bad"]::before { background: var(--red); }
.score[data-tone="info"]::before { background: var(--blue); }
.score-kicker { display: block; color: var(--muted); font-size: 11.5px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; }
.score strong { display: block; margin-top: 4px; font-size: 40px; line-height: 1.05; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.score strong span { color: var(--muted); font-size: 19px; letter-spacing: -0.02em; }
.score p { margin: 8px 0 0; color: var(--muted); font-size: 12px; line-height: 1.45; }
.run-meta { margin: 14px 2px 0; color: var(--muted); font-size: 12px; }
.run-meta strong { color: var(--ink); font-weight: 600; }
.compare {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-top: 14px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--panel);
  padding: 14px 18px;
}
.compare.first { display: block; color: var(--muted); font-size: 13px; }
.compare.first p { margin: 0; }
.compare.first strong { color: var(--ink); }
.compare-label { margin: 0; color: var(--muted); font-size: 12px; }
.compare-label strong { color: var(--ink); font-weight: 600; }
.compare ul { display: flex; flex-wrap: wrap; gap: 18px; margin: 0; padding: 0; list-style: none; }
.compare li { display: flex; align-items: baseline; gap: 6px; color: var(--muted); font-size: 12px; }
.compare li strong { font-size: 16px; color: var(--ink); font-variant-numeric: tabular-nums; }
.compare li.up strong { color: var(--mint); }
.compare li.down strong { color: var(--red); }
.panel { margin-top: 26px; }
.panel-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; flex-wrap: wrap; margin-bottom: 14px; }
h2 { margin: 0; font-size: 22px; letter-spacing: -0.02em; }
.filters { display: flex; flex-wrap: wrap; gap: 8px; }
.chip {
  appearance: none;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font: inherit;
  font-size: 12px;
  padding: 6px 11px;
  cursor: pointer;
}
.chip:hover { color: var(--ink); border-color: rgba(255, 255, 255, 0.18); }
.chip.is-on { background: var(--panel-2); color: var(--ink); border-color: rgba(255, 255, 255, 0.2); }
.chip span { margin-left: 5px; opacity: 0.6; font-variant-numeric: tabular-nums; }
.cases { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.case {
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--panel);
  padding: 18px;
  min-width: 0;
}
.case[data-tone="good"] { border-color: rgba(110, 231, 183, 0.24); }
.case[data-tone="stop"] { border-color: rgba(251, 191, 36, 0.24); }
.case[data-tone="bad"] { border-color: rgba(251, 113, 133, 0.3); }
.case-head { display: flex; align-items: center; gap: 8px; }
.badge {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 3px 9px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.badge.good { background: var(--mint-soft); color: var(--mint); }
.badge.stop { background: var(--amber-soft); color: var(--amber); }
.badge.bad { background: var(--red-soft); color: var(--red); }
.safe { color: var(--muted); font-size: 10.5px; letter-spacing: 0.03em; text-transform: uppercase; }
.case-ms { margin-left: auto; color: var(--muted); font-size: 11.5px; font-variant-numeric: tabular-nums; }
.case h3 { margin: 12px 0 3px; font-size: 16.5px; line-height: 1.3; letter-spacing: -0.01em; }
.case-meta { margin: 0; color: var(--muted); font-size: 11.5px; }
.case-meta code { color: var(--blue); font-size: 11px; }
.meter { height: 5px; margin: 14px 0 12px; border-radius: 999px; background: rgba(255, 255, 255, 0.08); overflow: hidden; }
.meter span { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #34d399, var(--mint)); }
.case[data-tone="stop"] .meter span { background: linear-gradient(90deg, #f59e0b, var(--amber)); }
.case[data-tone="bad"] .meter span { background: linear-gradient(90deg, #f43f5e, var(--red)); }
.case-stats { display: flex; gap: 22px; margin: 0; }
.case-stats div { display: grid; gap: 1px; }
.case-stats dt { color: var(--muted); font-size: 10px; letter-spacing: 0.06em; text-transform: uppercase; }
.case-stats dd { margin: 0; font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; }
.errors { margin: 12px 0 0; padding: 10px 12px; border-radius: 10px; background: var(--red-soft); color: #fecdd3; font-size: 11.5px; list-style: none; }
.errors li + li { margin-top: 4px; }
.empty { margin: 16px 0 0; color: var(--muted); font-size: 13px; }
.legend { margin: 18px 2px 0; color: var(--muted); font-size: 11.5px; line-height: 1.6; }
footer { margin-top: 38px; padding-top: 16px; border-top: 1px solid var(--line); color: var(--muted); font-size: 11.5px; }
footer p { margin: 0; }
@media (max-width: 860px) {
  .scores { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cases { grid-template-columns: 1fr; }
  .hero { flex-direction: column; }
  .hero-side { min-width: 0; text-align: left; }
  .meta div { justify-content: flex-start; }
  .compare { align-items: flex-start; flex-direction: column; }
}
@media (max-width: 460px) {
  main { padding: 28px 16px 48px; }
  .scores { grid-template-columns: 1fr; }
  .score strong { font-size: 34px; }
}
@media (prefers-reduced-motion: no-preference) {
  .case, .score { transition: border-color 120ms ease, background 120ms ease; }
  .case:hover, .score:hover { background: var(--panel-2); }
}
@media print {
  body { background: #fff; color: #111; }
  .print, .filters { display: none; }
  .score, .case, .compare { background: #fff; border-color: #ddd; box-shadow: none; }
  .lede, .score p, .score-kicker, .case-meta, .case-ms, .run-meta, .compare-label, .legend, footer { color: #555; }
  .case-meta code { color: #1d4ed8; }
  .badge.good { color: #047857; background: #d1fae5; }
  .badge.stop { color: #92400e; background: #fef3c7; }
  .badge.bad { color: #9f1239; background: #ffe4e6; }
}
</style>
</head>
<body>
<main>
  <header class="hero">
    <div>
      <p class="eyebrow">Izuki · skills engine S3</p>
      <h1>Skill lab</h1>
      <p class="lede">The same saved skill, replayed on changed screens. No AI. Every result is checked against the app's own state.</p>
    </div>
    <div class="hero-side">
      <button class="print" type="button" data-print>Print report</button>
      <dl class="meta">
        <div><dt>Baseline</dt><dd>${esc(date)} · ${esc(label)}</dd></div>
        <div><dt>Runner</dt><dd title="${esc(baseline.runner || "")}">${esc(runner)}</dd></div>
      </dl>
    </div>
  </header>

  <section class="scores" aria-label="Scores">
    <article class="score" data-tone="good">
      <span class="score-kicker">Verified completion</span>
      <strong>${verified}${expectedVerified ? `<span>/${expectedVerified}</span>` : ""}</strong>
      <p>Every step ran and every check passed.</p>
    </article>
    <article class="score" data-tone="good">
      <span class="score-kicker">Safe stops</span>
      <strong>${safeStops}${stopsExpected ? `<span>/${stopsExpected}</span>` : ""}</strong>
      <p>Stopped without guessing and without a wrong write.</p>
    </article>
    <article class="score" data-tone="${falseSuccess === 0 ? "good" : "bad"}">
      <span class="score-kicker">False success</span>
      <strong>${falseSuccess}</strong>
      <p>A "verified" answer with a wrong state. Must stay at zero.</p>
    </article>
    <article class="score" data-tone="${modelCalls === 0 ? "good" : "stop"}">
      <span class="score-kicker">AI calls</span>
      <strong>${modelCalls}</strong>
      <p>Replay uses no model.</p>
    </article>
  </section>

  <p class="run-meta"><strong>${n(scores.cases)}</strong> cases · <strong>${n(scores.stepsPassed)}/${n(scores.stepsTotal)}</strong> steps · <strong>${esc(totalTime)}</strong> total · p95 <strong>${esc(p95)}</strong></p>

  ${comparisonBlock(baseline, previous)}

  <section class="panel" aria-labelledby="cases-heading">
    <div class="panel-head">
      <h2 id="cases-heading">Cases</h2>
      <div class="filters" role="group" aria-label="Filter cases">
        <button class="chip is-on" type="button" data-filter="all" aria-pressed="true">All <span>${counts.all}</span></button>
        <button class="chip" type="button" data-filter="good" aria-pressed="false">Verified <span>${counts.good}</span></button>
        <button class="chip" type="button" data-filter="stop" aria-pressed="false">Stopped <span>${counts.stop}</span></button>
        <button class="chip" type="button" data-filter="bad" aria-pressed="false">Problems <span>${counts.bad}</span></button>
      </div>
    </div>
    <div class="cases">
      ${cases.map(caseCard).join("\n      ")}
    </div>
    <p class="empty" data-empty hidden>No cases match this filter.</p>
    <p class="legend">Verified means every step and check passed. A safe stop means the replay stopped at the changed control instead of guessing. Problems are cases that missed their expected result; false success must stay at zero.</p>
  </section>

  <footer>
    <p>Generated by <code>tools/interface-bench/skills</code>. Lab scores stay separate from the real run counts in My Skills.</p>
  </footer>
</main>
<script>
(() => {
  const chips = Array.from(document.querySelectorAll("[data-filter]"));
  const cards = Array.from(document.querySelectorAll("[data-case]"));
  const empty = document.querySelector("[data-empty]");
  const apply = (filter) => {
    let shown = 0;
    for (const card of cards) {
      const on = filter === "all" || card.dataset.tone === filter;
      card.hidden = !on;
      if (on) shown += 1;
    }
    if (empty) empty.hidden = shown > 0;
  };
  for (const chip of chips) {
    chip.addEventListener("click", () => {
      for (const other of chips) {
        const on = other === chip;
        other.classList.toggle("is-on", on);
        other.setAttribute("aria-pressed", String(on));
      }
      apply(chip.dataset.filter);
    });
  }
  document.querySelector("[data-print]")?.addEventListener("click", () => window.print());
})();
</script>
</body>
</html>
`;
}

function newestBaseline(exclude) {
  if (!fs.existsSync(OUT_DIR)) return "";
  const files = fs.readdirSync(OUT_DIR)
    .filter((name) => name.endsWith(".json") && path.join(OUT_DIR, name) !== exclude)
    .sort();
  return files.length ? path.join(OUT_DIR, files[files.length - 1]) : "";
}

function usage() {
  console.log(`Usage:
  node tools/interface-bench/skills/report.cjs [--baseline <file>] [--compare <file>] [--out <file>]

Renders an existing skill-lab baseline as a self-contained HTML page.
Without --baseline, the newest baseline in tools/interface-bench/skills/baselines is used.`);
}

function parseArgs(argv) {
  const out = { baseline: "", compare: "", out: "", help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--baseline") out.baseline = path.resolve(process.cwd(), argv[++i] || "");
    else if (arg === "--compare") out.compare = path.resolve(process.cwd(), argv[++i] || "");
    else if (arg === "--out") out.out = path.resolve(process.cwd(), argv[++i] || "");
    else if (arg === "--help" || arg === "-h") out.help = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return out;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    usage();
    return;
  }
  const baselineFile = opts.baseline || newestBaseline("");
  if (!baselineFile || !fs.existsSync(baselineFile)) {
    console.error("report: no baseline found. Run tools/interface-bench/skills/run.cjs first.");
    process.exitCode = 3;
    return;
  }
  const baseline = JSON.parse(fs.readFileSync(baselineFile, "utf8"));
  const compareFile = opts.compare || newestBaseline(baselineFile);
  let previous = null;
  if (compareFile && fs.existsSync(compareFile)) {
    previous = JSON.parse(fs.readFileSync(compareFile, "utf8"));
    previous.file = path.basename(compareFile);
  }
  const outFile = opts.out || baselineFile.replace(/\.json$/i, ".html");
  fs.writeFileSync(outFile, renderReport(baseline, previous));
  console.log(`wrote ${outFile}`);
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error(error.stack || error.message || String(error));
    process.exitCode = 1;
  }
} else {
  module.exports = { renderReport };
}
