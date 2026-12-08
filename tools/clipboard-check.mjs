// Live: a test copy (live-copy.mjs) reads what was copied ([CLIPBOARD: read])
// and copies text from a made-up page ([COPY:]), checked on the real
// clipboard. The clipboard's text is kept in memory (never printed) and put
// back at the end, unless something newer was copied meanwhile. A picture or
// files on it can't be put back, so the check doesn't run then.
//   node tools/clipboard-check.mjs <izuki.exe>
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import http from 'node:http';
import { log, startCopy } from './live-copy.mjs';

const ps = (script, input) => execFileSync('powershell', ['-NoProfile', '-Command', script], { input, encoding: 'utf8', windowsHide: true });
const getClip = () => ps('[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-Clipboard -Raw').replace(/\r?\n$/, '');
const setClip = (t) => ps('$t=[Console]::In.ReadToEnd(); Set-Clipboard -Value $t', t);

const page = `<!doctype html><meta charset=utf-8><title>Your parcel</title><h1>Your parcel</h1>
<p>Shipped with Northline Freight. Tracking number: NLF-58213-QX. Expected Friday.</p>`;
const server = http.createServer((req, res) => { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(page); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
const notText = () => ps('Add-Type -AssemblyName System.Windows.Forms; [Windows.Forms.Clipboard]::ContainsImage() -or [Windows.Forms.Clipboard]::ContainsFileDropList()').trim() === 'True';
let before;
try {
  if (notText()) throw new Error('a picture or files are on the clipboard');
  before = getClip();
} catch (e) {
  console.error(`Clipboard: not run, the clipboard couldn't be saved to put back (${e.message.split('\n')[0]}). Copy some text and run it again.`);
  server.close();
  process.exit(1);
}
// What this check puts there: only those are replaced at the end, never something newer.
const ours = new Set();
const setOurs = (t) => { ours.add(t); setClip(t); };

let failed = false, copy = null;
try {
  copy = await startCopy(process.argv[2], 'clipboard');
  // 1. Reading: made-up text the person "copied".
  setOurs('Reminder from Dana: the team meeting moved to Thursday at 3pm, room 12.');
  const read = await copy.ask('What did I just copy? Tell me in one short sentence.');
  log('reply 1:\n' + read.slice(-400));
  assert.match(read, /thursday/i, 'the answer came from the clipboard');
  // 2. Copying: from a page, onto the clipboard.
  const copied = await copy.ask(`In the Izuki browser, open ${url} and copy the tracking number to my clipboard.`);
  log('reply 2:\n' + copied.slice(-400));
  const now = getClip();
  ours.add(now);
  log('clipboard now holds the tracking number:', now.trim() === 'NLF-58213-QX' ? 'exactly' : now.includes('NLF-58213-QX') ? 'within other text' : 'no');
  assert.equal(now.trim(), 'NLF-58213-QX', 'exactly the tracking number is on the clipboard');
  console.log('Clipboard: read what was copied, and copied from a page.');
} catch (e) {
  failed = true;
  console.error(e.message || e);
} finally {
  await copy?.close();
  server.close();
  try {
    if (ours.has(getClip())) setClip(before);
    else console.log('Something newer was copied during the check, so the clipboard was left as it is.');
  } catch { console.log('The clipboard could not be put back.'); }
}
process.exit(failed ? 1 : 0);
