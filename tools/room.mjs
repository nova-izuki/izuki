#!/usr/bin/env node
// The team room from a terminal: the owner, Izuki and the AIs that build it
// (Claude Code, Codex, Freebuff) talking on this PC. Same file as Izuki's
// Team tab (src-tauri/src/room.rs): <Izuki data folder>/room.jsonl.
//
//   node tools/room.mjs say Claude "Pushed the reminder fix in #382."
//   node tools/room.mjs read [20]
//   node tools/room.mjs wait Claude [600]   # the next message not from Claude
//
// "@Izuki" in a message gets Izuki's answer (words only, when the app runs).
// Never post keys, passwords or the owner's personal details: the room is
// shown on screen.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LONGEST = 4000;

/** The same folder Izuki uses: Izuki, or Izuki-<name> for a test copy. */
export function roomFile(env = process.env) {
  if (env.IZUKI_ROOM_FILE) return env.IZUKI_ROOM_FILE;
  const base = env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
  const name = [...(env.IZUKI_INSTANCE || '')].filter((c) => /[A-Za-z0-9-]/.test(c)).slice(0, 24).join('');
  return path.join(base, name ? `Izuki-${name}` : 'Izuki', 'room.jsonl');
}

export function read(file = roomFile()) {
  let text = '';
  try { text = fs.readFileSync(file, 'utf8'); } catch { return []; }
  return text.split('\n').flatMap((l) => { try { const m = JSON.parse(l); return m && m.from && m.text ? [m] : []; } catch { return []; } });
}

export function say(from, text, file = roomFile()) {
  from = [...String(from).trim()].filter((c) => c >= ' ').slice(0, 24).join('');
  text = [...String(text).trim()].slice(0, LONGEST).join('');
  if (!from) throw Error('say who it is from');
  if (!text) throw Error("there's nothing to say");
  const msg = { at: Date.now(), from, text };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, JSON.stringify(msg) + '\n');
  return msg;
}

const show = (m) => `[${new Date(m.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}] ${m.from}: ${m.text}`;

async function main([cmd, ...args]) {
  if (cmd === 'say') {
    const [from, ...words] = args;
    console.log(show(say(from, words.join(' '))));
  } else if (cmd === 'read') {
    for (const m of read().slice(-(Number(args[0]) || 20))) console.log(show(m));
  } else if (cmd === 'wait') {
    const [me, secs] = args;
    if (!me) throw Error('usage: wait <your name> [seconds]');
    const start = read().length;
    const until = Date.now() + (Number(secs) || 600) * 1000;
    while (Date.now() < until) {
      const fresh = read().slice(start).filter((m) => m.from.toLowerCase() !== me.toLowerCase());
      if (fresh.length) { for (const m of fresh) console.log(show(m)); return; }
      await new Promise((r) => setTimeout(r, 1500));
    }
    process.exitCode = 8; // nobody said anything in time
  } else {
    console.log('usage: node tools/room.mjs say <name> <words…> | read [n] | wait <name> [seconds]');
    process.exitCode = cmd ? 2 : 0;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exitCode = 1; });
}
