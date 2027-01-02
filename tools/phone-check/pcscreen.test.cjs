// The PC's screen answer and what the status line may claim about it.
// `{ok:true, text:"…"}` is words, not proof: only the PC's own capture receipt
// in `screen.captured` may turn "requested" into "captured". Runs the page's
// own viaPc, statusLines and aiStatus with a stubbed PC — no network, no PC.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(root, 'docs/app/index.html'), 'utf8');

const pcFrom = html.indexOf('  async function viaPc(said, out, opts = {}) {');
const pcTo = html.indexOf('  // ------------------------------------------------------------ attachments');
const linesFrom = html.indexOf('  function statusLines(m) {');
const linesTo = html.indexOf('  // ---- end what answered ----');
assert.ok(pcFrom > 0 && pcTo > pcFrom, 'the PC answer must be in the page');
assert.ok(linesFrom > pcFrom && linesTo > linesFrom, 'the status line must be in the page');

const ctx = vm.createContext({ console });
vm.runInContext(`
let answer = { ok: true, text: "" };
let failure = null;
const asked = [];
const bubbles = [];
let answerGate = null; const askPc = async (t) => { asked.push(t); if (failure) throw failure; if (answerGate) await answerGate; return answer; };
const bubble = (who, text, opts = {}) => { bubbles.push({ who, text, opts }); return {}; };
const document = { createElement: (tag) => ({ tag, className: "", textContent: "", children: [], appendChild(c) { this.children.push(c); } }) };
const el = (tag, cls, txt) => ({ tag, cls, textContent: txt ?? "" });
// For the sign-in chip: the Remote it opens, the composer, and any re-send.
let remoteOpts = null;
let remoteLink = null;
const window = { IzukiRemote: { open: (pc, opts) => { remoteLink = pc; remoteOpts = opts; } } };
let pc = "http://pc.test/"; let pairing = "pass-a";
const pcKey = (link) => String(link || "").replace(/\\/+$/, "");
const store = { get: (k, d) => d, set() {} };
const pcPass = () => pairing;
const savePcPass = (p, link) => { if (pcKey(pc) === pcKey(link)) pairing = p; };
const resent = [];
const ask = (t, audio, origin) => resent.push({ t, origin });
const text = { value: "", style: {}, focused: false, events: [], dispatchEvent(e) { this.events.push(e.type); }, focus() { this.focused = true; } };
class Event { constructor(type) { this.type = type; } }
let status = "";
const setStatus = (s) => { status = s; };
`, ctx);
vm.runInContext(
  html.slice(pcFrom, pcTo) + html.slice(linesFrom, linesTo) + `
globalThis.PC = {
  run: viaPc,
  lines: statusLines,
  tag: (m) => { const box = aiStatus(m); return box ? box.children[0].textContent : ""; },
  say: (v) => { answer = v; },
  fail: (kind) => { failure = new Error(kind); },
  asked: () => asked,
  bubbles: () => bubbles,
  last: () => bubbles[bubbles.length - 1],
  reset: () => { answer = { ok: true, text: "" }; failure = null; asked.length = 0; bubbles.length = 0; },
  signedIn: (said) => { const before = asked.length; signInChip(said).onclick(); remoteOpts.signIn(); return { resent, text, status, toPc: asked.slice(before) }; },
  switchPc: (link, pass) => { pc = link; pairing = pass; },
  remote: () => ({ link: remoteLink, opts: remoteOpts }),
  clearRemote: () => { remoteLink = null; remoteOpts = null; },
  chip: (said) => signInChip(said),
  draft: () => text.value,
  draftOrigin: () => draftResumeOrigin(text.value),
  delay: () => { let finish; answerGate = new Promise((r) => { finish = r; }); return () => { finish(); answerGate = null; }; },
};
`,
  ctx,
);
const PC = ctx.PC;

