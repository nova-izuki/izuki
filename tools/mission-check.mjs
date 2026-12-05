// Live: a test copy (live-copy.mjs) runs a background mission. Its steps go
// in the mission's journal and show on the Missions card by name, and it
// never takes the real screen. "Do PC things from away" is switched off in the
// copy's own settings first, so even a screen hand-off can't move the mouse.
//   node tools/mission-check.mjs <izuki.exe>
import assert from 'node:assert/strict';
import http from 'node:http';
import { log, pause, startCopy } from './live-copy.mjs';

const page = `<!doctype html><meta charset=utf-8><title>Northline depot hours</title><h1>Northline depot hours</h1>
<p>The Riverside depot opens at 07:40 on weekdays and closes at 18:15.</p>`;
const server = http.createServer((req, res) => { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(page); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;

let failed = false, copy = null;
try {
  copy = await startCopy(process.argv[2], 'mission');
  const settings = await copy.invoke('get_settings');
  await copy.invoke('save_settings', { settings: { ...settings, phone_controls_pc: false } });
  assert.equal((await copy.invoke('get_settings')).phone_controls_pc, false, 'the copy can\'t take the screen');
  const text = `Open ${url} and tell me what time the Riverside depot opens on weekdays.`;
  const added = await copy.invoke('mission_add', { text });
  const id = added.find((m) => m.text === text)?.id;
  assert(id, 'the mission is on the list');
  assert(await copy.invoke('missions_run'), 'missions started');
  log('mission started:', text);
  let m = null;
  for (let i = 0; i < 600; i++) {
    await pause(1000);
    m = (await copy.invoke('missions_list')).missions.find((x) => x.id === id);
    if (m && !['waiting', 'running'].includes(m.state)) break;
  }
  log('state:', m?.state, '| result:', (m?.result || '').slice(0, 300));
  // A web answer is never 'done' (only screen steps Izuki checks itself are verified, missions.rs result_state):
  // a finished answer passes, never one that failed, stopped or still needs the person.
  assert(['done', 'unverified'].includes(m?.state), 'the mission finished with an answer: ' + m?.state);
  const steps = (m?.checkpoint?.evidence || []).map((e) => `${e.kind}:${e.operation}:${e.outcome}`);
  log('steps in the journal:', steps.join(', ') || '(none)');
  assert(steps.some((s) => s.startsWith('chat_tool:')), 'the chat steps are in the journal');
  assert(!steps.some((s) => s.startsWith('desktop_action:')), 'nothing done on the real screen');
  assert.match(m.result, /7[:.]40|7:40 ?am|seven forty/i, 'the answer came from the page');
  console.log('Mission: ran in the background, its steps are on the record, and the answer is right.');
} catch (e) {
  failed = true;
  console.error(e.message || e);
} finally {
  await copy?.close();
  server.close();
}
process.exit(failed ? 1 : 0);
