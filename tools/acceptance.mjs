// The combined runtime acceptance before a release: every live check, one at
// a time, each in its own TEST COPY of Izuki (never the installed app).
//
// Always: the checks that need no real AI (a scripted brain or none).
// With --real-ai: also the ones a real AI drives, spaced out so the free
// starter's allowance isn't hammered. Scripted runs prove Izuki's own engine;
// they never stand in for the real-AI ones before a release.
//
// No retries: a check that fails is reported, never run again until it passes.
//
//   node tools/acceptance.mjs <izuki.exe built with the pages inside> [--real-ai]
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';

const exe = process.argv[2];
const realAi = process.argv.includes('--real-ai');
if (!exe || !fs.existsSync(exe)) {
  console.error('usage: node tools/acceptance.mjs <izuki.exe> [--real-ai]');
  process.exit(2);
}
const free = [
  ['restart, scripted brain', 'restart-check.mjs', ['restartscr', '--scripted']],
  ['restart with "+", scripted brain', 'restart-check.mjs', ['restartscrplus', '--plus', '--scripted']],
  ['approvals: read vs asked', 'approval-check.mjs', []],
  ['frames', 'frame-check.mjs', []],
];
const real = [
  // A mission's steps come from its AI: no scripted brain reaches it.
  ['missions', 'mission-check.mjs', []],
  ['restart, real AI', 'restart-check.mjs', ['restart']],
  ['restart with "+", real AI', 'restart-check.mjs', ['restartplus', '--plus']],
  ['reorder and routine', 'reorder-routine-check.mjs', []],
  ['clipboard', 'clipboard-check.mjs', []],
  ['download', 'download-check.mjs', []],
  ['upload', 'upload-check.mjs', []],
  ['frames, real AI', 'frame-check.mjs', ['--ai']],
];
const results = [];
const run = ([name, script, args]) => new Promise((done) => {
  const began = Date.now();
  console.log(`\n=== ${name} ===`);
  const own = process.platform !== 'win32';
  const child = spawn(process.execPath, [`tools/${script}`, exe, ...args], { stdio: 'inherit', detached: own });
  // Past 20 minutes the check is stopped with what it started (its test copy
  // too, which its own cleanup can't close then): its process tree, by its PID.
  let late = false;
  const timer = setTimeout(() => {
    late = true;
    if (own) { try { process.kill(-child.pid, 'SIGKILL'); } catch {} }
    else spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  }, 20 * 60_000);
  child.on('exit', (code, signal) => {
    clearTimeout(timer);
    const ok = code === 0 && !late;
    results.push({ name, ok, why: ok ? '' : late ? 'over 20 minutes, stopped' : `exit ${code ?? signal}`, s: Math.round((Date.now() - began) / 1000) });
    done();
  });
});
for (const c of free) await run(c);
if (realAi) {
  for (const c of real) {
    // The free starter answers about once every 45 s: room between checks.
    await new Promise((r) => setTimeout(r, 50_000));
    await run(c);
  }
}
console.log('\nAcceptance:');
for (const r of results) console.log(`  ${r.ok ? 'pass' : 'FAIL'}  ${r.name} (${r.s} s)${r.why ? ` — ${r.why}` : ''}`);
if (!realAi) console.log('  (not run: the real-AI checks; add --real-ai before a release)');
process.exit(results.every((r) => r.ok) ? 0 : 1);
