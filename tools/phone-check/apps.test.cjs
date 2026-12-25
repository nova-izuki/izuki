// Tests the phone apps lane (docs/app/apps.js) without a network or a browser:
// the real module is loaded with a fake localStorage, and every rule that
// keeps Izuki honest is checked.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const src = fs.readFileSync(path.join(__dirname, "..", "..", "docs", "app", "apps.js"), "utf8");

// The module closes over window/localStorage/crypto/fetch, so give it a box.
const store = new Map();
const sandbox = {
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  },
  crypto: { randomUUID: () => "11111111-2222-3333-4444-555555555555" },
  fetch: async () => ({ ok: false, status: 0, json: async () => ({}) }),
  console,
  Date,
  JSON,
  Math,
  Map,
  Set,
  Error,
  Promise,
  AbortController,
  setTimeout,
  clearTimeout,
  encodeURIComponent,
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(src, sandbox);

const A = sandbox.window.izukiApps;
const T = A._test;
if (!A || !T) throw new Error("apps.js did not expose window.izukiApps");

let pass = 0;
let fail = 0;
function is(label, got, want) {
  if (got === want) { pass++; console.log("  ok   " + label); }
  else { fail++; console.log(`  FAIL ${label} -> got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`); }
}

console.log("a reply in prose or fenced json still parses:");
is("fenced", T.parseStep('```json\n{"search":"unread email"}\n```').search, "unread email");
is("prose around it", T.parseStep('Sure! {"search":"my calendar"} hope that helps').search, "my calendar");
is("no json", T.parseStep("just talking"), null);
is("an array is not a step", T.parseStep("[1,2,3]"), null);

console.log("apps are recognised from what they said:");
is("inbox", T.askedApp("what's new in my inbox"), "gmail");
is("email", T.askedApp("check my email"), "gmail");
is("calendar", T.askedApp("what's on my calendar"), "googlecalendar");
is("drive", T.askedApp("open my drive"), "googledrive");
is("joke", T.askedApp("tell me a joke"), null);

console.log("only reading can come from a snapshot:");
is("new mail", T.isReadQuestion("what's new in my inbox"), true);
is("how many", T.isReadQuestion("how many emails"), true);
is("send is never cached", T.isReadQuestion("send an email to Sam"), false);
is("delete is never cached", T.isReadQuestion("delete the last email"), false);
is("delete-last trap", T.isReadQuestion("delete the last email"), false);
is("check again means fresh", T.isReadQuestion("check again"), false);
is("refresh means fresh", T.isReadQuestion("refresh my inbox"), false);
is("summarise goes to the brain", T.isReadQuestion("read and summarise for me"), false);

console.log("a repeat read is answered free, and ages out:");
is("nothing cached yet", T.snapAnswer("what's new in my inbox"), null);
T.snapPut("gmail", "1 unread from Sam.");
const a = T.snapAnswer("what's new in my inbox");
is("answers from the cache", /1 unread from Sam/.test(String(a)), true);
is("says how old it is", /just now/.test(String(a)), true);
is("other apps unaffected", T.snapAnswer("what's on my calendar"), null);
is("a send is not served from it", T.snapAnswer("send the last email"), null);

console.log("unconnected apps are spotted from a search:");
is("finds it", T.unconnected({ toolkit_connection_statuses: [{ toolkit: "gmail", has_active_connection: true }, { toolkit: "notion", has_active_connection: false }] }), "notion");
is("all connected", T.unconnected({ toolkit_connection_statuses: [{ toolkit: "gmail", has_active_connection: true }] }), null);
is("empty", T.unconnected({}), null);

console.log("app names read properly:");
is("gmail", T.pretty("gmail"), "Gmail");
is("calendar", T.pretty("googlecalendar"), "Google Calendar");
is("unknown", T.pretty("discord"), "Discord");