// Run the real form submit and queue drain, with no app, device or network.
const formFrom = html.indexOf('  $("form").addEventListener("submit", (e) => {');
const formTo = html.indexOf("\n  });", formFrom) + "\n  });".length;
const queueFrom = html.indexOf("  async function sendWaiting() {");
const queueTo = html.indexOf("  const refreshSend = ", queueFrom);
const pressFrom = html.indexOf("  // ---- what a press of the send button means");
const pressTo = html.indexOf("  // ---- end what a press of the send button means ----");
assert.ok(formFrom > 0 && formTo > formFrom && queueFrom > 0 && queueTo > queueFrom && pressFrom > 0 && pressTo > pressFrom);
vm.runInContext("\nlet busy = true, draining = false, waiting = [], attached = [], turnSource;\nlet submit;\nconst $ = (id) => ({ addEventListener: (name, cb) => { submit = cb; } });\nconst showQueued = () => {}, showAttached = () => {}, refreshSend = () => {};\nconst endRequest = () => {};\n" + html.slice(pressFrom, pressTo) + html.slice(queueFrom, queueTo) + html.slice(formFrom, formTo) + "\nPC.queueDraft = () => { busy = true; submit({ preventDefault() {} }); };\nPC.drainDraft = async () => { busy = false; await sendWaiting(); return resent.at(-1); };\n", ctx);

let checks = 0;
function check(cond, msg) {
  checks += 1;
  assert.ok(cond, msg);
}

// The working bubble viaPc replaces.
const working = () => ({ removed: false, remove() { this.removed = true; } });
// The status record the page builds for a PC answer.
const meta = () => ({ provider: 'Izuki on your PC', search: { offered: false, queries: [], found: 0, used: false, why: '' } });
const linesOf = (m) => PC.lines(m).join(' ');

