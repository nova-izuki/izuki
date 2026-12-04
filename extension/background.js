// Izuki for Chrome / Edge — the page's eyes and hands for Izuki on this PC.
//
// Izuki (the desktop app) runs a tiny bridge on 127.0.0.1:47615. This
// worker asks it for work ("next"), does it in the tab you're looking at,
// and posts the result back. Nothing leaves your PC; nothing runs unless
// Izuki asks.

// The smart features (right-click menu, answer bubble, focus guard).
importScripts("bridge-proof.js", "smart.js");
importScripts("workspace-state.js", "provider-specs.js", "provider-dom.js", "provider-relay.js", "question-page.js", "question-runner.js", "lab-state.js", "workspace-worker.js");

const BRIDGE = "http://127.0.0.1:47615/izuki";
// The version tells Izuki when this copy is too old for what it asks of it.
const HEADERS = { "X-Izuki-Extension": "1", "X-Izuki-Extension-Version": chrome.runtime.getManifest().version, "Content-Type": "application/json" };
let running = false;

// Is it really Izuki asking? While Izuki isn't running, any program can hold
// the bridge port, and this worker used to do whatever it was sent: read any
// page with your sign-ins, click and type in your tab. Now each job must be
// signed with the key Izuki wrote into this folder when it set the extension
// up (pairing.json, never readable by web pages), for a challenge this
// worker just made. Unsigned or wrongly signed: ignored.
let pairingKey = null;
const hexBytes = (h) => new Uint8Array(h.match(/../g).map((b) => parseInt(b, 16)));
async function bridgeKey() {
  if (pairingKey) return pairingKey;
  try {
    const { key } = await (await fetch(chrome.runtime.getURL("pairing.json"))).json();
    if (!/^[0-9a-f]{64}$/.test(key || "")) return null;
    pairingKey = await crypto.subtle.importKey("raw", hexBytes(key), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    return pairingKey;
  } catch {
    return null; // set up by hand, not by Izuki: no key, so no jobs
  }
}
const challenge = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
async function fromIzuki(reply, nonce, key) {
  if (typeof reply?.signed !== "string" || !/^[0-9a-f]{64}$/.test(reply.mac || "")) return null;
  const ok = await crypto.subtle.verify("HMAC", key, hexBytes(reply.mac), new TextEncoder().encode(`${nonce}\n${reply.signed}`));
  return ok ? JSON.parse(reply.signed) : null;
}

async function loop() {
  if (running) return;
  running = true;
  try {
    const key = await bridgeKey();
    if (!key) {
      console.warn("Izuki: this extension wasn't set up by Izuki on this PC (no pairing key), so it takes no jobs. Set it up from Izuki: Settings, Browser extension.");
      return;
    }
    for (;;) {
      let job;
      try {
        const nonce = challenge();
        const r = await IzukiBridgeProof.fetch(`${BRIDGE}/next`, { headers: { ...HEADERS, "X-Izuki-Nonce": nonce } });
        job = await fromIzuki(await r.json(), nonce, key);
      } catch {
        // Izuki isn't running: try again later (the alarm restarts us).
        return;
      }
      // Not signed by Izuki: whatever is on the port isn't Izuki. Stop (no
      // job, no answer, no busy loop) and try again later.
      if (!job) {
        console.warn("Izuki: an unsigned reply on the bridge port was ignored.");
        return;
      }
      if (!job.id || job.op === "none") continue;
      // Asking an AI site takes minutes: other jobs carry on meanwhile.
      if (job.op === "ask_ai") {
        void run(job.op, job.args || {})
          .then((data) => ({ id: job.id, ok: true, data }), (e) => ({ id: job.id, ok: false, error: String(e && e.message ? e.message : e) }))
          .then((result) => IzukiBridgeProof.fetch(`${BRIDGE}/result`, { method: "POST", headers: HEADERS, body: JSON.stringify(result) }).catch(() => {}));
        continue;
      }
      let result;
      try {
        result = { id: job.id, ok: true, data: await run(job.op, job.args || {}) };
      } catch (e) {
        result = { id: job.id, ok: false, error: String(e && e.message ? e.message : e) };
      }
      try {
        await IzukiBridgeProof.fetch(`${BRIDGE}/result`, { method: "POST", headers: HEADERS, body: JSON.stringify(result) });
      } catch {
        return;
      }
    }
  } finally {
    running = false;
  }
}

/** The tab a request is for: Izuki's pinned tab (where its task runs, even
 *  while you're on another tab), else the one in front. */
async function targetTab(args) {
  if (args && args.tab) {
    let t = null;
    try {
      t = await chrome.tabs.get(Number(args.tab));
    } catch {
      /* closed */
    }
    if (!t) throw new Error("Izuki's tab was closed");
    if (!/^https?:|^file:/.test(t.url || "")) throw new Error("this page can't be read (a browser page)");
    return t;
  }
  return activeTab();
}

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab || !tab.id) throw new Error("no browser tab in front");
  if (!/^https?:|^file:/.test(tab.url || "")) throw new Error("this page can't be read (a browser page)");
  return tab;
}

async function inPage(tabId, func, args = []) {
  const [res] = await chrome.scripting.executeScript({ target: { tabId }, func, args });
  return res ? res.result : null;
}