console.log("\n" + pass + " passed, " + fail + " failed");
async function integration() {
  A.saveKey("ak_example_test_only");
  let executed = [], calls = 0, toolResult = { data: { messages: [{ subject: "Team update" }] }, error: null };
  sandbox.fetch = async (url, options) => {
    const body = JSON.parse(options.body || "{}");
    if (url.endsWith("/execute")) executed.push(body);
    return { ok: true, json: async () => url.endsWith("/session") ? { session_id: "trs_test" }
      : url.endsWith("/search") ? { results: [{ primary_tool_slugs: ["GMAIL_FETCH_EMAILS"] }], toolkit_connection_statuses: [{ toolkit: "gmail", has_active_connection: true }] }
      : toolResult };
  };
  let answer = await A.ask([{ role: "user", text: "Read my Gmail" }, { role: "model", text: "Which messages?" }, { role: "user", text: "The latest five" }], async (messages) => {
    if (calls++ === 0) {
      is("phone text reaches the apps model", messages.some((m) => m.content === "Read my Gmail"), true);
      is("model history retains assistant role", messages.some((m) => m.role === "assistant" && m.content === "Which messages?"), true);
      return JSON.stringify({ run: { tool: "GMAIL_FETCH_EMAILS", arguments: { max_results: 5 }, account: "ca_selected" } });
    }
    return JSON.stringify({ reply: "Team update is your latest message." });
  });
  is("verified read returns the answer", answer.text.includes("Team update"), true);
  is("selected account reaches Composio", executed[0].account, "ca_selected");

  calls = 0;
  answer = await A.ask([{ role: "user", text: "How many emails from Sam?" }], async () => { calls++; return "I have read 100 emails."; });
  is("another Gmail question does not reuse inbox snapshot", calls, 1);
  is("unverified prose is not displayed as fact", answer.text.includes("100 emails"), false);

  toolResult = { data: { successful: false, error: "Connection expired" } }; calls = 0;
  answer = await A.ask([{ role: "user", content: "Check Gmail again" }], async () => calls++ === 0
    ? JSON.stringify({ run: { tool: "GMAIL_FETCH_EMAILS", arguments: {} } })
    : JSON.stringify({ reply: "Everything was read successfully." }));
  is("HTTP 200 tool failure cannot license a success claim", answer.text.includes("Everything was read"), false);

  for (const v of [{ error: { message: "denied" } }, { data: { success: false } }, {}]) is("failure envelope rejected", !!T.toolError(v), true);
  answer = await A.ask([{ role: "user", text: "Check my Gmail accounts" }], async () => JSON.stringify({ ask: "Work or personal Gmail?" }));
  is("clarification is allowed without fabricating account data", answer.text, "Work or personal Gmail?");
  // Stop can arrive while a missing/expired session is being resolved.
  // Run the actual router via ask(), including the 404 execute retry.
  for (const phase of ["discovery", "execute-retry", "search-retry", "link-retry", "reply-link-retry"]) {
    A.saveKey("ak_example_test_only");
    let cancelled = false, sessions = 0, postsAfterStop = 0, rounds = 0;
    sandbox.fetch = async (url) => {
      if (cancelled) postsAfterStop++;
      if (url.endsWith("/session")) {
        sessions++;
        if (phase === "discovery" || sessions === 2) cancelled = true;
        return { ok: true, json: async () => ({ session_id: "trs_" + sessions }) };
      }
      if ((phase === "execute-retry" && url.endsWith("/execute"))
        || (phase === "search-retry" && url.endsWith("/search") && rounds > 0)
        || (phase.endsWith("link-retry") && url.endsWith("/link"))) {
        return { ok: false, status: 404, json: async () => ({ message: "expired" }) };
      }
      return { ok: true, json: async () => ({ results: [], toolkit_connection_statuses: phase === "reply-link-retry" ? [{ toolkit: "gmail", has_active_connection: false }] : [] }) };
    };
    const result = await A.ask([{ role: "user", text: "Check my apps" }], async () => {
      rounds++;
      return JSON.stringify(phase === "search-retry" ? { search: "Gmail" }
        : phase === "link-retry" ? { connect: "gmail" } : phase === "reply-link-retry" ? { reply: "Your email" }
        : { run: { tool: "GMAIL_FETCH_EMAILS", arguments: {} } });
    }, () => cancelled);
    is(phase + ": no POST starts after Stop during session resolution", postsAfterStop, 0);
    is(phase + ": the request ends stopped", result.stopped, true);
  }
  console.log("waiting for a reply (an email this phone sent):");
  is("address from a name", T.address("Maya Lee <Maya@Example.com>"), "maya@example.com");
  is("no address, no watch", T.address("Maya"), null);
  is("nothing rides into the search", T.address("a@b.com OR from:me"), null);
  store.delete("izuki.replyWaits"); store.delete("izuki.replyChecked");
  is("a draft is not watched", T.watchReply("GMAIL_CREATE_EMAIL_DRAFT", { recipient_email: "maya@example.com" }), false);
  is("a sent email is watched", T.watchReply("GMAIL_SEND_EMAIL", { recipient_email: "maya@example.com", subject: "Table for 12" }, 1700000000000), true);
  is("the search", T.waitQuery({ to: "maya@example.com", sentAt: 1700000000000 }), "from:maya@example.com after:1700000000");
  is("still waiting", T.waitingLine(1700000000000 + 60000), "Still waiting on maya@example.com (“Table for 12”).");
  is("two weeks on, it stops", T.waitingLine(1700000000000 + 15 * 86400000).startsWith("You're not waiting"), true);
  {
    const sent = Date.now() - 3600000;
    store.set("izuki.replyWaits", JSON.stringify([{ to: "maya@example.com", subject: "Table for 12", sentAt: sent }]));
    store.delete("izuki.replyChecked");
    A.saveKey("ak_example_test_only");
    let asked = "";
    sandbox.fetch = async (url, init) => {
      if (url.endsWith("/session")) return { ok: true, json: async () => ({ session_id: "trs_r" }) };
      asked = JSON.parse(init.body).arguments.query;
      return { ok: true, json: async () => ({ data: { messages: [
        { sender: "Maya Lee <maya@example.com>", labelIds: ["INBOX"], preview: { body: "Yes, 7pm works for 12." } },
      ] } }) };
    };
    const came = await A.replies();
    is("it searched for mail from them since the send", asked, `from:maya@example.com after:${Math.floor(sent / 1000)}`);
    is("their answer came", came.length && came[0].who + " | " + came[0].snippet, "Maya Lee | Yes, 7pm works for 12.");
    is("told once: the next look is later", (await A.replies()).length, 0);
    is("the list says they replied", T.waitingLine().startsWith("Replied: Maya Lee (“Table for 12”)."), true);
    is("'any replies?' is answered from the list", (await A.ask([{ role: "user", text: "any replies yet?" }], async () => { throw new Error("no AI needed"); })).text.startsWith("Replied:"), true);
  }
  console.log("nothing is sent without a yes to that exact draft:");
  is("send needs a yes", T.needsYes("GMAIL_SEND_EMAIL"), true);
  is("reading doesn't", T.needsYes("GMAIL_FETCH_EMAILS"), false);
  is("saving a draft doesn't", T.needsYes("GMAIL_CREATE_EMAIL_DRAFT"), false);
  is("starring doesn't", T.needsYes("GMAIL_ADD_LABEL_TO_EMAIL"), false);
  is("trash does", T.needsYes("GMAIL_MOVE_TO_TRASH"), true);
  is("yes", T.saidYes("Yes, send it!"), true);
  is("yes but", T.saidYes("yes but change the time"), false);
  is("a typed address isn't flagged", T.addressNote("GMAIL_SEND_EMAIL", { recipient_email: "Maya <maya@example.com>" }, [{ role: "user", content: "email maya@example.com" }]), "");
  is("a picked one is", T.addressNote("GMAIL_SEND_EMAIL", { recipient_email: "a@example.com" }, [{ role: "user", content: "email maya@example.com" }]).startsWith("Check the address: you didn't type a@example.com"), true);
  {
    store.delete("izuki.replyWaits");
    A.saveKey("ak_example_test_only");
    let executed = 0;
    sandbox.fetch = async (url) => {
      if (url.endsWith("/session")) return { ok: true, json: async () => ({ session_id: "trs_g" }) };
      if (url.endsWith("/execute")) executed++;
      return { ok: true, json: async () => ({ data: { id: "m1" }, successful: true }) };
    };
    const run = { run: { tool: "GMAIL_SEND_EMAIL", arguments: { recipient_email: "maya@example.com", subject: "Late", body: "Running 10 minutes late." } } };
    const said = [{ role: "user", text: "email maya@example.com that I'm running 10 minutes late" }];
    const first = await A.ask(said, async () => JSON.stringify(run));
    is("first time: the draft, nothing sent", executed, 0);
    is("the draft shows who and what", first.text.includes("To: maya@example.com") && first.text.includes("Running 10 minutes late.") && first.text.includes("?"), true);
    const notYes = await A.ask([...said, { role: "model", text: first.text }, { role: "user", text: "make it 20 minutes" }], async () => JSON.stringify(run));
    is("a change of mind doesn't send", executed, 0);
    const yes = [...said, { role: "model", text: notYes.text }, { role: "user", text: "yes, send it" }];
    let rounds = 0;
    await A.ask(yes, async () => (rounds++ ? JSON.stringify({ reply: "Sent." }) : JSON.stringify(run)));
    is("after a yes to that draft: sent once", executed, 1);
    is("and its answer is watched for", T.waitingLine().includes("maya@example.com"), true);
    const other = { run: { tool: "GMAIL_SEND_EMAIL", arguments: { recipient_email: "maya@example.com", subject: "Late", body: "Something else." } } };
    await A.ask([...yes, { role: "model", text: "Sent." }, { role: "user", text: "yes" }], async () => JSON.stringify(other));
    is("a yes never sends a draft it wasn't shown", executed, 1);
  }
  console.log("a yes is only a yes, and only to the draft just shown:");
  for (const y of ["yes", "Yes please", "Go ahead", "yes, send it!", "please do", "ok send it now", "yes, thank you", "send it right away", "ok go ahead", "sure, do it", "looks good, send it"]) is("yes: " + y, T.saidYes(y), true);
  for (const n of ["send me the draft again first", "send, show me the draft first", "ok don\u2019t send it", "sure, wait, let me check", "yes but shorter", "it", "hold on", "do you send it?", "do you send it", "go away", "right", "oké, send it", "go right away", "go", "ok thanks", "great, thanks", "ok"]) is("not a yes: " + n, T.saidYes(n), false);
  is("labelling into Trash asks", T.needsYes("GMAIL_MODIFY_LABELS", { add_label_ids: ["TRASH"] }), true);
  is("a full stop after a typed address", T.addressNote("GMAIL_SEND_EMAIL", { recipient_email: "maya@example.com" }, [{ role: "user", content: "email maya@example.com." }]), "");
  {
    const d = T.draftOf("GMAIL_SEND_EMAIL", { recipient_email: "maya@example.com", cc: ["boss@example.com"], bcc: "x@example.com", subject: "Hi", body: "B".repeat(1500), is_html: true }, "ca_work");
    is("a change that empties a field says so", T.draftOf("NOTION_UPDATE_PAGE", { page_id: "p1", title: "Plan", description: "" }).includes("description: (set to empty)"), true);
    is("an update named after a post still shows what it empties", T.draftOf("WORDPRESS_UPDATE_POST", { post_id: 7, excerpt: "" }).includes("excerpt: (set to empty)"), true);
    is("a send's empty Cc isn't listed", T.draftOf("GMAIL_SEND_EMAIL", { recipient_email: "a@example.com", body: "B", cc: [] }).includes("cc:"), false);
    is("the draft shows everything a yes would send", d.includes("From: ca_work") && d.includes("Cc: boss@example.com") && d.includes("Bcc: x@example.com") && d.includes("is_html: true") && d.includes("B".repeat(1500)), true);
  }
  {
    store.delete("izuki.replyWaits");
    A.saveKey("ak_example_test_only");
    const ran = [];
    sandbox.fetch = async (url, init) => {
      if (url.endsWith("/session")) return { ok: true, json: async () => ({ session_id: "trs_b" }) };
      if (url.endsWith("/execute")) ran.push(JSON.parse(init.body));
      return { ok: true, json: async () => ({ data: { id: "m2" }, successful: true }) };
    };
    const send = { run: { tool: "GMAIL_SEND_EMAIL", account: "ca_work", arguments: { recipient_email: "sam@example.com", subject: "Invite", body: "Coming?" } } };
    const said = [{ role: "user", text: "email sam@example.com about the invite" }];
    const draft = (await A.ask(said, async () => JSON.stringify(send))).text;
    const newer = [...said, { role: "model", text: draft }, { role: "user", text: "actually what time is it?" }, { role: "model", text: "It's 3pm. Anything else?" }, { role: "user", text: "yes" }];
    await A.ask(newer, async () => JSON.stringify(send));
    is("a yes to a newer question doesn't run the older draft", ran.length, 0);
    const draft2 = (await A.ask(said, async () => JSON.stringify(send))).text;
    await A.ask([...said, { role: "model", text: draft2 }, { role: "user", text: "yes, send it" }], async () => { throw new Error("the model isn't asked again"); });
    is("the yes runs the stored action, not a rebuilt one", ran.length === 1 && ran[0].arguments.body === "Coming?" && ran[0].account === "ca_work", true);
    is("its watch keeps the sending account", JSON.parse(store.get("izuki.replyWaits"))[0].account, "ca_work");
    const again = (await A.ask(said, async () => JSON.stringify(send))).text;
    is("doing it twice is pointed out", again.startsWith("Heads up: I did this exact thing"), true);
    let modelAsked = false;
    await A.ask([{ role: "user", text: "Email Sam and ask who has replied to the invite" }], async () => { modelAsked = true; return JSON.stringify({ reply: "ok" }); });
    is("a job that mentions replies still goes to the model", modelAsked, true);
    A.forgetReplies();
    is("forget everything forgets the watch list", store.has("izuki.replyWaits"), false);

    // Forget everything while a send is still on its way: its answer doesn't bring the watch back.
    const late = { run: { tool: "GMAIL_SEND_EMAIL", arguments: { recipient_email: "lee@example.com", subject: "Lunch", body: "Free?" } } };
    const askLee = [{ role: "user", text: "email lee@example.com about lunch" }];
    const leeDraft = (await A.ask(askLee, async () => JSON.stringify(late))).text;
    sandbox.fetch = async (url) => {
      if (url.endsWith("/session")) return { ok: true, json: async () => ({ session_id: "trs_c" }) };
      A.forgetReplies();
      return { ok: true, json: async () => ({ data: { id: "m3" }, successful: true }) };
    };
    await A.ask([...askLee, { role: "model", text: leeDraft }, { role: "user", text: "yes" }], async () => { throw new Error("not asked"); });
    is("a send that lands after forget-everything isn't watched", store.has("izuki.replyWaits"), false);

    // One account that can't be searched doesn't stop the others.
    const t0 = Date.now() - 60 * 60 * 1000;
    store.set("izuki.replyWaits", JSON.stringify([{ to: "a@example.com", subject: "A", sentAt: t0, account: "ca_bad" },
      { to: "b@example.com", subject: "B", sentAt: t0, account: "ca_ok" }]));
    store.delete("izuki.replyChecked");
    const searched = [];
    sandbox.fetch = async (url, init) => {
      if (url.endsWith("/session")) return { ok: true, json: async () => ({ session_id: "trs_d" }) };
      const b = JSON.parse(init.body);
      searched.push(b.account);
      if (b.account === "ca_bad") return { ok: false, status: 500, text: async () => "down", json: async () => ({}) };
      return { ok: true, json: async () => ({ successful: true, data: { messages: [{ messageId: "r1", sender: "Bee <b@example.com>", preview: { body: "Sure!" } }] } }) };
    };
    const bDraft = (await A.ask(said, async () => JSON.stringify({ run: { tool: "GMAIL_SEND_EMAIL", arguments: { recipient_email: "sam@example.com", subject: "Other", body: "Hm" } } }))).text;
    const came = await A.replies();
    is("a broken account doesn't stop the check", searched.includes("ca_ok") && came.length === 1 && came[0].who === "Bee", true);
    let redrafted = false;
    await A.ask([...said, { role: "model", text: bDraft }, { role: "user", text: "yes" }], async () => { redrafted = true; return JSON.stringify({ reply: "Which one?" }); });
    is("after a reply heads-up, a yes doesn't send the older draft", redrafted, true);

    // A lookup that fails after forget-everything: no more lookups, nothing told.
    store.set("izuki.replyWaits", JSON.stringify([{ to: "a@example.com", subject: "A", sentAt: t0, account: "ca_bad" },
      { to: "b@example.com", subject: "B", sentAt: t0, account: "ca_ok" }]));
    store.delete("izuki.replyChecked");
    searched.length = 0;
    sandbox.fetch = async (url, init) => {
      if (url.endsWith("/session")) return { ok: true, json: async () => ({ session_id: "trs_e" }) };
      const b = JSON.parse(init.body);
      searched.push(b.account);
      if (b.account === "ca_bad") { A.forgetReplies(); throw new Error("offline"); }
      return { ok: true, json: async () => ({ successful: true, data: { messages: [{ messageId: "r2", sender: "b@example.com" }] } }) };
    };
    const afterForget = await A.replies();
    is("a failed lookup after forget-everything stops the check", afterForget.length === 0 && !searched.includes("ca_ok") && !store.has("izuki.replyWaits"), true);
    // Three quiet days: one nudge that names the address, then none.
    const day = 24 * 3600 * 1000;
    store.set("izuki.replyWaits", JSON.stringify([{ to: "sam@example.com", subject: "Invite", sentAt: Date.now() - 3 * day - 60000, account: "ca_ok" }]));
    store.delete("izuki.replyChecked");
    sandbox.fetch = async (url) => {
      if (url.endsWith("/session")) return { ok: true, json: async () => ({ session_id: "trs_f" }) };
      return { ok: true, json: async () => ({ successful: true, data: { messages: [] } }) };
    };
    const quiet = await A.replies();
    is("three quiet days bring a nudge", quiet.length === 1 && quiet[0].nudge.includes("hasn't answered “Invite” in 3 days") && quiet[0].nudge.includes("“email sam@example.com a follow-up about Invite”"), true);
    store.delete("izuki.replyChecked");
    is("the nudge comes once", (await A.replies()).length, 0);

    // "Tell me when Sam emails me": the same sender rules as the PC (replywatch.rs asked_from).
    for (const [said, who] of [["Tell me when sam@example.com emails me", "sam@example.com"], ["hey izuki, let me know when I get an email from Amazon.", "amazon"],
      ["notify me when an email from Sam Lee comes in", "sam lee"], ["let me know when amazon.com emails me", "amazon.com"], ["tell me if Professor Okafor replies", "professor okafor"]]) {
      is("watch for: " + said, T.askedFrom(said), who);
    }
    for (const vague of ["tell me when my boss emails me", "let me know if anyone replies", "tell me when they email me"]) is("ask who: " + vague, T.askedFrom(vague), null);
    for (const other of ["tell me when it's 5pm", "can you email Sam and tell me when he replies to the invite thread", "remind me to email Sam", "what did Sam email me"]) {
      is("not a watch: " + other, T.askedFrom(other), undefined);
    }
    store.delete("izuki.replyWaits");
    const watched = (await A.ask([{ role: "user", text: "Tell me when Sam Lee emails me" }], async () => { throw new Error("the model isn't asked"); })).text;
    is("a watch is set without the model", watched.startsWith("Okay, I'll tell you when an email from sam lee comes in."), true);
    const w0 = JSON.parse(store.get("izuki.replyWaits"))[0];
    is("asked again: how long is left, not a fresh two weeks", (await A.ask([{ role: "user", text: "Tell me when Sam Lee emails me" }], async () => { throw new Error("no"); })).text, "I'm already watching for an email from sam lee, for 14 days more.");
    is("it searches the name, quoted", T.waitQuery(w0).startsWith('from:"sam lee" after:'), true);
    is("it shows as watched, not as a reply owed", T.waitingLine(), "Watching for an email from sam lee.");
    store.delete("izuki.replyChecked");
    sandbox.fetch = async (url) => {
      if (url.endsWith("/session")) return { ok: true, json: async () => ({ session_id: "trs_g" }) };
      return { ok: true, json: async () => ({ successful: true, data: { messages: [{ messageId: "i1", sender: "Sam Lee <sam@example.com>", subject: "Dinner", preview: { body: "Friday?" } }] } }) };
    };
    const arrived = await A.replies();
    is("their email is told as an email, with its subject", arrived.length === 1 && arrived[0].incoming === true && arrived[0].who === "Sam Lee" && arrived[0].subject === "Dinner", true);
  }
  {
    console.log("emails waiting on your reply (owed.rs on the phone):");
    for (const said of ["what emails do I need to reply to?", "who's waiting on me", "did I forget to reply to anyone?", "which emails haven't I replied to",
      "Do I need to respond to anything?", "emails I haven’t answered", "who's waiting for me"]) is("asked: " + said, T.owedAsk(said), true);
    for (const said of ["who hasn't replied to me?", "any replies yet?", "remind me to reply to Sam tomorrow", "I need to reply to Sam, draft it", "who am i waiting on",
      "reply to sam", "has anyone replied to my email", "I'm waiting for mechanic to call, which emails came",
      "set a reminder: what emails should I answer?", "every morning check who's waiting on me"]) is("not this: " + said, T.owedAsk(said), false);
    for (const said of ["every morning check who's waiting on me", "every hour check who's waiting on me", "hourly check who's waiting on me",
      "on weekdays at 8 check who's waiting on me", "every weekday at 8am tell me who I need to reply to", "every friday tell me who I need to reply to",
      "every  hour check who's waiting on me", "every mondays at 9 tell me who I need to reply to", "on weekdays at 8 a.m. check who's waiting on me"]) {
      is("a routine to set up: " + said, T.owedLater(said), true);
      is("not asked for now: " + said, T.owedAsk(said), false);
    }
    for (const said of ["who's waiting on me", "who's waiting on me on weekdays", "on weekdays at noon check who's waiting on me"]) {
      is("asked for now: " + said, T.owedAsk(said), true);
      is("not a routine: " + said, T.owedLater(said), false);
    }
    is("every morning, but not this question", T.owedLater("every morning play my playlist"), false);
    // No date to go on: never called answered or complete.
    const undated = { thread: "t9", from: "me", subject: "x", at: NaN, labels: ["SENT"] };
    const old = [{ thread: "t1", from: "Sam <s@x.com>", subject: "Old", at: 100, labels: ["INBOX"] }];
    is("cut-short sent, none dated: unsure", JSON.stringify(T.owedFrom(old, [undated], true)), JSON.stringify({ list: [], unsure: 1 }));
    is("cut-short sent, no rows: unsure", JSON.stringify(T.owedFrom(old, [], true)), JSON.stringify({ list: [], unsure: 1 }));
    is("an undated reply in the thread: unsure", JSON.stringify(T.owedFrom(old, [{ ...undated, thread: "t1" }], false)), JSON.stringify({ list: [], unsure: 1 }));
    const cutInbox = T.owedLine(old, [{ thread: "t1", from: "me", subject: "Re", at: 200, labels: ["SENT"] }], true, false);
    is("more inbox than was read: no 'answered every'", cutInbox.startsWith("I found nobody waiting on a reply among the emails I could check") && !cutInbox.includes("answered every"), true);
    const at = (h) => new Date(Date.UTC(2026, 11, 20, h)).toISOString();
    const m = (thread, sender, subject, h, labelIds = ["INBOX"]) => ({ threadId: thread, sender, subject, messageTimestamp: at(h), labelIds });
    const mail = (list) => list.map((x) => ({ thread: x.threadId, from: x.sender, subject: x.subject, at: Date.parse(x.messageTimestamp), labels: x.labelIds }));
    const inbox = mail([m("t1", "Sam Lee <sam@x.com>", "Invoice", 1), m("t2", "Ana <ana@x.com>", "Lunch?", 2), m("t3", "Shop <no-reply@shop.com>", "Order", 3),
      m("t4", "Deals <d@shop.com>", "Sale", 4, ["INBOX", "CATEGORY_PROMOTIONS"]), m("t5", "Kim <kim@x.com>", "Notes", 0)]);
    const sent = mail([m("t2", "me", "Re: Lunch?", 3, ["SENT"]), { ...m("t5", "me", "x", 0, ["SENT"]), messageTimestamp: new Date(Date.UTC(2026, 11, 19, 23)).toISOString() }]);
    const got = T.owedFrom(inbox, sent, false);
    is("answered and machine mail left out", got.list.map((x) => x.subject).join(","), "Invoice,Notes");
    const cut = T.owedFrom(mail([m("t1", "Sam <s@x.com>", "Old", 1), m("t2", "Ana <a@x.com>", "New", 9)]), mail([m("t9", "me", "x", 5, ["SENT"])]), true);
    is("older than the sent mail read: not called waiting", cut.list.map((x) => x.subject).join(",") + "|" + cut.unsure, "New|1");
    const line = T.owedLine(inbox, sent, false, false, Date.UTC(2026, 11, 22, 12));
    is("the answer starts plainly", line.startsWith("These 2 emails from the last two weeks may be waiting on a reply from you (checked the Gmail this phone uses at "), true);
    is("it names who and what", line.includes("• Sam Lee — “Invoice”"), true);
    is("nobody left", T.owedLine(inbox.slice(1, 2), sent, false, false).startsWith("Nobody's waiting on a reply"), true);
    const partial = T.owedLine(mail([m("t1", "Sam <s@x.com>", "Old", 1)]), mail([m("t9", "me", "x", 5, ["SENT"])]), false, true);
    is("some unchecked: never 'answered every'", partial.startsWith("I found nobody waiting on a reply among the emails I could check") && !partial.includes("answered every"), true);
    store.delete("izuki.replyChecked");
    let asked = [];
    sandbox.fetch = async (url, init) => {
      if (url.endsWith("/session")) return { ok: true, json: async () => ({ session_id: "trs_o" }) };
      const q = JSON.parse(init.body).arguments.query;
      asked.push(q);
      const messages = q.startsWith("in:sent") ? [] : [{ messageId: "o1", threadId: "t1", sender: "Sam Lee <sam@example.com>", subject: "Invoice", messageTimestamp: at(1), labelIds: ["INBOX"] }];
      return { ok: true, json: async () => ({ successful: true, data: { messages } }) };
    };
    const reply = (await A.ask([{ role: "user", text: "What emails do I need to reply to?" }], async () => { throw new Error("no AI for this"); })).text;
    is("asked on the phone: answered from Gmail, no AI", reply.startsWith("This email from the last two weeks may be waiting on a reply from you"), true);
    is("it read the inbox and the sent mail, nothing else", asked.length === 2 && asked.some((q) => q.startsWith("in:inbox")) && asked.some((q) => q.startsWith("in:sent")), true);
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exitCode = fail ? 1 : 0;
}
integration().catch((e) => { console.error(e); process.exitCode = 1; });
