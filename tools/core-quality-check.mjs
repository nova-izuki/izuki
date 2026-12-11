// Storage reads still work but writes fail: the person's pick must win anyway, also over an old saved "auto".
import assert from 'node:assert/strict';
import { build } from 'esbuild';
const store = { 'izk-core-quality': 'auto' };
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: () => { throw new Error('QuotaExceededError'); } };
const events = [];
globalThis.window = { dispatchEvent: (e) => events.push(e.type), addEventListener() {}, removeEventListener() {} };
const { outputFiles } = await build({ entryPoints: ['src/components/NovaCore.tsx'], bundle: true, write: false, platform: 'node', format: 'cjs', jsx: 'automatic', logLevel: 'error' });
const module = { exports: {} };
new Function('module', 'exports', 'require', outputFiles[0].text)(module, module.exports, (await import('node:module')).createRequire(import.meta.url));
const { coreQualityChoice, pickCoreQuality } = module.exports;
assert.equal(coreQualityChoice(), 'auto', 'before a pick, the saved value is used');
pickCoreQuality('balanced');
assert.equal(store['izk-core-quality'], 'auto', 'the save really failed');
assert.equal(coreQualityChoice(), 'balanced', 'the pick wins although storage still says auto (so the Auto benchmark skips)');
assert.deepEqual(events, ['izk-core-quality']);
pickCoreQuality('immersive');
assert.equal(coreQualityChoice(), 'immersive');
console.log('ok: a failed save still applies the pick, and Auto no longer overrides it');