/** Do one signed job from Izuki and return the operation's data. */
async function run(op, args) {
  // Blackboard's API needs no tab (and must work with none in front).
  if (op === "bbfetch") return await bbFetch(String(args.url || ""));
  // Where your school's site is: the addresses and titles of open tabs that
  // look like a learning site (nothing else is read from them).
  if (op === "lmstabs") {
    const tabs = await chrome.tabs.query({});
    return tabs
      .filter((t) => /^https:/.test(t.url || "") && (/blackboard|instructure|canvas|moodle|brightspace|d2l/i.test(t.url || "") || /Blackboard/.test(t.title || "")))
      .map((t) => ({ url: t.url, title: t.title || "" }));
  }
  // Pin the tab in front for a task; and is a pinned tab what you're looking at?
  if (op === "pin") {
    const t = await activeTab();
    return { tab: t.id, url: t.url, title: t.title || "" };
  }
  if (op === "tabinfo") {
    let t = null;
    try {
      t = await chrome.tabs.get(Number(args.tab));
    } catch {
      return { open: false, visible: false };
    }
    const w = await chrome.windows.get(t.windowId);
    return { open: true, tab: t.id, windowId: t.windowId, focused: !!w.focused, visible: !!t.active && w.state !== "minimized", url: t.url, title: t.title || "" };
  }
  // Izuki's own window for a task: pages open there, never taking your focus,
  // and Izuki works in them through the page itself (no mouse, no keys on
  // your screen). One window, reused; it comes forward when the task is done.
  if (op === "workspace") {
    const url = String(args.url || "");
    if (!/^https?:\/\//.test(url)) throw new Error("not a web address");
    const { izukiWorkspace } = await chrome.storage.session.get("izukiWorkspace");
    let win = null;
    if (izukiWorkspace) win = await chrome.windows.get(izukiWorkspace.windowId, { populate: true }).catch(() => null);
    let tab;
    if (win && win.tabs && win.tabs.length) {
      tab = await chrome.tabs.update(win.tabs.find((t) => t.active)?.id ?? win.tabs[0].id, { url });
    } else {
      win = await chrome.windows.create({ url, focused: false, width: 1100, height: 760, type: "normal" });
      tab = win.tabs[0];
      await chrome.storage.session.set({ izukiWorkspace: { windowId: win.id, tab: tab.id } });
    }
    // Wait for the page (up to 15 s), so the first look reads the real thing.
    for (let i = 0; i < 60; i++) {
      const t = await chrome.tabs.get(tab.id).catch(() => null);
      if (!t || t.status === "complete") break;
      await new Promise((r) => setTimeout(r, 250));
    }
    const t = await chrome.tabs.get(tab.id);
    return { tab: t.id, windowId: t.windowId, url: t.url, title: t.title || "" };
  }
  // A picture of Izuki's window as it is now, for the live view in Izuki.
  if (op === "workspace_shot") {
    const { izukiWorkspace } = await chrome.storage.session.get("izukiWorkspace");
    if (!izukiWorkspace) return { shot: "" };
    const win = await chrome.windows.get(izukiWorkspace.windowId).catch(() => null);
    if (!win || win.state === "minimized") return { shot: "" };
    const shot = await chrome.tabs.captureVisibleTab(win.id, { format: "jpeg", quality: 55 }).catch(() => "");
    return { shot };
  }
  // The task is done: show its window.
  if (op === "workspace_show") {
    const { izukiWorkspace } = await chrome.storage.session.get("izukiWorkspace");
    if (izukiWorkspace) await chrome.windows.update(izukiWorkspace.windowId, { focused: true, state: "normal" }).catch(() => null);
    return { shown: !!izukiWorkspace };
  }
  if (op === "ask_ai") return await askAi(args);
  // Which AI sites are open (addresses only, most recently used first), so
  // Izuki can use the one the person already signed in to.
  if (op === "ai_tabs") {
    const hosts = IzukiProviderSpecs.flatMap((p) => (p.local ? [] : p.hosts));
    const tabs = (await chrome.tabs.query({})).filter((t) => {
      try {
        return hosts.includes(new URL(t.url).hostname);
      } catch {
        return false;
      }
    });
    return tabs.sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0)).map((t) => new URL(t.url).origin);
  }
  if (op === "ask_ai_stop") {
    IzukiProviderRelay.cancel(String(args.request || ""));
    return true;
  }
  const tab = await targetTab(args);
  switch (op) {
    case "snapshot":
      return { ...(await inPage(tab.id, snapshot)), url: tab.url, title: tab.title };
    case "click": {
      if (args.host) {
        const now = await chrome.tabs.get(tab.id).catch(() => null);
        const host = (() => { try { return new URL(now?.url || "").hostname.toLowerCase().replace(/^www\./, ""); } catch { return ""; } })();
        if (host !== String(args.host)) throw new Error("page_changed: the page moved on since I looked, so I didn't act. Taking a fresh look.");
      }
      const clicked = await inPage(tab.id, clickEl, [args.id, String(args.host || ""), String(args.name || "")]);
      if (clicked === "moved") throw new Error("page_changed: the page moved on since I looked, so I didn't act. Taking a fresh look.");
      if (!clicked) throw new Error("that element is gone");
      if (clicked === "unchanged") throw new Error("unconfirmed: I clicked it but it didn't change — take a fresh look before doing it again");
      if (clicked === true) return true;
      // A click still to come: wait for it, then ask the page how it went. A
      // page that's gone (it navigated) or doesn't answer took the click; one
      // that says "cancelled" changed in the gap and wasn't clicked.
      await new Promise((r) => setTimeout(r, clicked.deferred + 80));
      const outcome = await Promise.race([
        inPage(tab.id, (id) => (globalThis.__izukiDeferred && globalThis.__izukiDeferred.id === id ? globalThis.__izukiDeferred.state : "gone"), [args.id]).catch(() => "gone"),
        new Promise((r) => setTimeout(() => r("gone"), 400)),
      ]);
      if (outcome === "cancelled") throw new Error("page_changed: the page moved on just before the click, so I didn't click. Taking a fresh look.");
      // Still "pending" after its moment: whether it happened isn't known.
      if (outcome === "pending") throw new Error("unconfirmed: the click didn't confirm — it may have gone through; take a fresh look before doing it again");
      // It tells the app how long to wait before looking.
      return { deferred: clicked.deferred };
    }
    case "type": {
      if (args.host) {
        const now = await chrome.tabs.get(tab.id).catch(() => null);
        const host = (() => { try { return new URL(now?.url || "").hostname.toLowerCase().replace(/^www\./, ""); } catch { return ""; } })();
        if (host !== String(args.host)) throw new Error("page_changed: the page moved on since I looked, so I didn't act. Taking a fresh look.");
      }
      const typed = await inPage(tab.id, typeEl, [args.id, String(args.text || ""), String(args.host || ""), String(args.name || "")]);
      if (typed === "moved") throw new Error("page_changed: the page moved on since I looked, so I didn't type. Taking a fresh look.");
      if (typed === "secret") throw new Error("secret: I never type passwords, card numbers or security codes. You type that part, then tell me to carry on.");
      if (typed === "unchanged") throw new Error("unconfirmed: I chose it but the list didn't change — take a fresh look before doing it again");
      if (typed === "no_choice") throw new Error(`no_choice: there's no choice called "${String(args.text || "")}" in that list`);
      if (typeof typed === "string" && typed.startsWith("slider:")) throw new Error(`the slider is at ${typed.slice(7)}, not ${String(args.text || "")} — take a fresh look`);
      if (!typed) throw new Error("that box is gone");
      return true;
    }
    // The address the tab shows right now (the site rule for screen clicks).
    case "where":
      return { url: tab.url || "" };
    case "scroll":
      await inPage(tab.id, (dy) => window.scrollBy({ top: dy, behavior: "smooth" }), [Number(args.dy) || 600]);
      return true;
    case "skipad": {
      // One query inside YouTube's player, instead of walking every control
      // in the window from outside. Re-check the tab now: the person may
      // have switched tabs while the request was on its way, and autonomous
      // actions must never land in a tab they aren't looking at.
      const win = await chrome.windows.get(tab.windowId).catch(() => null);
      const now = await chrome.tabs.get(tab.id).catch(() => null);
      // Distinct from "YouTube is in front but has no Skip button": this
      // extension cannot see the foreground at all, so another browser may
      // be showing YouTube. Let the native side recheck and use the old walk.
      if (!win?.focused || !now?.active) return { skipped: false, no_foreground: true };
      return await inPage(tab.id, skipAd);
    }
    case "open":
      await chrome.tabs.update(tab.id, { url: String(args.url) });
      return true;
    case "readlinks": {
      // Look-ahead: pages linked from this one, read quietly with your own
      // sign-ins so the answer can come from behind the link. Only links that
      // are really on this page: never any address a request names.
      const links = new Set((await inPage(tab.id, () => [...document.links].map((a) => a.href))) || []);
      return await Promise.all((args.urls || []).slice(0, 4).map((u) => (links.has(String(u)) ? readLinked(String(u)) : { url: String(u), text: "", refused: "not a link on this page" })));
    }
    default:
      throw new Error(`unknown request: ${op}`);
  }
}

