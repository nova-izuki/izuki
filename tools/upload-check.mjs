// Live: a test copy (live-copy.mjs) uploads a made-up file to a made-up page
// after the approval, answered the way the card's Allow does.
//   node tools/upload-check.mjs <izuki.exe>
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { log, pause, startCopy } from './live-copy.mjs';

const got = [];
const page = `<!doctype html><meta charset=utf-8><title>Expense claim</title><h1>Expense claim</h1>
<p>Attach the receipt for this claim.</p>
<div><button id=pick>Choose file</button><input type=file id=f hidden></div><p id=state>No file chosen.</p>
<script>
pick.onclick = () => f.click();
f.onchange = () => { const n = f.files[0]?.name || ''; document.getElementById('state').textContent = 'Attached: ' + n; fetch('/got?name=' + encodeURIComponent(n)); };
</script>`;
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/got') { got.push(u.searchParams.get('name')); log('page: attached', u.searchParams.get('name')); res.end('ok'); return; }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(page);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'izuki-upload-'));
const file = path.join(dir, 'receipt-test.txt');
fs.writeFileSync(file, 'Made-up receipt: 3 boxes, 12.00\n');

let failed = false, copy = null;
try {
  copy = await startCopy(process.argv[2], 'upload');
  await copy.say(`In the Izuki browser, open ${url} and attach the file ${file} with the "Choose file" button. Don't submit anything.`);
  // The approval appears; it must name the file and the page. Then Allow.
  let card = null;
  for (let i = 0; i < 600 && !card; i++) {
    card = (await copy.invoke('approvals_list').catch(() => [])).find((a) => a.state === 'waiting');
    if (!card) await pause(500);
  }
  assert(card, 'no approval card in 5 minutes');
  log('approval card:', JSON.stringify({ kind: card.kind, site: card.site, target: card.target, draft: card.draft, consequence: card.consequence }));
  assert.equal(got.length, 0, 'nothing attached before the yes');
  assert(card.draft.includes('receipt-test.txt') && card.site.startsWith(url), 'the card names the file and the page');
  log('allow:', await copy.invoke('approval_answer', { id: card.id, allow: true }));
  for (let i = 0; i < 120 && !got.length; i++) await pause(500);
  assert.deepEqual(got, ['receipt-test.txt'], 'the page got the file once');
  // A failed probe is not "idle": it counts as busy, so only a read that says idle ends the wait.
  const busy = () => copy.evaluate(`!!document.querySelector('button[aria-label="Stop"]')`).catch(() => true);
  // Two minutes by the clock: a probe that hangs (up to 30 s each) can't stretch it.
  for (const until = Date.now() + 120_000; Date.now() < until && (await busy());) await pause(500);
  assert(!(await busy()), 'the task finished within two minutes of the yes');
  const after = (await copy.invoke('approvals_list')).find((a) => a.id === card.id);
  log('approval after:', after?.state, after?.result);
  assert.equal(after?.state, 'done');
  assert.deepEqual(got, ['receipt-test.txt'], 'still exactly once');
  console.log('Upload: asked first, attached once after the yes, and checked.');
} catch (e) {
  failed = true;
  console.error(e.message || e);
} finally {
  await copy?.close();
  server.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
