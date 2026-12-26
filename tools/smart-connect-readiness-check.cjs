// The actual Smart Connect setup helpers with fake settings/IPC. Nothing
// contacts a provider, opens a browser, reads a real key or saves real settings.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const React = require('react');
const {renderToStaticMarkup} = require('react-dom/server');
const root = path.resolve(__dirname, '..');
const provider = (id, overrides={}) => ({
  id, label:id, api_key:'fixture-key', model:'fixture-model',
  enabled:true, base_url:'https://fixture.invalid', ...overrides,
});
const base = () => ({
  active_provider:'gemini', brain_mode:'auto', linked_devices:[],
  providers:[provider('gemini'),provider('groq',{api_key:'',enabled:false}),
    provider('meta'),provider('ollama',{api_key:'',base_url:'http://127.0.0.1:11434'}),
    provider('openai',{enabled:false})], groq_api_key:'',composio_api_key:'',telegram_token:'',
});
const copy = value => JSON.parse(JSON.stringify(value));
function fixture() {
  let settings=base(), saved=copy(settings), responses=new Map(), probes=[], probedKeys=[];
  let listeners=new Set(), state, flushHook, flushCount=0, epoch=0, beforeAdmission, afterResponse;
  const patchSettings=patch=>{
    const before=state;
    settings={...settings,...patch};
    state={...state,settings};
    for(const notify of listeners)notify(state,before);
  };
  state={settings,patchSettings,flushSettings:async()=>{
    flushCount++;
    if(flushHook)await flushHook(flushCount);
    if(JSON.stringify(saved.providers)!==JSON.stringify(settings.providers))epoch++; saved=copy(settings);
  }};
  const store=Object.assign(selector=>selector(state),{
    getState:()=>state,subscribe:fn=>{listeners.add(fn);return()=>listeners.delete(fn)},
  });
  const api={
    getSettings:async()=>copy(saved),
    getProviderProbeConfig:async id=>({config:copy(saved.providers.find(p=>p.id===id)),revision:`fixture-boot:${epoch}`}),
    probeProviderAtRevision:async (id, revision)=>{
      if(beforeAdmission)await beforeAdmission();
      if(revision!==`fixture-boot:${epoch}`)throw 'stale before admission';
      const value=await api.probeProvider(id);
      const response={revision,response:value};
      if(afterResponse)await afterResponse();
      return response;
    },
    probeProvider:async id=>{
      probes.push(id);
      probedKeys.push(saved.providers.find(p=>p.id===id)?.api_key);
      const r=responses.get(id);
      if(typeof r==='function')return await r();
      if(r instanceof Error)throw r;
      return r??'ok - key accepted, using fixture-model';
    },
  };
  const modules=new Map();
  const load=name=>{
    if(modules.has(name))return modules.get(name).exports;
    const source=fs.readFileSync(path.join(root,'src/lib',name+'.ts'),'utf8');
    const js=ts.transpileModule(source,{compilerOptions:{
      module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,
    }}).outputText;
    const module={exports:{}};
    modules.set(name,module);
    new Function('exports','require','module',js)(module.exports,id=>{
      if(id==='./ipc')return {api,IS_TAURI:false};
      if(id==='./store')return {useIzuki:store};
      if(id==='./providerReadiness')return load('providerReadiness');
      throw Error('Unexpected import '+id);
    },module);
    return module.exports;
  };
  const setProvider=(id,changes)=>patchSettings({providers:settings.providers.map(p=>p.id===id?{...p,...changes}:p)});
  const setSavedProvider=(id,changes)=>{saved.providers=saved.providers.map(p=>p.id===id?{...p,...changes}:p);epoch++};
  return {setup:load('setup'),store,api,probes,probedKeys,responses,setProvider,setSavedProvider,
    unsaved:()=>copy(settings),saved:()=>copy(saved),onFlush:fn=>{flushHook=fn},flushCount:()=>flushCount, beforeAdmission:fn=>{beforeAdmission=fn}, afterResponse:fn=>{afterResponse=fn}};
}
// Render the actual Smart Connect JSX with the same synthetic store and
// helpers. No effects run during SSR, so this is label/layout wiring evidence,
// not a live browser interaction or a provider test.
function renderGuide(f) {
  const component=fs.readFileSync(path.join(root,'src/components/SetupGuide.tsx'),'utf8');
  const js=ts.transpileModule(component,{compilerOptions:{
    module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,
  }}).outputText;
  const module={exports:{}};
  new Function('exports','require','module',js)(module.exports,id=>{
    if(id==='react'||id==='react/jsx-runtime'||id==='lucide-react')return require(id);
    if(id==='motion/react')return {motion:{div:({initial,animate,exit,children,...props})=>React.createElement('div',props,children)}};
    if(id==='./ui')return {cx:(...parts)=>parts.filter(Boolean).join(' ')};
    if(id==='../lib/store')return {useIzuki:f.store};
    if(id==='../lib/setup')return f.setup;
    if(id==='../lib/ipc')return {api:f.api};
    if(id==='./OfflineAiCard')return {OfflineAiCard:()=>React.createElement('div',{},'Offline setup')};
    throw Error('Unexpected UI import '+id);
  },module);
  return renderToStaticMarkup(React.createElement(module.exports.SetupGuide,{onClose(){}}));
}
global.window={dispatchEvent(){}};
global.CustomEvent=class {};
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}};
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
  // RED against baseline: copying an invalid Groq key asserted success and
  // never even called the existing provider connection check.
  let f=fixture();
  f.responses.set('groq',new Error('sensitive error must not become UI text'));
  const bad=await f.setup.applyKey({kind:'groq',key:'fixture-groq-key',label:'Groq'});
  assert.deepEqual(f.probes,['groq'],'Groq key copying must probe the saved provider');
  assert.equal(bad.ok,false,'Rejected Groq connection must not say Ready');
  assert(!bad.text.includes('sensitive error'),'Probe diagnostics must not echo secrets');
  assert.equal(f.saved().groq_api_key,'fixture-groq-key','Groq voice key saved as before');
  assert.equal(f.setup.providerConnectionState(f.unsaved().providers.find(p=>p.id==='groq')).stage,'needs_attention');
  f=fixture();
  f.setProvider('gemini',{enabled:false});
  f.responses.set('groq',new Error('rejected'));
  await f.setup.applyKey({kind:'groq',key:'fixture-groq-key',label:'Groq'});
  assert.equal(f.saved().active_provider,'gemini','Invalid new key must not become selected AI');
  f.responses.set('groq','ok - key accepted, using fixture-model');
  const good=await f.setup.applyKey({kind:'groq',key:'fixture-groq-key',label:'Groq'});
  assert.equal(good.ok,true);
  assert.equal(f.saved().active_provider,'groq','Only a checked connection fills missing selected AI');
  assert.match(good.text,/Voice and hearing have not been tested/);

  // Existing saved config is not connection evidence. Disabled/retired
  // providers cannot inflate the checked count or trigger bulk probes.
  f=fixture();
  const state=id=>f.setup.providerConnectionState(f.unsaved().providers.find(p=>p.id===id));
  assert.equal(state('gemini').stage,'saved');
  const savedMarkup=renderGuide(f);
  assert.match(savedMarkup,/0 of 2 checked/);
  assert.match(savedMarkup,/Connection not checked this session/);
  assert.match(savedMarkup,/Check connections/);
  assert(!savedMarkup.includes('fixture-key'),'No key in rendered Smart Connect');
  assert.deepEqual(f.probes,[],'Rendering saved status must not invoke provider checks');
  assert.equal(f.setup.verifiedProviderCount(f.unsaved()),0);
  f.responses.set('ollama','ok - Ollama is running, but no models are pulled yet. Try: ollama pull moondream');
  await f.setup.checkConfiguredConnections();
  assert.deepEqual(f.probes,['gemini','ollama']);
  assert.equal(state('gemini').stage,'ready');
  assert.equal(state('ollama').stage,'needs_attention');
  assert.equal(f.setup.verifiedProviderCount(f.unsaved()),1);
  const checkedMarkup=renderGuide(f);
  assert.match(checkedMarkup,/1 of 2 checked/);
  assert.match(checkedMarkup,/Connection checked/);
  assert.match(checkedMarkup,/Needs attention/);
  assert.match(checkedMarkup,/not an AI reply or future availability/);
  assert(!checkedMarkup.includes('fixture-key'),'No key rendered after verification');
  f.responses.set('ollama','ok - fixture-model is ready');
  await f.setup.checkProviderConnection('ollama');
  assert.equal(state('ollama').stage,'ready');
  assert.equal(f.setup.verifiedProviderCount(f.unsaved()),2);
  f.setProvider('gemini',{enabled:false});
  assert.equal(f.setup.verifiedProviderCount(f.unsaved()),1);
  assert.equal(f.setup.brainReady(f.unsaved()),false,'Disabled selected provider is not configured for use');

  // Concurrent checks share one request. Exact config edits, including
  // an A-to-B-to-A edit, invalidate the outstanding result.
  f=fixture();
  const held=deferred();
  f.responses.set('gemini',()=>held.promise);
  const first=f.setup.checkProviderConnection('gemini');
  const second=f.setup.checkProviderConnection('gemini');
  await tick();
  assert.equal(state('gemini').stage,'checking');
  assert.match(renderGuide(f),/Checking connections/);
  assert.deepEqual(f.probes,['gemini'],'Do not issue duplicate provider calls');
  f.setProvider('gemini',{api_key:'fixture-replacement'});
  f.setProvider('gemini',{api_key:'fixture-key'});
  held.resolve('ok - key accepted, using fixture-model');
  assert.equal((await first).ok,false,'Stale result must not verify a replaced config');
  assert.equal((await second).ok,false);
  assert.equal(state('gemini').stage,'saved');
  f.responses.set('gemini','ok - key accepted, using fixture-model');
  await f.setup.checkProviderConnection('gemini');
  assert.equal(state('gemini').stage,'ready');
  f.setProvider('gemini',{model:'other-model'});
  assert.equal(state('gemini').stage,'saved');

  // Unknown success strings and backend config changes cannot be green.
  f=fixture();
  f.responses.set('gemini','ok - an unrelated status');
  assert.equal((await f.setup.checkProviderConnection('gemini')).ok,false);
  f.responses.set('gemini',()=>{
    f.setSavedProvider('gemini',{api_key:'fixture-other-key'});
    return 'ok - key accepted, using fixture-model';
  });
  assert.equal((await f.setup.checkProviderConnection('gemini')).ok,false,'Saved config changed during check');
  assert.equal(state('gemini').stage,'saved');
  f.store.getState().patchSettings({providers:[...f.unsaved().providers,
    provider('custom',{api_key:'',base_url:'http://127.fixture.invalid'})]});
  assert(!f.setup.configuredProviderCandidates(f.unsaved()).some(p=>p.id==='custom'),'A remote 127.* hostname is not a keyless local connection');

  // A bulk check should not silently send the subsequently edited key/address/model.
  f=fixture();
  const queued=deferred();
  f.responses.set('gemini',()=>queued.promise);
  const all=f.setup.checkConfiguredConnections();
  await tick();
  f.setProvider('ollama',{model:'different-model'});
  queued.resolve('ok - key accepted, using fixture-model');
  await all;
  assert.deepEqual(f.probes,['gemini'],'Changed queued candidate waits for another explicit check');

  // Reviewer control: overlapping paste A and B must not tell A that B's
  // successful probe applied to A. Only the latest exact key can succeed.
  f=fixture();
  const [pasteA,pasteB]=await Promise.all([
    f.setup.applyKey({kind:'groq',key:'fixture-A',label:'Groq'}),
    f.setup.applyKey({kind:'groq',key:'fixture-B',label:'Groq'}),
  ]);
  assert.deepEqual(f.probedKeys,['fixture-B'],'Only the final saved key was actually probed');
  assert.equal(pasteA.ok,false,'Superseded A must never report B-verified success');
  assert.equal(pasteB.ok,true);

  // Disable while a bulk check has not yet dispatched, or after dispatch:
  // no disabled probe should be sent by the bulk checker or counted.
  f=fixture();
  const beforeDisable=f.setup.checkProviderConnection('gemini');
  f.setProvider('gemini',{enabled:false});
  assert.equal((await beforeDisable).ok,false);
  assert.deepEqual(f.probes,[],'Disabled before dispatch must not make a provider call');
  f=fixture();
  const delayedDisable=deferred();
  f.responses.set('gemini',()=>delayedDisable.promise);
  const inFlight=f.setup.checkProviderConnection('gemini');
  await tick();
  f.setProvider('gemini',{enabled:false});
  delayedDisable.resolve('ok - key accepted, using fixture-model');
  assert.equal((await inFlight).ok,false,'Disable after dispatch invalidates the checked result');
  assert.equal(f.setup.verifiedProviderCount(f.unsaved()),0);

  // Testing a disabled connection is explicit, not permission to select or
  // enable it. No provider-selection side effect may occur from Settings Test.
  f=fixture();
  const manualTest=await f.setup.checkProviderConnection('openai',true);
  assert.equal(manualTest.ok,true);
  assert.equal(f.unsaved().providers.find(p=>p.id==='openai').enabled,false);
  assert.equal(f.unsaved().active_provider,'gemini');
  assert.equal(f.setup.verifiedProviderCount(f.unsaved()),0);

  // A manual selection A->B->A during copied-key checking is newer intent.
  f=fixture();
  f.setProvider('gemini',{enabled:false});
  const heldSelection=deferred();
  f.responses.set('groq',()=>heldSelection.promise);
  const selecting=f.setup.applyKey({kind:'groq',key:'fixture-selection',label:'Groq'});
  await tick();
  f.store.getState().patchSettings({active_provider:'ollama'});
  f.store.getState().patchSettings({active_provider:'gemini'});
  heldSelection.resolve('ok - key accepted, using fixture-model');
  assert.equal((await selecting).ok,true,'Connection itself was checked');
  assert.equal(f.saved().active_provider,'gemini','Newer manual selection must not be overridden');
  assert.equal(f.unsaved().active_provider,'gemini');
  // Reviewer control: the copied key was checked before automatic selection,
  // but a second settings flush is outstanding. Disable/re-enable invalidates
  // that exact check even if the same values return. Neither an unchecked
  // state nor a NEW successful check can serve as the old operation's receipt.
  for(const recheck of [false,true]){
    f=fixture();
    f.setProvider('gemini',{enabled:false});
    const secondFlush=deferred();
    f.onFlush(n=>n===2?secondFlush.promise:Promise.resolve());
    const copying=f.setup.applyKey({kind:'groq',key:'fixture-receipt',label:'Groq'});
    for(let i=0;i<8&&f.flushCount()<2;i++)await tick();
    assert.equal(f.flushCount(),2,'Copy verified and reached second selection flush');
    assert.equal(f.unsaved().active_provider,'groq');
    assert.equal(state('groq').stage,'ready');
    f.setProvider('groq',{enabled:false});
    f.setProvider('groq',{enabled:true});
    assert.equal(state('groq').stage,'saved');
    if(recheck){
      assert.equal((await f.setup.checkProviderConnection('groq')).ok,true);
      assert.equal(state('groq').stage,'ready','New check obtains its own evidence');
    }
    secondFlush.resolve();
    const result=await copying;
    assert.equal(result.ok,false,recheck?'Old copy cannot borrow a newer Ready receipt':'Invalidated check during second flush cannot report historical success');
    assert.equal(state('groq').stage,recheck?'ready':'saved','New evidence is not removed by stale operation');
  }
  // Backend-only ABA while the optional selection save is outstanding must
  // invalidate the old receipt even when the frontend never saw the edit.
  f=fixture();
  f.setProvider('gemini',{enabled:false});
  const selectionFlush=deferred();
  f.onFlush(n=>n===2?selectionFlush.promise:Promise.resolve());
  const copying=f.setup.applyKey({kind:'groq',key:'fixture-background-aba',label:'Groq'});
  for(let i=0;i<12&&f.flushCount()<2;i++)await tick();
  assert.equal(f.flushCount(),2);
  f.setSavedProvider('groq',{api_key:'fixture-replaced'});
  f.setSavedProvider('groq',{api_key:'fixture-background-aba'});
  selectionFlush.resolve();
  assert.equal((await copying).ok,false,'Hidden ABA during selection save invalidates exact receipt');
  assert.equal(state('groq').stage,'saved');

  // Invisible backend ABA before command admission is not a current revision,
  // despite exact saved values at the first and subsequent frontend reads.
  f=fixture();
  const aba=()=>{f.setSavedProvider('gemini',{api_key:'fixture-B'});f.setSavedProvider('gemini',{api_key:'fixture-key'})};
  f.beforeAdmission(aba);
  assert.equal((await f.setup.checkProviderConnection('gemini')).ok,false,'Unseen pre-admission ABA must reject stale expected revision');
  assert.deepEqual(f.probes,[],'Stale revision must dispatch zero provider work');
  f.beforeAdmission(null);
  assert.equal((await f.setup.checkProviderConnection('gemini')).ok,true,'New exact revision may check');
  // Backend completes then config changes and returns before frontend observes.
  f.afterResponse(aba);
  assert.equal((await f.setup.checkProviderConnection('gemini')).ok,false,'Unseen ABA after response must reject old evidence');
  assert.equal(state('gemini').stage,'saved');
  f.afterResponse(null);
  assert.equal((await f.setup.checkProviderConnection('gemini')).ok,true);
  console.log('Smart Connect: actual JSX labels/counts, rejected Groq, local missing model, disabled/retired filtering, dedupe, stale config, overlapping paste, disable, manual selection and exact receipt checks passed.');
})().catch(err=>{console.error(err);process.exitCode=1});