(async () => {
  // 1. The PC says it captured its screen: that, and only that, is "captured".
  PC.reset();
  let m = meta();
  PC.say({ ok: true, text: 'Your screen shows the README open in VS Code.', screen: { device: 'pc', captured: true } });
  let out = working();
  let got = await PC.run('Look at your own PC screen and answer this: what is this?', out, { meta: m, screen: true });
  check(got === 'Your screen shows the README open in VS Code.', 'the PC answer is the reply');
  check(out.removed, 'the working bubble is replaced');
  check(m.screen && m.screen.device === 'pc', 'the status names the PC as the screen');
  check(m.screen.captured === true, 'a capture receipt is recorded as captured');
  check(m.screen.reported === true, 'a PC that sent a receipt is marked as reporting');
  check(/PC screen captured on your PC/.test(linesOf(m)), 'the status says the PC captured its screen');
  check(!/Screen read/.test(linesOf(m)), 'the phone never says it read the PC screen');
  check(!/PC screen read/i.test(linesOf(m)), 'never "PC screen read"');
  check(/PC screen captured/.test(PC.tag(m)), 'the summary tag says captured');
  check(PC.last().opts.meta === m, 'the bubble carries the same status record');
  check(/^Look at your own PC screen/.test(PC.asked().pop()), 'the PC is asked about its own screen');

  // 2. An empty answer: nothing happened, nothing was seen, no status claim.
  PC.reset();
  m = meta();
  PC.say({ ok: true, text: '   ', screen: { device: 'pc', captured: true } });
  out = working();
  got = await PC.run('Look at your own PC screen and answer this: what is this?', out, {
    empty: "Your PC answered with nothing about its screen, so I haven't seen it.",
    meta: m,
    screen: true,
  });
  check(/haven't seen it/.test(got), 'an empty answer says nothing was seen');
  check(!/Done/.test(got), 'an empty answer is never "Done."');
  check(PC.last().opts.error === true, 'an empty answer is an error bubble, not a reply');
  check(m.screen === undefined, 'an empty answer makes no screen claim at all');
  check(!/screen/i.test(linesOf(m)), 'an empty answer adds no screen line');

  // 3. A PC this network can't reach: said plainly, and no screen claim.
  PC.reset();
  m = meta();
  PC.fail('unreachable');
  out = working();
  got = await PC.run('Look at your own PC screen and answer this: what is this?', out, { meta: m, screen: true });
  check(/can't reach your PC/.test(got), 'an unreachable PC is named as such');
  check(/mobile data/.test(got), 'it says what to try');
  check(out.removed, 'the working bubble is replaced when the PC is away');
  check(m.screen === undefined, 'a PC that was never reached makes no screen claim');

  // A stop stays a stop: it is not dressed up as the PC being away.
  PC.reset();
  PC.fail('stopped');
  let threw = '';
  try { await PC.run('Look at your own PC screen and answer this: what is this?', working(), { meta: meta(), screen: true }); } catch (e) { threw = e.message; }
  check(threw === 'stopped', 'a stop is passed on, not swallowed');
  check(PC.bubbles().length === 0, 'a stop leaves no reply bubble behind');

  // 4. Permission refused on the PC: it answers why, and nothing was captured.
  PC.reset();
  m = meta();
  PC.say({
    ok: true,
    text: 'That needs your PC, and doing things on it from your phone is switched off (Izuki → Settings → Phone).',
    screen: { device: 'pc', captured: false },
  });
  got = await PC.run('Look at your own PC screen and answer this: what is this?', working(), { meta: m, screen: true });
  check(/switched off/.test(got), "the PC's own refusal is the reply");
  check(m.screen.captured === false, 'a refusal is not a capture');
  check(/requested, not verified/.test(linesOf(m)), 'a refusal is labelled requested, not verified');
  check(/without capturing/.test(linesOf(m)), 'it says the PC did not capture its screen');
  check(/PC screen not verified/.test(PC.tag(m)), 'the summary tag says not verified');
  check(!/Screen read/.test(linesOf(m)) && !/PC screen read/i.test(linesOf(m)), 'a refusal never claims a look');

  // 5. Missing evidence: words came back, but no receipt — unverified.
  PC.reset();
  m = meta();
  PC.say({ ok: true, text: 'Done.' });
  got = await PC.run('Look at your own PC screen and answer this: what is this?', working(), { meta: m, screen: true });
  check(got === 'Done.', 'a plain answer is still shown as given');
  check(m.screen.reported === false, 'no receipt means nothing was reported');
  check(m.screen.captured === false, 'no receipt is never read as a capture');
  check(/requested, not verified/.test(linesOf(m)), 'missing evidence reads as requested, not verified');
  check(/this PC's version can't say/.test(linesOf(m)), 'an older PC is named as unable to say');
  check(!/Screen read/.test(linesOf(m)), 'missing evidence is not called a read');

  // 6. An older PC that sends no `screen` field at all: still honest, no crash.
  PC.reset();
  m = meta();
  PC.say({ ok: true, text: 'It is open.', links: [['GitHub', 'https://github.com/login']] });
  got = await PC.run('Look at your own PC screen and answer this: what is this?', working(), { meta: m, screen: true });
  check(got === 'It is open.', "an older PC's answer is used as-is");
  check(PC.last().opts.chips.length === 1, 'its Connect chip still appears');
  check(m.screen.captured === false, 'an older PC cannot be called captured');
  // A null receipt is treated the same as none.
  PC.reset();
  m = meta();
  PC.say({ ok: true, text: 'It is open.', screen: null });
  got = await PC.run('Look at your own PC screen and answer this: what is this?', working(), { meta: m, screen: true });
  check(m.screen.reported === false, 'a null receipt is not a report');
  check(m.screen.captured === false, 'a null receipt is not a capture');
  check(/requested, not verified/.test(linesOf(m)), 'a null receipt is labelled not verified');

  // A PC answer that isn't about the screen makes no screen claim, even when
  // the PC happened to capture something while it worked.
  PC.reset();
  m = meta();
  PC.say({ ok: true, text: 'Opened Discord.', screen: { device: 'pc', captured: true } });
  got = await PC.run('Open Discord', working(), { meta: m });
  check(got === 'Opened Discord.', 'a non-screen PC task still answers');
  check(m.screen === undefined, 'a non-screen task records no screen');

  // The phone's own screen is unchanged: it is the one thing the phone really reads.
  check(/Screen read: this phone's screen/.test(linesOf({ provider: 'x', screen: { device: 'phone', detail: 'text and a picture' } })), "the phone's own screen still reads as read");
  check(/this screen/.test(PC.tag({ provider: 'x', screen: { device: 'phone', detail: '' } })), 'the phone tag is unchanged');

  // Signed in from the phone: the job is never replayed on its own.
  const after = PC.signedIn('open the school portal and get my form');
  check(after.resent.length === 0, 'signing in never re-sends the task by itself');
  check(after.toPc.length === 0, 'nor sends it straight to the PC');
  check(after.text.value === "I've signed in on my PC. Continue: open the school portal and get my form", 'the request waits in the box');
  check(after.text.focused && after.text.events.includes('input'), 'the box is focused and sized for it');
  check(/tap Send/.test(after.status), 'the status says to send it yourself');

  // An old sign-in chip must not open a different PC, even with a valid pass there.
  PC.switchPc('http://pc-a.test/', 'pass-a'); PC.clearRemote(); PC.reset();
  PC.say({ text: 'Sign in first.', sign_in: true });
  await PC.run('open portal on A', working());
  const oldChip = PC.last().opts.chips[0];
  PC.switchPc('http://pc-b.test/', 'pass-b'); oldChip.onclick();
  check(PC.remote().link === null, 'an old A chip cannot open B');
  PC.switchPc('http://pc-a.test/', 'replaced-pass'); oldChip.onclick();
  check(PC.remote().link === null, 'an old chip cannot silently use a replacement pairing');
  PC.switchPc('http://pc-a.test/', 'pass-a'); oldChip.onclick();
  check(PC.remote().link === 'http://pc-a.test/', 'it still opens the original PC and pairing');
  const originalDraft = PC.draft(); const finishSignIn = PC.remote().opts.signIn;
  PC.switchPc('http://pc-b.test/', 'pass-b'); finishSignIn();
  check(PC.draft() === originalDraft, 'a callback after a PC switch cannot create a continuation');

  // If the answer itself is late, don't offer A's sign-in on B.
  PC.switchPc('http://pc-a.test/', 'pass-a'); PC.reset(); PC.say({ text: 'Sign in first.', sign_in: true });
  const finishAnswer = PC.delay(); const inFlight = PC.run('open portal on A', working());
  PC.switchPc('http://pc-b.test/', 'pass-b'); finishAnswer(); await inFlight;
  check(!PC.last().opts.chips?.length, 'a late response from A never offers a sign-in on B');

  // A generated continuation draft stays bound to A through its eventual send.
  PC.switchPc('http://pc-a.test/', 'pass-a'); PC.clearRemote(); PC.reset();
  PC.signedIn('open the school portal'); const resumed = PC.draft();
  PC.switchPc('http://pc-b.test/', 'pass-b'); const requests = PC.asked().length;
  await PC.run(resumed, working());
  check(PC.asked().length === requests, 'a continuation drafted for A is never sent to B');
  // A submitted/queued continuation has its own snapshot, even if a new draft is made on B.
  PC.switchPc('http://pc-a.test/', 'pass-a'); PC.signedIn('open the school portal');
  const queuedText = PC.draft(), queuedOrigin = PC.draftOrigin();
  PC.switchPc('http://pc-b.test/', 'pass-b'); PC.signedIn('open the school portal');
  await PC.run(queuedText, working(), { resumeOrigin: queuedOrigin });
  check(PC.asked().length === requests, 'a queued A continuation is not rebound by a newer B draft');
  PC.say({ text: 'Continued.' }); await PC.run(PC.draft(), working(), { resumeOrigin: PC.draftOrigin() });
  check(PC.asked().length === requests + 1, 'B’s own continuation still goes through explicitly');

  // The form physically queues A's draft and the real queue drains it after B creates a new draft.
  PC.switchPc('http://pc-a.test/', 'pass-a'); PC.signedIn('open the school portal'); PC.queueDraft();
  PC.switchPc('http://pc-b.test/', 'pass-b'); PC.signedIn('open the school portal');
  const queued = await PC.drainDraft();
  check(queued.origin.link === 'http://pc-a.test' && queued.origin.pass === 'pass-a', 'actual form and queue keep the original A identity');
  // A freshly authorized pairing for the same link can continue, but not another link.
  PC.switchPc('http://pc-a.test/', ''); PC.clearRemote(); PC.chip('do the task').onclick();
  const pairingFlow = PC.remote().opts;
  pairingFlow.savePass('new-a', 'http://pc-a.test/'); pairingFlow.signIn();
  check(PC.draftOrigin().pass === 'new-a', 'explicit pairing on the original PC stays usable');
  // Execute the real ask entry point, with both PC and phone/storage intent present.
  // A bound sign-in continuation must bypass every local device route.
  const page = html.replace(/\r\n/g, '\n');
  const askStart = page.indexOf('  async function ask(said, audio, resumeOrigin = null) {');
  const askEnd = page.indexOf('  /**\n   * A voice turn on the lock screen', askStart);
  const laneStart = page.indexOf('  function phoneAgentLane(said, lane) {');
  const laneEnd = page.indexOf('\n  // "Do it for me on my PC"', laneStart);
  assert.ok(askStart > 0 && askEnd > askStart && laneStart > 0 && laneEnd > laneStart);
  const routed = [], notices = [];
  const add = (name) => { routed.push(name); };
  const noop = () => {};
  const routeCtx = vm.createContext({
    attached: [], busy: false, turnCtx: null, turnSource: 'typed', waitingForTap: false, talking: false, wakeTurn: false,
    lastAsked: '', lastAskAt: 0, requestEnd: '', requestStart: 0, history: [], turnMeta: { search: {} },
    window: { IzukiDrive: { gate() { add('drive'); return null; } }, IzukiNative: { quickDeviceCommand() { add('quick-device'); return null; } },
      IzukiAgent: { async run() { add('phone-agent'); return { text:'wrong phone route' }; } } },
    agentBusy: false, agentStep: '', agentThink: noop, agentSees: noop, agentReady: () => true, syncNativeOrb: noop,
    samePc: (o) => o.link === 'pc-a' && o.pass === 'pass-a', pc: 'pc-a', pcAway: 0,
    pcTarget: () => true, phoneTarget: () => true, wantsPhoneJob: () => true, wantsReminder: () => false, wantsWebRead: () => false,
    wantsAccount: () => false, wantsPcStyle: () => false, wantsScreenHelp: () => false, wantsAnswer: () => false,
    turnOpen: () => true, turnStart: noop, turnMark: noop, continuesPrevious: () => false, ready: () => true,
    wantsClear: () => false, cancelAsk: () => null, wantsBrief: () => false,
    refreshSend: noop, setOrb: noop, setStatus: noop, newTurnMeta: noop, stage: noop, note: noop,
    bubble: (who, words) => { notices.push([who, words]); return { remove: noop }; },
    geminiPart: noop, beginRequest: noop, extendRequest: noop, finishRequest: noop, replyTools: noop,
    saveAll: noop, answered: noop, speak: noop, endedSay: (e) => String(e.message || e),
    chatBefore: () => [], viaPc: async (said, out, opts) => { routed.push(['pc', said, opts.resumeOrigin]); return 'original PC answer'; },
  });
  vm.runInContext(page.slice(laneStart, laneEnd) + '\n' + page.slice(askStart, askEnd) + '\nthis.askBound = ask;', routeCtx);
  const mixed = "I've signed in on my PC. Continue: check storage on my phone and on my PC";
  const origin = { link: 'pc-a', pass: 'pass-a' };
  await routeCtx.askBound(mixed, undefined, origin);
  check(routed.length === 1 && routed[0][0] === 'pc' && routed[0][2] === origin, 'bound mixed-target continuation runs only on its originating PC');
  check(notices.every((n) => !String(n[1]).includes('wrong phone route')), 'no phone response is presented for the bound continuation');
  routed.length = 0; notices.length = 0;
  await routeCtx.askBound(mixed, undefined, {link:'pc-b', pass:'pass-b'});
  check(routed.length === 0 && notices.some((n) => /original PC/.test(n[1])), 'stale origin is rejected before device or PC dispatch');
  routeCtx.turnCtx = { locked: true }; notices.length = 0;
  await routeCtx.askBound(mixed, undefined, origin);
  check(routed.length === 0 && notices.some((n) => /unlock|locked/i.test(n[1])), 'a bound continuation is refused on lock screen');
  console.log('pcscreen: ' + checks + ' checks passed');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
