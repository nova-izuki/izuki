// Static CI wiring checks: no provider requests, keys, packages or hosted runs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const root = path.resolve(import.meta.dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n');
const verify = read('.github/workflows/verify.yml');
const mobile = read('.github/workflows/mobile.yml');
const release = read('.github/workflows/release.yml');
const updater = read('tools/verify-updater.mjs');

function jobs(workflow) {
  const block = workflow.split(/^jobs:\s*$/m)[1];
  assert(block, 'jobs section');
  const rows = [...block.matchAll(/^  ([\w-]+):\s*$\n/gm)];
  const map = new Map(rows.map((row, i) => [row[1], block.slice(row.index, rows[i + 1]?.index ?? block.length)]));
  const needs = name => {
    const m = map.get(name)?.match(/^    needs:\s*(\[[^\]]+\]|[\w-]+)\s*$/m);
    return m ? m[1].replace(/[\[\]]/g, '').split(',').map(s => s.trim()) : [];
  };
  const visit = (name, ancestors = []) => {
    assert(map.has(name), 'unknown dependency ' + name);
    assert(!ancestors.includes(name), 'cycle ' + [...ancestors, name].join(' -> '));
    needs(name).forEach(next => visit(next, [...ancestors, name]));
  };
  for (const name of map.keys()) visit(name);
  return { map, needs };
}
const before = (text, a, b) => {
  assert(text.includes(a), 'missing ' + a);
  assert(text.includes(b), 'missing ' + b);
  assert(text.indexOf(a) < text.indexOf(b), a + ' must precede ' + b);
};
const v = jobs(verify).map.get('web');
for (const f of ['release-gates-check.mjs','smart-connect-readiness-check.cjs','smart-connect-ipc-check.cjs','talk-forget-check.mjs','settings-top-check.mjs','starter-commands-check.cjs','air-tour-check.mjs','air-arm-check.mjs','voice-orb-visibility-check.mjs']) {
  assert(v.includes('node tools/' + f), 'exact reviewed fixture absent: ' + f);
  assert(fs.existsSync(path.join(root, 'tools', f)), 'missing fixture: ' + f);
}
assert(v.includes('IZUKI_TEST_BROWSER: /usr/bin/google-chrome') && v.includes('test -x "$IZUKI_TEST_BROWSER"'), 'browser availability is a fail-closed gate');
assert(v.includes('IZUKI_W=430 IZUKI_H=900 node tools/settings-top-check.mjs'), 'narrow actual Settings fixture required');
const airStep = v.split('\n      - name: ').find(s => s.startsWith('Local privacy, Settings, website, Air Control and voice visual fixtures\n'));
assert(airStep && airStep.includes('IZUKI_TEST_BROWSER: /usr/bin/google-chrome'), 'Air fixtures must use the explicit Linux browser');
for (const f of ['air-tour-check.mjs','air-arm-check.mjs','voice-orb-visibility-check.mjs']) {
  before(airStep, 'test -x "$IZUKI_TEST_BROWSER"', 'node tools/' + f);
  assert(airStep.includes('\n          node tools/' + f + '\n'), 'Visual fixture is a required command, not an optional one');
}
assert(!airStep.includes('continue-on-error: true'), 'Air fixture failure may not be ignored');
const m = jobs(mobile);
assert.deepEqual(m.needs('android-release-asset').sort(), ['android','android-rotation-check','android-screen-check']);
const upload = m.map.get('android-release-asset');
assert.match(upload, /needs\.android-screen-check\.result == 'success'/);
assert.match(upload, /needs\.android\.result == 'success'/);
assert.match(upload, /needs\.android-rotation-check\.result == 'success' \|\| needs\.android-rotation-check\.result == 'skipped'/);
assert.match(upload, /!cancelled\(\).*startsWith\(github\.ref, 'refs\/tags\/v'\)/);
const android = m.map.get('android');
before(android, 'Verify Android package integrity', 'name: Izuki-Companion-Android-preview');
assert(android.includes("'com.novaizuki.mobile'") && android.includes('versionCode=') && android.includes('versionName=') && android.includes('apksigner" verify'));
const ios = m.map.get('ios-project');
before(ios, 'Verify iPhone package integrity', 'name: Izuki-Companion-iPhone-sideload-IPA');
for (const label of ['CFBundleIdentifier','CFBundleShortVersionString','CFBundleVersion','unzip -tq']) assert(ios.includes(label), label);
const win = jobs(release).map.get('windows');
before(win, 'node tools/check-versions.mjs --release', 'Build installers');
before(win, 'node tools/verify-updater.mjs', '--draft=false --latest');
for (const asset of ['Izuki-Companion-Android-preview.apk','Izuki-Companion-iPhone-sideload.ipa','Izuki-Setup.exe','Izuki-portable.exe','Izuki_${version}_x64-setup.exe','Izuki_${version}_x64_en-US.msi','latest.json']) assert(win.includes(asset), 'release asset missing ' + asset);
// The real verifier must refuse a signed-metadata slot with the wrong package filename
// before attempting signature validation. Use a temporary fake manifest, no signing key.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'izuki-release-gates-'));
try {
  const version = '1.0.267';
  const base = 'https://github.com/nova-izuki/izuki/releases/download/v' + version + '/';
  const msi = 'Izuki_' + version + '_x64_en-US.msi', nsis = 'Izuki_' + version + '_x64-setup.exe';
  const platforms = {
    'windows-x86_64': { url: base + msi, signature: 'synthetic' },
    'windows-x86_64-msi': { url: base + nsis, signature: 'synthetic' },
    'windows-x86_64-nsis': { url: base + msi, signature: 'synthetic' },
  };
  fs.writeFileSync(path.join(tmp, 'latest.json'), JSON.stringify({ version, platforms }));
  const result = spawnSync(process.execPath, [path.join(root, 'tools/verify-updater.mjs'), tmp, version], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /windows-x86_64-msi: unexpected package filename/);
  assert.match(result.stderr, /windows-x86_64-nsis: unexpected package filename/);
  assert.doesNotMatch(result.stderr, /windows-x86_64: unexpected package filename/);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
assert(updater.includes('crypto.verify') && updater.includes('signed.replace'), 'signature and trusted version checks survive');
console.log('Release gates: fixture coverage, acyclic Android screen/rotation gate, package/version checks, mandatory assets and wrong updater filename refusal passed.');
