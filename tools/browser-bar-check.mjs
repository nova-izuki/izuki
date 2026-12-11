// The Izuki browser's address box: an address opens as itself, anything
// else becomes a search. A wrong guess either opens a search for a real
// address or sends someone's words to a site that doesn't exist.
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const { outputFiles } = await build({ entryPoints: ['src/lib/addressTarget.ts'], bundle: true, write: false, platform: 'node', format: 'cjs' });
const module = { exports: {} };
new Function('module', 'exports', outputFiles[0].text)(module, module.exports);
const { addressTarget } = module.exports;

const cases = [
  ['https://blackboard.com/login', 'https://blackboard.com/login'],
  ['  HTTP://Example.com ', 'HTTP://Example.com'],
  ['youtube.com', 'https://youtube.com'],
  ['mail.google.com/mail/u/0', 'https://mail.google.com/mail/u/0'],
  ['localhost.dev:8080/x', 'https://localhost.dev:8080/x'],
  ['localhost:9423', 'http://localhost:9423'],
  ['127.0.0.1:9423/page', 'http://127.0.0.1:9423/page'],
  ['LOCALHOST', 'http://LOCALHOST'],
  ['example.com?x=1', 'https://example.com?x=1'],
  ['example.com#part', 'https://example.com#part'],
  ['localhost:3000?debug=1', 'http://localhost:3000?debug=1'],
  ['weather tomorrow', 'https://duckduckgo.com/?q=weather%20tomorrow'],
  ['what is 2.5 + 3', 'https://duckduckgo.com/?q=what%20is%202.5%20%2B%203'],
  ['spotify', 'https://duckduckgo.com/?q=spotify'],
  ['javascript:alert(1)', 'https://duckduckgo.com/?q=javascript%3Aalert(1)'],
];
for (const [typed, want] of cases) assert.equal(addressTarget(typed), want, typed);
console.log(`ok ${cases.length} cases: addresses open, everything else is searched.`);