/** The AI site a task names: one Izuki knows ("chatgpt", "Gemini",
 *  "claude.ai") or any chat site by its web address. */
function aiSite(site) {
  const said = String(site || "").trim();
  const want = said.toLowerCase();
  const known = IzukiProviderSpecs.filter((p) => !p.local && p.hosts.length);
  const address = /^https?:\/\//i.test(said);
  let host = "";
  try {
    host = new URL(address ? said : `https://${want}`).hostname.replace(/^www\./, "");
  } catch {
    /* a name, not an address */
  }
  const spec = known.find((p) => p.id === want || p.name.toLowerCase() === want || p.hosts.some((h) => h.replace(/^www\./, "") === host));
  if (spec) return { spec, url: address ? said : spec.open };
  if (address) return { spec: IzukiProviderSpecs.find((p) => p.id === "any"), url: said };
  throw new Error(`I don't know the AI site “${said}”. Name one of ${known.map((p) => p.name).join(", ")}, or give its web address.`);
}

// One answer per question: Izuki asking again (its wait ran out, the bridge
// blinked) gets the same answer or joins the same wait, never a second send.
const aiAnswers = new Map();
/**
 * Ask an AI site in the person's own browser and wait for its whole answer
 * (provider-relay.js: no draft of theirs is touched, the send is verified, and
 * it's finished when it stops changing). Each task gets its own tab, opened in
 * the background: the person's own chats and the window they're working in
 * are left alone, and a follow-up question goes to the same conversation.
 */
async function askAi(args) {
  const request = String(args.request || "");
  if (aiAnswers.has(request)) return await aiAnswers.get(request);
  const asking = (async () => {
    const { spec, url } = aiSite(args.site);
    const origin = new URL(url).origin;
    const onSite = (t) => {
      try {
        const u = new URL(t.url);
        return spec.id === "any" ? u.origin === origin : spec.hosts.includes(u.hostname);
      } catch {
        return false;
      }
    };
    const key = `izukiAiTab:${String(args.task || "")}:${spec.id}:${spec.id === "any" ? origin : ""}`;
    const saved = (await chrome.storage.session.get(key))[key];
    let tab = saved ? await chrome.tabs.get(saved).catch(() => null) : null;
    if (!tab || !onSite(tab)) {
      tab = await chrome.tabs.create({ url, active: false });
      await chrome.storage.session.set({ [key]: tab.id });
    }
    for (let i = 0; i < 80 && tab.status !== "complete"; i++) {
      await new Promise((r) => setTimeout(r, 250));
      tab = await chrome.tabs.get(tab.id);
    }
    if (!onSite(tab)) throw new Error(`${spec.name} opened a different page (${new URL(tab.url).hostname}). Sign in there, then ask me again.`);
    const connection = { providerId: spec.id, tabId: tab.id, origin: new URL(tab.url).origin, ready: true, autoSend: true };
    // A page that has just loaded may not show its message box yet.
    const noBox = IzukiProviderRelay.problem("no-composer", spec.name);
    for (let tries = 0; ; tries++) {
      try {
        const answer = await IzukiProviderRelay.ask(connection, String(args.text || ""), request);
        return { text: answer.text, provider: spec.name, url: tab.url };
      } catch (e) {
        if (e && e.message === noBox && tries < 12) {
          await new Promise((r) => setTimeout(r, 1250));
          continue;
        }
        if (e && e.message === noBox) throw new Error(`${noBox} Is it signed in? Open that tab to check, then ask me again.`);
        throw e;
      }
    }
  })();
  aiAnswers.set(request, asking);
  if (aiAnswers.size > 40) aiAnswers.delete(aiAnswers.keys().next().value);
  // A failure isn't kept: asking again after fixing it (signing in) works.
  asking.catch(() => aiAnswers.delete(request));
  return await asking;
}

