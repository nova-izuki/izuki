// Actual frontend IPC and readiness controller with a synthetic Tauri transport.
// Models the legacy string and new revision-bound response; no native provider IO.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const calls = [];
const config = {id:'ollama', label:'Local', api_key:'', model:'moondream', enabled:true, base_url:'http://127.0.0.1:11434'};
let reply, revision='boot-a:3';
const invoke = async (command, args) => {
  calls.push([command, args]);
  if(command==='get_provider_probe_config') {
    assert.deepEqual(args, {id:'ollama'});
    return {config: {...config}, revision};
  }
  if(command==='probe_provider') {
    assert.deepEqual(args, {id:'ollama'});
    return reply.value; // Legacy string result, no revision argument.
  }
  assert.equal(command, 'probe_provider_at_revision');
  assert.deepEqual(args, {id:'ollama', expectedRevision:revision});
  if (reply.error) throw reply.error;
  const result={revision:reply.wrongRevision??revision,response:reply.value};
  if(reply.changeRevision)revision=reply.changeRevision;
  return result;
};
const load = name => {
  const source = fs.readFileSync(path.join(__dirname, '../src/lib', name+'.ts'), 'utf8');
  const js = ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const module = {exports:{}};
  new Function('exports','require','module',js)(module.exports, id => {
    if (id === '@tauri-apps/api/core') return {invoke};
    if (id === '@tauri-apps/api/event') return {listen(){}, emit(){}};
    throw new Error('Unexpected import: '+id);
  }, module);
  return module.exports;
};
(async () => {
  global.window = {__TAURI_INTERNALS__: {}};
  const {api, IS_TAURI} = load('ipc');
  assert.equal(IS_TAURI, true);
  const {createProviderChecks} = load('providerReadiness');
  const checks = createProviderChecks({current:()=>({...config}), saved:api.getProviderProbeConfig, flush:async()=>{}, probe:api.probeProviderAtRevision});
  assert.equal(checks.state(config).stage, 'saved');
  for (const failure of [
    {value:'Ollama is running, but moondream is not pulled. Available: moondream2:latest'},
    {value:'Ollama is running, but no models are pulled yet. Try: ollama pull moondream'},
    {error:'AI connection changed before checking. Try again.'},
    {error:'AI connection changed before returning its check. Try again.'}
  ]) {
    reply = failure;
    assert.equal((await checks.check('ollama')).ok, false);
    assert.equal(checks.state(config).stage, 'needs_attention');
  }
  reply = {value:'ok - moondream is ready'};
  const evidence = await checks.check('ollama');
  assert.equal(evidence.ok, true);
  assert.equal(checks.state(config).stage, 'ready');
  assert.equal(checks.isCurrentReceipt('ollama', evidence), true);
  assert.equal(await checks.verifyCurrentReceipt('ollama',evidence),true);
  reply = {value:'ok - moondream is ready',wrongRevision:'boot-a:1'};
  assert.equal((await checks.check('ollama')).ok,false,'Response must match exact requested revision');
  assert.equal(checks.state(config).stage,'saved');
  reply = {value:'ok - moondream is ready',changeRevision:'boot-a:4'};
  assert.equal((await checks.check('ollama')).ok,false,'A revision changed after transport response');
  assert.equal(checks.state(config).stage,'saved');
  reply={value:'ok - moondream is ready'};
  const latest=await checks.check('ollama');
  assert.equal(latest.ok,true);
  revision='boot-b:4';
  assert.equal(await checks.verifyCurrentReceipt('ollama', latest),false,'New store boot never reuses historical receipt');
  assert.equal(checks.state(config).stage,'saved');
  assert.equal(await api.probeProvider('ollama'),'ok - moondream is ready','Legacy IPC shape unchanged');
  console.log('Smart Connect IPC: actual adapter verifies legacy and revision-bound mock transport, exact model readiness, stale/error/boot/receipt rejection ('+calls.length+' mock IPC calls).');
})().catch(error => {console.error(error); process.exitCode=1});
