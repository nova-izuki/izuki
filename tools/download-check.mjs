// Live: a test copy (live-copy.mjs) downloads a made-up report from a made-up
// page, then opens the file it got and reads a number from it. The download
// goes to this PC's Downloads folder under a random test name; only that
// file is deleted afterwards.
//   node tools/download-check.mjs <izuki.exe>
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { log, startCopy } from './live-copy.mjs';

const served = [];
const stem = `izuki-test-report-${Math.random().toString(36).slice(2, 8)}`;
const report = `${stem}.txt`;
const page = `<!doctype html><meta charset=utf-8><title>Delivery reports</title><h1>Delivery reports</h1>
<p>The latest report is ready.</p><a href="/${report}" download>Download the report</a>`;
const server = http.createServer((req, res) => {
  if (req.url === '/' + report) {
    served.push(report);
    log('page: served the report');
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename="${report}"`);
    res.end('Delivery report\nReport number 4417: three boxes delivered on time.\n');
    return;
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(page);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
// Where the app's downloads go: Windows' own Downloads folder, which may be moved off the profile.
const downloads = (() => {
  try {
    const p = execFileSync('powershell', ['-NoProfile', '-Command', "[Console]::OutputEncoding=[Text.Encoding]::UTF8; (New-Object -ComObject Shell.Application).NameSpace('shell:Downloads').Self.Path"], { encoding: 'utf8' }).trim();
    if (p && fs.existsSync(p)) return p;
  } catch {}
  return path.join(os.homedir(), 'Downloads');
})();
// Only this run's file: its random name.
const ours = () => fs.readdirSync(downloads).filter((f) => f.startsWith(stem));

let failed = false, copy = null;
try {
  copy = await startCopy(process.argv[2], 'download');
  const reply = await copy.ask(`In the Izuki browser, open ${url}, download the report with the "Download the report" link, then open the file you downloaded and tell me its report number.`, () => served.length > 0, 7);
  log('reply:\n' + reply.slice(-500));
  log('in Downloads:', ours());
  assert.equal(served.length, 1, 'downloaded once');
  assert.equal(ours().length, 1, 'one file landed in Downloads');
  assert.match(reply, /4417/, 'the answer came from the downloaded file');
  console.log('Download: the file landed once, and the chat read it.');
} catch (e) {
  failed = true;
  console.error(e.message || e);
} finally {
  await copy?.close();
  server.close();
  for (const f of ours()) fs.rmSync(path.join(downloads, f), { force: true });
}
process.exit(failed ? 1 : 0);