/**
 * Blackboard's own API, read with your Blackboard sign-in (Izuki never sees a
 * password). Only GET, only Blackboard's /learn/api/ paths: nothing else can
 * be fetched this way, and nothing can be changed.
 */
async function bbFetch(url) {
  let u;
  try {
    u = new URL(url);
  } catch {
    throw new Error("not a web address");
  }
  if (u.protocol !== "https:" || !u.pathname.startsWith("/learn/api/")) throw new Error("only Blackboard's read-only API can be fetched");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetch(u.href, { credentials: "include", signal: ctrl.signal, headers: { Accept: "application/json" } });
    const text = (await r.text()).slice(0, 2000000);
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      /* not JSON: a sign-in page */
    }
    return { status: json === null && r.ok ? 401 : r.status, json };
  } finally {
    clearTimeout(timer);
  }
}

/** A linked page's words (no scripts or menus), read in the background. */
async function readLinked(url) {
  try {
    if (!/^https?:/i.test(url)) return { url, text: "" };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    const r = await fetch(url, { credentials: "include", signal: ctrl.signal, redirect: "follow" });
    clearTimeout(timer);
    const type = r.headers.get("content-type") || "";
    if (!r.ok || !/text\/html|text\/plain|application\/xhtml/.test(type)) return { url, text: "" };
    const html = (await r.text()).slice(0, 600000);
    const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "";
    const text = html
      .replace(/<(script|style|noscript|svg|nav|header|footer|template)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<br\s*\/?>|<\/(p|div|li|h[1-6]|tr)>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/[ \t]+/g, " ")
      .replace(/\n\s*\n+/g, "\n")
      .trim();
    return { url, title: title.trim(), text: text.slice(0, 3000) };
  } catch {
    return { url, text: "" };
  }
}

// ---- these run inside the page ---------------------------------------------

