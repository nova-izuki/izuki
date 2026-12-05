// In a TEST COPY of Izuki (live-copy.mjs: its own data, never the installed
// app), with its own AI (no key: the free starter, made-up content only):
//
// 1. A list reordered by dragging in the Izuki browser. A made-up page keeps
//    the order on its server; "drag Green stop above Red stop" must end with
//    green, red, blue, moved once.
// 2. A recurring routine from the Chat tab: "each evening on weekdays…" is
//    saved for weekdays (it stays off until the person turns it on).
//
//   node tools/reorder-routine-check.mjs <izuki.exe built with the pages inside>
import assert from 'node:assert/strict';
import http from 'node:http';
import { startCopy, log, pause } from './live-copy.mjs';

const state = { order: ['red', 'blue', 'green'], moves: 0 };
const page = () => `<!doctype html><meta charset=utf-8><title>Delivery route</title><h1>Delivery route</h1>
<p>Drag the stops into the order the van should visit them.</p>
<ul id=route>${state.order.map((s) => `<li draggable=true data-stop=${s}>${s[0].toUpperCase() + s.slice(1)} stop</li>`).join('')}</ul>
<p id=saved>Route saved: ${state.order.join(', ')}</p>
<script>
let dragging = null;
route.addEventListener('dragstart', (e) => { dragging = e.target.closest('li'); e.dataTransfer.setData('text/plain', dragging.dataset.stop); });
route.addEventListener('dragover', (e) => e.preventDefault());
route.addEventListener('drop', (e) => {
  e.preventDefault();
  const over = e.target.closest('li');
  if (!dragging || !over || over === dragging) return;
  route.insertBefore(dragging, over);
  const order = [...route.children].map((li) => li.dataset.stop);
  fetch('/order', { method: 'POST', body: order.join(',') }).then((r) => r.text()).then((t) => { saved.textContent = t; });
});
</script>`;
const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/order') {
    let body = '';
    req.on('data', (d) => (body += d));
    req.on('end', () => {
      state.order = body.split(',');
      state.moves++;
      log(`page: order ${state.order.join(',')} (move ${state.moves})`);
      res.end(`Route saved: ${state.order.join(', ')}`);
    });
    return;
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(page());
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;

const copy = await startCopy(process.argv[2], 'reorder');
let failed = false;
try {
  const reply = await copy.ask(`In the Izuki browser, open ${url} and drag "Green stop" above "Red stop".`, () => state.moves > 0);
  log('reply:', reply.trim().slice(0, 300));
  assert(!copy.ended(), `the test copy ended by itself (${copy.ended()})`);
  assert.deepEqual(state.order, ['green', 'red', 'blue'], 'Green stop moved above Red stop');
  assert.equal(state.moves, 1, 'moved once, not again');

  // The free AI answers once every 45 s; a routine is understood without it, but space them anyway.
  await pause(5000);
  const said = await copy.ask('each evening on weekdays check my email', () => true, 2);
  log('routine reply:', said.trim().slice(0, 300));
  const routines = await copy.invoke('routines_list');
  log('routines:', JSON.stringify(routines.map((r) => ({ every: r.every, at: r.at, task: r.task, active: r.active }))));
  const mine = routines.find((r) => /check my email/i.test(r.task));
  assert(mine, 'a routine was saved');
  assert.equal(mine.every, 'weekdays', 'for weekdays, not every day');
  assert.equal(mine.active, false, 'off until the person turns it on');
  console.log('Reorder and routine: the list moved once by drag in the Izuki browser, and "each evening on weekdays" became a weekday routine.');
} catch (e) {
  failed = true;
  console.error(e.message);
} finally {
  await copy.close();
  server.close();
}
process.exit(failed ? 1 : 0);