function snapshot() {
  const SEL = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=menuitem],[role=menuitemcheckbox],[role=menuitemradio],[role=checkbox],[role=radio],[role=option],[role=switch],[role=combobox],[role=listbox],[role=slider],[role=spinbutton],[role=gridcell],[role=treeitem],[role=textbox],[role=searchbox],[contenteditable="true"],[onclick]';
  // Passwords, card numbers, security and one-time codes: never typed by
  // Izuki, on any site. (Repeated in typeEl: each runs alone in the page.)
  const secret = (el) => {
    const type = (el.getAttribute("type") || "").toLowerCase();
    const ac = (el.getAttribute("autocomplete") || "").toLowerCase();
    const label = `${el.getAttribute("name") || ""} ${el.id || ""} ${el.getAttribute("aria-label") || ""} ${el.getAttribute("placeholder") || ""} ${[...(el.labels || [])].map((l) => l.textContent || "").join(" ")}`.toLowerCase();
    return type === "password" || /(^|\s)(current-password|new-password|one-time-code|cc-number|cc-csc|cc-exp)/.test(ac) || /\b(password|passcode|cvv|cvc|card ?number|security code|one.?time code|otp)\b/.test(label);
  };
  const kindOf = (el) => {
    const tag = el.tagName.toLowerCase();
    const role = (el.getAttribute("role") || "").toLowerCase();
    const type = (el.getAttribute("type") || "").toLowerCase();
    if (type === "checkbox" || role === "checkbox" || role === "switch" || role === "menuitemcheckbox") return "CheckBox";
    if (type === "radio" || role === "radio" || role === "menuitemradio") return "RadioButton";
    if (tag === "select" || role === "combobox" || role === "listbox") return "ComboBox";
    if (type === "file") return "Upload";
    if (type === "range" || role === "slider" || role === "spinbutton") return "Slider";
    if (role === "gridcell") return "DataItem";
    if (role === "treeitem") return "TreeItem";
    if (role === "textbox" || role === "searchbox") return "Edit";
    if (tag === "input" && secret(el)) return "Secret";
    if (tag === "textarea" || el.isContentEditable || (tag === "input" && !["button", "submit", "reset", "image"].includes(type))) return "Edit";
    if (role === "tab") return "TabItem";
    if (role === "menuitem" || role === "option") return "MenuItem";
    if (tag === "a" || role === "link") return "Hyperlink";
    return "Button";
  };
  const nameOf = (el) => {
    const labelledBy = (el.getAttribute("aria-labelledby") || "").split(/\s+/).map((i) => (i && el.getRootNode().getElementById?.(i)?.innerText) || "").join(" ").trim();
    const label = el.getAttribute("aria-label") || labelledBy || (el.labels && el.labels[0] && el.labels[0].innerText) || "";
    const text = (el.innerText || el.value || el.getAttribute("placeholder") || el.getAttribute("title") || "").trim();
    const img = el.querySelector && el.querySelector("img[alt]");
    return (label || text || (img && img.alt) || "").replace(/\s+/g, " ").trim().slice(0, 100);
  };
  // An element's identity as a person would know it: the page it's on, the
  // labelled group it sits in (a question's choices), its form name and its
  // own name. Never the text around it, which can tick (timers, counters).
  const seenOf = (el) => {
    const g = el.closest('fieldset,[role="radiogroup"],[role="group"]');
    const byId = (ids) => (ids || "").split(/\s+/).map((i) => (i && document.getElementById(i)?.innerText) || "").join(" ");
    const group = g ? g.getAttribute("aria-label") || byId(g.getAttribute("aria-labelledby")) || g.querySelector("legend")?.innerText || "" : "";
    const described = `${byId(el.getAttribute("aria-describedby"))} ${g ? byId(g.getAttribute("aria-describedby")) : ""}`.replace(/\s+/g, " ").trim().slice(0, 200);
    const words = `${location.origin}${location.pathname}${location.search}${location.hash}|${group.replace(/\s+/g, " ").trim().slice(0, 200)}|${described}|${el.getAttribute("name") || ""}|${nameOf(el)}`;
    let h = 5381;
    for (let i = 0; i < words.length; i++) h = ((h * 33) ^ words.charCodeAt(i)) >>> 0;
    return h.toString(36);
  };
  // What it is now: checked, open, selected, pressed, disabled, a value.
  const stateOf = (el) => {
    const a = (k) => el.getAttribute(k), s = [];
    if (el.matches("input[type=checkbox],input[type=radio]")) s.push(el.checked ? "checked" : "not checked");
    else if (a("aria-checked")) s.push(a("aria-checked") === "true" ? "checked" : a("aria-checked") === "mixed" ? "partly checked" : "not checked");
    if (a("aria-pressed")) s.push(a("aria-pressed") === "true" ? "pressed" : "not pressed");
    if (a("aria-expanded")) s.push(a("aria-expanded") === "true" ? "open" : "closed");
    if (a("aria-selected") === "true") s.push("selected");
    if (el.disabled || a("aria-disabled") === "true") s.push("disabled");
    if (el.tagName === "SELECT" && el.selectedOptions[0]) s.push(`= ${el.selectedOptions[0].text.trim().slice(0, 60)}`);
    const v = a("aria-valuetext") || a("aria-valuenow") || (el.matches("input[type=range]") ? el.value : "");
    if (v) s.push(`= ${v.slice(0, 40)}`);
    // A slider's range: what typing may set it to.
    const lo = a("aria-valuemin") ?? (el.matches("input[type=range]") ? el.min || "0" : null), hi = a("aria-valuemax") ?? (el.matches("input[type=range]") ? el.max || "100" : null);
    if (kindOf(el) === "Slider" && lo !== null && hi !== null) s.push(`${lo} to ${hi}`);
    return s.join(", ");
  };
  // Every control, also inside open shadow parts and same-site frames, with
  // a frame's own place on the page added (a cross-site frame can't be read
  // here; the screen view still lists what Windows sees in it).
  // Drawn, not see-through (a parent's too) and taking the pointer. Also
  // asked of a frame: what's inside a see-through frame can't be seen.
  const shown = (el) => {
    const st = getComputedStyle(el);
    return st.visibility !== "hidden" && st.display !== "none" && Number(st.opacity) !== 0 && st.pointerEvents !== "none"
      && (!el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
  };
  const found = [];
  // Each same-site frame's own title, address and words: a quiz inside one is
  // judged by its own page, not by the page around it (brain.rs Look::of).
  const frames = [];
  const walk = (root, dx, dy, clip) => {
    for (const el of root.querySelectorAll(SEL)) found.push([el, dx, dy, clip]);
    for (const host of root.querySelectorAll("*")) if (host.shadowRoot) walk(host.shadowRoot, dx, dy, clip);
    for (const f of root.querySelectorAll("iframe,frame")) {
      try {
        if (!f.contentDocument || !shown(f)) continue;
        const fr = f.getBoundingClientRect();
        const x = dx + fr.left + f.clientLeft, y = dy + fr.top + f.clientTop;
        // Only the part of the frame that is on screen: a control scrolled
        // out of its frame can't be seen or pressed.
        const inner = { left: Math.max(clip.left, x), top: Math.max(clip.top, y), right: Math.min(clip.right, x + f.clientWidth), bottom: Math.min(clip.bottom, y + f.clientHeight) };
        if (inner.right <= inner.left || inner.bottom <= inner.top) continue;
        const doc = f.contentDocument;
        if (frames.length < 4) frames.push({ title: (doc.title || "").slice(0, 200), url: String(doc.location?.href || "").slice(0, 400), text: (doc.body ? doc.body.innerText : "").replace(/\n{3,}/g, "\n\n").slice(0, 1500) });
        walk(doc, x, y, inner);
      } catch {}
    }
  };
  walk(document, 0, 0, { left: 0, top: 0, right: innerWidth, bottom: innerHeight });
  const out = [];
  let n = Number(document.documentElement.getAttribute("data-izuki-next") || 1);
  for (const [el, dx, dy, clip] of found) {
    const b = el.getBoundingClientRect();
    const r = { left: b.left + dx, top: b.top + dy, right: b.right + dx, bottom: b.bottom + dy, width: b.width, height: b.height };
    if (r.width < 2 || r.height < 2 || r.bottom < clip.top || r.right < clip.left || r.top > clip.bottom || r.left > clip.right) continue;
    const mid = [(r.left + r.right) / 2, (r.top + r.bottom) / 2];
    if (mid[0] < clip.left || mid[0] > clip.right || mid[1] < clip.top || mid[1] > clip.bottom) continue;
    const st = getComputedStyle(el);
    if (st.visibility === "hidden" || st.display === "none" || Number(st.opacity) === 0) continue;
    // A list box with no name of its own is only the box its options sit in
    // (they're listed): named after their words, a click meant for an option
    // landed on it.
    if ((el.getAttribute("role") || "").toLowerCase() === "listbox" && !el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby")) continue;
    // A hover-only control (see-through parent, or taking no pointer) can't be clicked by a person now.
    if (st.pointerEvents === "none" || (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))) continue;
    let id = el.getAttribute("data-izuki-id");
    if (!id) {
      id = `i${n++}`;
      el.setAttribute("data-izuki-id", id);
    }
    // What it was when listed (seenOf, the same in clickEl and typeEl): an
    // action on it later checks it still is.
    el.setAttribute("data-izuki-seen", seenOf(el));
    const href = el.tagName === "A" ? el.href : null;
    out.push({ id, kind: kindOf(el), name: nameOf(el), href, state: stateOf(el), rect: { x: r.left, y: r.top, w: r.width, h: r.height } });
    if (out.length >= 150) break;
  }
  document.documentElement.setAttribute("data-izuki-next", String(n));
  return {
    text: (document.body ? document.body.innerText : "").replace(/\n{3,}/g, "\n\n").slice(0, 6000),
    elements: out,
    frames,
    metrics: { dpr: devicePixelRatio, screenX, screenY, outerWidth, innerWidth, outerHeight, innerHeight },
  };
}

function clickEl(id, host, name) {
  // Still the element that was listed: the same site, the same name a person
  // sees on it, and the same page, question group and form name as when it
  // was listed (a page can reuse an element for something else, or move to
  // the next question without a new address). Worked out exactly as the
  // snapshot did.
  const named = (el) => {
    const labelledBy = (el.getAttribute("aria-labelledby") || "").split(/\s+/).map((i) => (i && el.getRootNode().getElementById?.(i)?.innerText) || "").join(" ").trim();
    const label = el.getAttribute("aria-label") || labelledBy || (el.labels && el.labels[0] && el.labels[0].innerText) || "";
    const text = (el.innerText || el.value || el.getAttribute("placeholder") || el.getAttribute("title") || "").trim();
    const img = el.querySelector && el.querySelector("img[alt]");
    return (label || text || (img && img.alt) || "").replace(/\s+/g, " ").trim().slice(0, 100);
  };
  const seenOf = (el) => {
    const g = el.closest('fieldset,[role="radiogroup"],[role="group"]');
    const byId = (ids) => (ids || "").split(/\s+/).map((i) => (i && document.getElementById(i)?.innerText) || "").join(" ");
    const group = g ? g.getAttribute("aria-label") || byId(g.getAttribute("aria-labelledby")) || g.querySelector("legend")?.innerText || "" : "";
    const described = `${byId(el.getAttribute("aria-describedby"))} ${g ? byId(g.getAttribute("aria-describedby")) : ""}`.replace(/\s+/g, " ").trim().slice(0, 200);
    const words = `${location.origin}${location.pathname}${location.search}${location.hash}|${group.replace(/\s+/g, " ").trim().slice(0, 200)}|${described}|${el.getAttribute("name") || ""}|${named(el)}`;
    let h = 5381;
    for (let i = 0; i < words.length; i++) h = ((h * 33) ^ words.charCodeAt(i)) >>> 0;
    return h.toString(36);
  };
  // Every frame around it still shown (a frame can be made see-through after the list).
  const framesShown = (el) => {
    for (let w = el.ownerDocument.defaultView; w && w.frameElement; w = w.parent) {
      const st = getComputedStyle(w.frameElement);
      if (st.visibility === "hidden" || st.display === "none" || Number(st.opacity) === 0 || st.pointerEvents === "none"
        || (w.frameElement.checkVisibility && !w.frameElement.checkVisibility({ opacityProperty: true, visibilityProperty: true }))) return false;
    }
    return true;
  };
  const same = (el) => (!host || location.hostname.toLowerCase().replace(/^www\./, "") === host)
    && framesShown(el)
    && (!name || named(el) === name)
    && (!el.hasAttribute("data-izuki-seen") || el.getAttribute("data-izuki-seen") === seenOf(el));
  // Listed anywhere: the page, an open shadow part or a same-site frame.
  const find = (root) => {
    const hit = root.querySelector(`[data-izuki-id="${CSS.escape(id)}"]`);
    if (hit) return hit;
    for (const host of root.querySelectorAll("*")) if (host.shadowRoot) { const h = find(host.shadowRoot); if (h) return h; }
    for (const f of root.querySelectorAll("iframe,frame")) { try { const h = f.contentDocument && find(f.contentDocument); if (h) return h; } catch {} }
    return null;
  };
  const el = find(document);
  if (!el) return false;
  // Checked inside the page at the moment of acting: the tab may have moved
  // on between the background's check and this call.
  if (!same(el)) return "moved";
  el.scrollIntoView({ block: "center", inline: "center" });
  if (el.focus) el.focus({ preventScroll: true });
  // The answer card must not sit over the control being pressed.
  try { globalThis.__izukiBubbleDodge?.(el.getBoundingClientRect()); } catch {}
  if (!el.isConnected) return false;
  // Scrolling, focus and the card moving run the page's own code: the same
  // element still, right before the click.
  if (!same(el)) return "moved";
  // A click that leaves the page (a link, a submit) tears down this script
  // before its reply can travel back, and Izuki then waited out its whole
  // timeout to say "unconfirmed" about a click that had worked. So those are
  // reported a moment *before* they happen — with how long until they do,
  // so the app waits that long before it looks again. Without that, a look
  // inside the gap saw nothing changed and could click a second time.
  // Everything else is clicked first and reported after: no gap at all.
  const leaves = !!el.closest('a[href]:not([href^="#"]):not([href^="javascript:"]), button[type="submit"], input[type="submit"], input[type="image"]')
    || (el.tagName === "BUTTON" && !el.getAttribute("type") && !!el.form);
  if (!leaves) {
    // Found is not done: a control that shows its own state (a tick, a
    // switch, a closed list) must show the click. If it doesn't, a pointer
    // press (some controls act on mousedown) — never a second click.
    const role = (el.getAttribute("role") || "").toLowerCase(), type = (el.getAttribute("type") || "").toLowerCase();
    const on = (e) => e.checked || e.getAttribute("aria-checked") === "true";
    const shows = ["checkbox", "switch", "menuitemcheckbox"].includes(role) || type === "checkbox"
      || ((role === "radio" || type === "radio") && !on(el)) || (role === "combobox" && el.hasAttribute("aria-expanded"));
    const key = () => [el.checked, ...["aria-checked", "aria-pressed", "aria-expanded"].map((a) => el.getAttribute(a)), el.value].join("|");
    const before = key();
    el.click();
    if (!shows) return true;
    const later = () => new Promise((r) => setTimeout(r, 150));
    return later().then(() => {
      if (key() !== before || !el.isConnected) return true;
      const r = el.getBoundingClientRect();
      const at = { bubbles: true, cancelable: true, composed: true, button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerType: "mouse", isPrimary: true };
      for (const [Kind, t] of [[PointerEvent, "pointerdown"], [MouseEvent, "mousedown"], [PointerEvent, "pointerup"], [MouseEvent, "mouseup"]]) el.dispatchEvent(new Kind(t, at));
      return later().then(() => (key() !== before ? true : "unchanged"));
    });
  }
  const deferred = 90;
  globalThis.__izukiDeferred = { id, state: "pending" };
  return new Promise((done) => {
    done({ deferred });
    setTimeout(() => {
      // Re-checked at the last moment: a page that redrew or left the site
      // in the gap is not clicked blindly, and says so (the background asks).
      const go = el.isConnected && same(el);
      globalThis.__izukiDeferred = { id, state: go ? "clicked" : "cancelled" };
      if (go) el.click();
    }, deferred);
  });
}
function typeEl(id, text, host, name) {
  // Still the element that was listed (as in clickEl, worked out exactly as
  // the snapshot did).
  const named = (el) => {
    const labelledBy = (el.getAttribute("aria-labelledby") || "").split(/\s+/).map((i) => (i && el.getRootNode().getElementById?.(i)?.innerText) || "").join(" ").trim();
    const label = el.getAttribute("aria-label") || labelledBy || (el.labels && el.labels[0] && el.labels[0].innerText) || "";
    const text = (el.innerText || el.value || el.getAttribute("placeholder") || el.getAttribute("title") || "").trim();
    const img = el.querySelector && el.querySelector("img[alt]");
    return (label || text || (img && img.alt) || "").replace(/\s+/g, " ").trim().slice(0, 100);
  };
  const seenOf = (el) => {
    const g = el.closest('fieldset,[role="radiogroup"],[role="group"]');
    const byId = (ids) => (ids || "").split(/\s+/).map((i) => (i && document.getElementById(i)?.innerText) || "").join(" ");
    const group = g ? g.getAttribute("aria-label") || byId(g.getAttribute("aria-labelledby")) || g.querySelector("legend")?.innerText || "" : "";
    const described = `${byId(el.getAttribute("aria-describedby"))} ${g ? byId(g.getAttribute("aria-describedby")) : ""}`.replace(/\s+/g, " ").trim().slice(0, 200);
    const words = `${location.origin}${location.pathname}${location.search}${location.hash}|${group.replace(/\s+/g, " ").trim().slice(0, 200)}|${described}|${el.getAttribute("name") || ""}|${named(el)}`;
    let h = 5381;
    for (let i = 0; i < words.length; i++) h = ((h * 33) ^ words.charCodeAt(i)) >>> 0;
    return h.toString(36);
  };
  // Every frame around it still shown (a frame can be made see-through after the list).
  const framesShown = (el) => {
    for (let w = el.ownerDocument.defaultView; w && w.frameElement; w = w.parent) {
      const st = getComputedStyle(w.frameElement);
      if (st.visibility === "hidden" || st.display === "none" || Number(st.opacity) === 0 || st.pointerEvents === "none"
        || (w.frameElement.checkVisibility && !w.frameElement.checkVisibility({ opacityProperty: true, visibilityProperty: true }))) return false;
    }
    return true;
  };
  const same = (el) => (!host || location.hostname.toLowerCase().replace(/^www\./, "") === host)
    && framesShown(el)
    && (!name || named(el) === name)
    && (!el.hasAttribute("data-izuki-seen") || el.getAttribute("data-izuki-seen") === seenOf(el));
  // Passwords, card numbers, security and one-time codes: never typed by
  // Izuki, on any site. (Repeated in typeEl: each runs alone in the page.)
  const secret = (el) => {
    const type = (el.getAttribute("type") || "").toLowerCase();
    const ac = (el.getAttribute("autocomplete") || "").toLowerCase();
    const label = `${el.getAttribute("name") || ""} ${el.id || ""} ${el.getAttribute("aria-label") || ""} ${el.getAttribute("placeholder") || ""} ${[...(el.labels || [])].map((l) => l.textContent || "").join(" ")}`.toLowerCase();
    return type === "password" || /(^|\s)(current-password|new-password|one-time-code|cc-number|cc-csc|cc-exp)/.test(ac) || /\b(password|passcode|cvv|cvc|card ?number|security code|one.?time code|otp)\b/.test(label);
  };
  // Listed anywhere: the page, an open shadow part or a same-site frame.
  const find = (root) => {
    const hit = root.querySelector(`[data-izuki-id="${CSS.escape(id)}"]`);
    if (hit) return hit;
    for (const host of root.querySelectorAll("*")) if (host.shadowRoot) { const h = find(host.shadowRoot); if (h) return h; }
    for (const f of root.querySelectorAll("iframe,frame")) { try { const h = f.contentDocument && find(f.contentDocument); if (h) return h; } catch {} }
    return null;
  };
  const el = find(document);
  if (!el) return false;
  if (secret(el)) return "secret";
  // Checked inside the page at the moment of acting: the tab may have moved
  // on between the background's check and this call.
  if (!same(el)) return "moved";
  el.scrollIntoView({ block: "center" });
  el.focus();
  try { globalThis.__izukiBubbleDodge?.(el.getBoundingClientRect()); } catch {}
  // Focusing runs the page's own code: still the same box, and still not a
  // secret one, right before writing.
  if (!el.isConnected || !same(el)) return "moved";
  if (secret(el)) return "secret";
  if (el.isContentEditable) {
    document.execCommand("selectAll", false);
    document.execCommand("insertText", false, text);
    return true;
  }
  // A custom drop-down: opened if need be, then the option with that name
  // clicked, and checked that the drop-down shows it.
  if ((el.getAttribute("role") || "").toLowerCase() === "combobox" && !el.matches("input,textarea,[contenteditable=true]")) {
    const want = text.trim().toLowerCase();
    const options = () => {
      const lists = `${el.getAttribute("aria-controls") || ""} ${el.getAttribute("aria-owns") || ""}`.split(/\s+/).filter(Boolean).map((i) => el.getRootNode().getElementById?.(i)).filter(Boolean);
      return (lists.length ? lists : [el.ownerDocument]).flatMap((l) => [...l.querySelectorAll('[role="option"]')])
        .filter((o) => { const r = o.getBoundingClientRect(), st = getComputedStyle(o); return r.width > 0 && r.height > 0 && st.visibility !== "hidden" && st.display !== "none"; });
    };
    const later = () => new Promise((r) => setTimeout(r, 150));
    const key = () => [el.innerText, el.value, ...["aria-expanded", "aria-activedescendant"].map((x) => el.getAttribute(x))].join("|");
    return (async () => {
      if (!options().length) { el.click(); await later(); }
      const all = options(), say = (o) => (o.innerText || "").trim().toLowerCase();
      const pick = all.find((o) => say(o) === want) || all.find((o) => say(o).includes(want));
      if (!pick) return "no_choice";
      const before = key();
      pick.click();
      await later();
      return key() !== before || pick.getAttribute("aria-selected") === "true" || !pick.isConnected ? true : "unchanged";
    })();
  }
  // A list: chosen by what the person reads (or the option's value).
  if (el.tagName === "SELECT") {
    const want = text.trim().toLowerCase();
    const option = [...el.options].find((o) => o.text.trim().toLowerCase() === want || o.value.toLowerCase() === want)
      || [...el.options].find((o) => o.text.trim().toLowerCase().includes(want));
    if (!option || option.disabled) return "no_choice";
    el.value = option.value;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return el.value === option.value;
  }
  // A custom slider: arrow keys, a step at a time, until it reads the number.
  if (["slider", "spinbutton"].includes((el.getAttribute("role") || "").toLowerCase()) && el.tagName !== "INPUT") {
    const want = Number(text), now = () => Number(el.getAttribute("aria-valuenow"));
    const press = (key) => { for (const t of ["keydown", "keyup"]) el.dispatchEvent(new KeyboardEvent(t, { key, code: key, bubbles: true, cancelable: true, composed: true })); };
    for (let i = 0; Number.isFinite(want) && i < 200 && now() !== want; i++) {
      const was = now(), key = was < want ? "ArrowRight" : "ArrowLeft";
      press(key);
      const is = now();
      if (is === was) break;
      if ((was < want) !== (is < want) && is !== want) {
        if (Math.abs(was - want) < Math.abs(is - want)) press(key === "ArrowRight" ? "ArrowLeft" : "ArrowRight");
        break;
      }
    }
    return now() === want ? true : "slider:" + (el.getAttribute("aria-valuetext") || now());
  }
  // Frameworks (React, Vue…) watch the native setter and input events.
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value");
  if (setter && setter.set) setter.set.call(el, text);
  else el.value = text;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}

/** Press YouTube's own visible ad-skip button, only while this tab is in front. */
function skipAd() {
  // Only YouTube, and only inside its player: a page's own "Skip" link is not
  // an ad. One query; each button is checked by its visible label.
  if (!/(^|\.)youtube\.com$/i.test(location.hostname)) return { skipped: false };
  const inFront = () => document.visibilityState === "visible" && document.hasFocus();
  if (!inFront()) return { skipped: false };
  const player = document.querySelector("#movie_player, .html5-video-player");
  if (!player) return { skipped: false };
  /** Is this exactly one of YouTube's ad-skip labels? */
  const skipName = (value) => {
    const name = String(value || "").toLowerCase().replace(/[^a-z0-9]+$/g, "").trim();
    return ["skip", "skip ad", "skip ads", "skip advertisement"].includes(name);
  };
  /** The first visible label on this button that means "skip this ad". */
  const labelOf = (el) => {
    for (const value of [el.getAttribute("aria-label"), el.textContent]) {
      const raw = String(value || "").replace(/\s+/g, " ").trim();
      if (raw && skipName(raw)) return raw.slice(0, 80);
    }
    return "";
  };
  for (const el of player.querySelectorAll('button, [role="button"]')) {
    if (el.disabled || el.getAttribute("aria-disabled") === "true") continue;
    const r = el.getBoundingClientRect();
    const st = getComputedStyle(el);
    if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) continue;
    if (st.visibility === "hidden" || st.display === "none" || Number(st.opacity) === 0) continue;
    const label = labelOf(el);
    if (!label) continue;
    // Last check at the click itself, not only when the job arrived: a tab
    // switch in between must not click in the background.
    if (!inFront()) return { skipped: false };
    el.click();
    return { skipped: true, label };
  }
  return { skipped: false };
}

// ---- stay connected --------------------------------------------------------
chrome.runtime.onStartup.addListener(loop);
chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create("izuki", { periodInMinutes: 0.5 });
  loop();
});
chrome.alarms.onAlarm.addListener(loop);
loop();
