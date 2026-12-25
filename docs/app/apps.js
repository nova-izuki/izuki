// Izuki in the user's own apps, straight from the phone — Gmail, Calendar,
// Drive, Slack, GitHub, Blackboard and hundreds more, through Composio's
// Tool Router. This is the same protocol the PC uses (src-tauri/src/composio.rs),
// so the two behave identically.
//
// Why this can live in a browser at all: Composio echoes the caller's Origin on
// authenticated calls, so no proxy or server is needed. Each person uses their
// own free Composio key and nothing is hosted by Izuki.
//
// Kept light on the AI: rather than stuffing hundreds of tool definitions into
// the prompt, the model *searches* for what it needs, gets back just those
// tools, runs one, sees the result and answers. The model speaks a tiny JSON
// protocol, so it works with every brain.
//
// Two rules that matter more than they look:
//   1. Nothing about the user's data may be claimed until a tool has really
//      run. A search only finds *tools*; it does not open the mailbox, and a
//      model left to itself will invent an inbox and then insist it "checked it
//      directly". So an answer with no tool behind it is sent back, and if it
//      still won't look we say so honestly instead of guessing.
//   2. Every question reads afresh. An app-wide cached answer can answer a
//      different question with unrelated data.
//
// Nothing is sent, posted, deleted or bought without the user saying yes.

(() => {
  "use strict";

  const API = "https://backend.composio.dev/api/v3";
  /** Look/act rounds for one request. */
  const MAX_ROUNDS = 6;
  /** Never keep them waiting for minutes. */
  const BUDGET_MS = 70000;
  /** How long a cached answer counts as current. */
  const SNAPSHOT_MINS = 5;
  const KEPT = 8;

  const KEY = "composio";
  const USER = "composioUser";

  const read = (k) => {
    try {
      return localStorage.getItem("izuki." + k) || "";
    } catch {
      return "";
    }
  };
  const write = (k, v) => {
    try {
      localStorage.setItem("izuki." + k, v);
    } catch {}
  };
  const forget = (k) => {
    try {
      localStorage.removeItem("izuki." + k);
    } catch {}
  };

  const key = () => read(KEY).trim();
  const configured = () => !!key();

  // ------------------------------------------------------------- transport
  const sessionId = { id: null, for: "" };

  async function post(path, body, useKey) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
    const res = await fetch(API + path, {
      method: "POST",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json", "x-api-key": useKey },
      body: JSON.stringify(body),
    });
    const v = await res.json().catch(() => null);
    if (!res.ok) {
      const msg =
        v?.error?.message || v?.message || v?.error || res.statusText || "no details";
      throw new Error(`Composio answered ${res.status}: ${msg}`);
    }
    return v;
    } finally { clearTimeout(timer); }
  }

  /** This phone's Composio user — made once and kept. */
  function userId() {
    let id = read(USER);
    if (!id) {
      const rand = crypto.randomUUID ? crypto.randomUUID().replace(/-/g, "") : String(Date.now()) + Math.random().toString(36).slice(2);
      id = "izuki-" + rand.slice(0, 20);
      write(USER, id);
    }
    return id;
  }

  const STOPPED = "izuki-apps-stopped";
  async function session(fresh, stopped = () => false) {
    const k = key();
    if (!fresh && sessionId.id && sessionId.for === k) return sessionId.id;
    // No premium (paid-per-call) tools: Izuki stays free.
    if (stopped()) throw new Error(STOPPED);
    const v = await post("/tool_router/session", { user_id: userId(), premium_usage: false }, k);
    if (!v.session_id) throw new Error("Composio gave no session");
    sessionId.id = v.session_id;
    sessionId.for = k;
    return v.session_id;
  }

  /** Call the router, making a new session once if the old one expired. */
  async function router(action, body, stopped = () => false) {
    const k = key();
    const go = async (fresh) => {
      if (stopped()) throw new Error(STOPPED);
      const id = await session(fresh, stopped);
      if (stopped()) throw new Error(STOPPED);
      return post(`/tool_router/session/${id}/${action}`, body, k);
    };
    try {
      return await go(false);
    } catch (e) {
      if (/^Composio answered 404\b/.test(String(e.message))) {
        return await go(true);
      }
      throw e;
    }
  }

  // ----------------------------------------------------------------- setup
  /** Check a key works (the Settings "Test" button), before it is saved. */
  async function testKey(candidate) {
    const v = await post("/tool_router/session", { user_id: userId(), premium_usage: false }, candidate.trim());
    if (!v.session_id) throw new Error("Composio didn't accept that key");
    return true;
  }

  function saveKey(value) {
    const k = String(value || "").trim();
    if (k) write(KEY, k);
    else forget(KEY);
    sessionId.id = null;
    sessionId.for = "";
    snaps.clear();
  }

  /** This phone's linked apps (toolkit slugs like "gmail"). */
  async function connected() {
    if (!configured()) return [];
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
    const res = await fetch(`${API}/connected_accounts?user_ids=${encodeURIComponent(userId())}&statuses=ACTIVE&limit=100`, {
      signal: ctrl.signal,
      headers: { "x-api-key": key(), Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`Composio answered ${res.status}`);
    const v = await res.json().catch(() => ({}));
    const out = (v.items || [])
      .map((c) => c?.toolkit?.slug || c?.toolkit_slug)
      .filter(Boolean)
      .map((s) => s.toLowerCase());
    return [...new Set(out)].sort();
    } finally { clearTimeout(timer); }
  }

  /** A sign-in page for one app. */
  async function link(toolkit, stopped = () => false) {
    const v = await router("link", { toolkit: String(toolkit).trim().toLowerCase() }, stopped);
    const url = v.redirect_url || v.data?.redirect_url || "";
    if (!url) throw new Error(`Composio couldn't make a sign-in link for ${toolkit}`);
    return url;
  }

  // ------------------------------------------------------------- snapshots
  // The last finished answer per app, so a repeat question costs no AI.
  const snaps = new Map();

  const nowMins = () => Math.floor(Date.now() / 60000);

  const ago = (then) => {
    const n = nowMins() - then;
    if (n <= 0) return "just now";
    if (n === 1) return "a minute ago";
    if (n < 60) return `${n} minutes ago`;
    return `${Math.floor(n / 60)} hours ago`;
  };

  function snapPut(app, text) {
    snaps.set(app, { at: nowMins(), text });
    while (snaps.size > KEPT) snaps.delete(snaps.keys().next().value);
  }

  /** The app a read-only question is about, if we recognise it. */
  const APPS = [
    ["inbox", "gmail"], ["gmail", "gmail"], ["email", "gmail"], ["mail", "gmail"],
    ["calendar", "googlecalendar"], ["diary", "googlecalendar"], ["schedule", "googlecalendar"],
    ["drive", "googledrive"], ["cloud file", "googledrive"], ["notion", "notion"],
    ["notes", "notion"], ["slack", "slack"], ["github", "github"], ["blackboard", "blackboard"],
    ["canvas", "canvas"], ["whatsapp", "whatsapp"], ["telegram", "telegram"], ["youtube", "youtube"],
  ];
  const askedApp = (said) => {
    const t = String(said || "").toLowerCase();
    return (APPS.find(([k]) => t.includes(k)) || [])[1] || null;
  };

  /**
   * A question that only *reads* — safe to answer from a snapshot. Anything
   * that sends, posts, changes or deletes is never served this way, however
   * innocent it sounds ("delete the last email" is not a question).
   */
  function isReadQuestion(said) {
    const t = String(said || "").toLowerCase();
    const READ = ["new", "unread", "latest", "any", "check", "what's in", "whats in", "read", "show me", "how many", "last "];
    const ACTS = [
      "send", "delete", "remove", "archive", "reply", "respond", "forward", "post",
      "schedule", "book", "move", "rename", "add ", "create", "update", "set ",
      "mark", "star", "unread it", "buy", "pay", "cancel", "confirm", "summarise",
      "summarize", "explain", "translate",
    ];
    if (ACTS.some((k) => t.includes(k))) return false;
    // "check again" / "refresh" means they want a fresh look, not the cache.
    if (["again", "refresh", "now", "re-", "update"].some((k) => t.includes(k))) return false;
    return READ.some((k) => t.includes(k));
  }

  /** The snapshot answer for a repeat read — no AI involved. */
  function snapAnswer(said) {
    const app = askedApp(said);
    if (!app || !isReadQuestion(said)) return null;
    const s = snaps.get(app);
    if (!s || nowMins() - s.at > SNAPSHOT_MINS) return null;
    return `${s.text}\n\n(That is what I read ${ago(s.at)} — say “check again” for a fresh look.)`;
  }

  // ------------------------------------------------------------- the model
  const PROMPT =
    "You are Izuki, the user's warm, quick AI companion, working in their apps " +
    "(email, calendar, files, chat apps, notes, social media and more) through tools. Work step by step. " +
    "Every reply is ONE JSON object and nothing else, one of:\n" +
    '{"search": "what you need to do, e.g. find unread emails from today"} — finds the right tools and ' +
    "tells you which apps are connected. Always search before using a tool you haven't seen.\n" +
    '{"run": {"tool": "TOOL_SLUG", "arguments": {…}}} — runs a tool you found, with arguments ' +
    "matching its schema. Add an account field with the discovered account ID when selecting an account; ask which one if ambiguous.\n" +
    '{"connect": "gmail"} — when a needed app isn\'t connected: gives the user a sign-in link.\n' +
    '{"ask": "Which account should I use?"} — ONLY a clarification question or a proposed draft awaiting approval, never a claim about account contents or completed actions.\n' +
    '{"reply": "what you say to the user"} — when you\'re done, or need to ask something.\n' +
    "Rules: keep replies short and friendly, plain text. Summarise results the way a person would " +
    '("You\'ve got 3 new emails — one from Sam about Friday…"), never dump raw data. NEVER send, post, ' +
    "reply, delete, pay, accept or change anything on the user's behalf unless their latest message " +
    'clearly says yes to exactly that — first show them the draft or what you\'ll do and ask "Want me to ' +
    'send it?". Reading and searching needs no permission. If a tool fails, try once another way, then ' +
    "tell them simply what went wrong.";

  /** The first JSON object in a reply (models wrap it in prose or fences). */
  function parseStep(raw) {
    const s = String(raw || "");
    const a = s.indexOf("{");
    const b = s.lastIndexOf("}");
    if (a < 0 || b <= a) return null;
    try {
      const v = JSON.parse(s.slice(a, b + 1));
      return v && typeof v === "object" && !Array.isArray(v) ? v : null;
    } catch {
      return null;
    }
  }

  const clip = (s, n) => (s.length <= n ? s : s.slice(0, n) + "…");

  function toolError(v) {
    for (const result of [v, v?.data]) {
      if (!result || typeof result !== "object") continue;
      if (result.error) return typeof result.error === "string" ? result.error : JSON.stringify(result.error);
      if (result.successful === false || result.success === false) return "The app reported that the request failed.";
    }
    return v?.data == null ? "The app returned no result." : null;
  }

  const pretty = (app) =>
    ({
      gmail: "Gmail",
      googlecalendar: "Google Calendar",
      googledrive: "Google Drive",
      googledocs: "Google Docs",
      googlesheets: "Google Sheets",
      outlook: "Outlook",
      github: "GitHub",
      linkedin: "LinkedIn",
      youtube: "YouTube",
    })[app] ||
    app.charAt(0).toUpperCase() + app.slice(1);

  /** The search result, trimmed to what the model needs to pick and call. */
  function describeSearch(v) {
    let s = "";
    const wanted = [];
    for (const r of v.results || []) {
      const tools = r.primary_tool_slugs || [];
      if (tools.length) s += `Tools for this: ${tools.join(", ")}\n`;
      if (r.execution_guidance) s += `How: ${clip(r.execution_guidance, 600)}\n`;
      const steps = r.recommended_plan_steps || [];
      if (steps.length) s += `Plan: ${steps.slice(0, 6).map((x) => clip(String(x), 200)).join(" → ")}\n`;
      if ((r.known_pitfalls || []).length) s += `Watch out: ${clip(r.known_pitfalls.slice(0, 3).join("; "), 400)}\n`;
      wanted.push(...tools);
    }
    for (const c of v.toolkit_connection_statuses || []) {
      const on = c.has_active_connection === true;
      s += `App ${c.toolkit || "?"}: ${on ? "connected" : 'NOT connected — use {"connect": "<app>"}'}\n`;
      if (c.accounts?.length) s += `Accounts (ask which one when ambiguous): ${clip(JSON.stringify(c.accounts.map(({ id, alias, current_user_info }) => ({ id, alias, current_user_info }))), 1200)}\n`;
    }
    const schemas = v.tool_schemas || {};
    for (const slug of wanted.slice(0, 4)) {
      if (schemas[slug]) s += `Schema ${slug}: ${clip(JSON.stringify(schemas[slug]), 1800)}\n`;
    }
    return clip(s || `Nothing found. ${clip(JSON.stringify(v.error || ""), 300)}`, 7000);
  }

  /** The first app a search said isn't linked yet. */
  const unconnected = (v) => {
    const bad = (v.toolkit_connection_statuses || []).find((c) => c.has_active_connection !== true);
    return bad?.toolkit ? String(bad.toolkit).toLowerCase() : null;
  };

  // ------------------------------------------------------------------ ask
  /**
   * Answer a request that needs the user's apps. `complete(messages)` runs the
   * phone's own brain. Returns {text, links}.
   */
  async function ask(history, complete, stopped = () => false) {
    if (!configured()) {
      return { text: "Link your apps in Settings first, and I can read and handle them from here.", links: [] };
    }
    // Phone chat stores {role, text}; desktop-style callers use content.
    // Preserve both assistant roles, so a follow-up has its actual context.
    const turns = history.map((t) => ({
      role: ["model", "assistant"].includes(t.role) ? "assistant" : "user",
      content: String(t.content ?? t.text ?? ""),
    })).filter((t) => t.content.trim());
    const last = [...turns].reverse().find((t) => t.role === "user")?.content || "";
    if (!last) return { text: "Tell me which app to check and what to look for.", links: [] };
    // A yes right after the draft just shown runs exactly that action, as it
    // was shown: stored here, never rebuilt by the model. Anything else drops it.
    const pending = shown;
    shown = null;
    const [latestTurn, beforeTurn] = [...turns].reverse();
    if (pending && Date.now() - pending.at < 10 * 60 * 1000 && latestTurn.role === "user" && beforeTurn?.role === "assistant"
      && beforeTurn.content.trim() === pending.draft.trim() && saidYes(last)) {
      return runApproved(pending, stopped);
    }
    if (ONLY_REPLIES_ASK.test(last)) return { text: waitingLine(), links: [] };
    const from = askedFrom(last);
    if (from !== undefined) return { text: watchFrom(from), links: [] };
    if (owedAsk(last)) return { text: await owedAnswer(stopped), links: [] };

    const messages = [{ role: "system", content: PROMPT }];
    messages.push(...turns.slice(-10));

    const links = [];
    let executed = false;
    let nagged = 0;
    let missing = null;
    let readApp = null;
    const began = Date.now();
    const unavailable = () => ({ text: "I couldn't verify a result from your apps. Open Settings → Your apps to check the connection, then try again.", links });

    // Discover tools immediately, saving an entire model round trip.
    try {
      const v = await router("search", { queries: [{ use_case: last }] }, stopped);
      missing = unconnected(v);
      messages.push({ role: "user", content: "[tool discovery — not account contents]\n" + describeSearch(v) });
    } catch (e) {
      if (stopped()) return { text: "Stopped.", links, stopped: true };
      return { text: "I couldn't reach your apps: " + e.message, links };
    }

    for (let round = 0; round < MAX_ROUNDS; round++) {
      if (Date.now() - began > BUDGET_MS) break;
      if (stopped()) return { text: "Stopped.", links, stopped: true };
      const raw = await complete(messages);
      if (stopped()) return { text: "Stopped.", links, stopped: true };
      const step = parseStep(raw);
      if (!step) return executed ? { text: String(raw || "").trim().replace(/`/g, ""), links } : unavailable();

      messages.push({ role: "assistant", content: JSON.stringify(step) });

      let seen;
      if (typeof step.ask === "string" && step.ask.trim()) return { text: step.ask.trim(), links };
      if (typeof step.reply === "string") {
        // An answer that never read anything is a guess, not an answer.
        if (!executed && nagged < 1) {
          nagged++;
          messages.push({
            role: "user",
            content:
              "You have not read anything yet. Searching only finds which tools exist — it does not open " +
              'the app, so you cannot know what is in the user\'s inbox, calendar or files. Either ' +
              '{"run": {"tool": …, "arguments": {…}}} to really call a tool and read its result, or ' +
              '{"connect": "<app>"} if that app is not linked yet. Until a tool has run, do not describe ' +
              "the user's data.",
          });
          continue;
        }
        if (!executed) {
          // It still will not look. Say so honestly instead of inventing.
          if (!missing) return unavailable();
          const app = missing;
          try {
            links.push([pretty(app), await link(app, stopped)]);
          } catch {}
          if (stopped()) return { text: "Stopped.", links: [], stopped: true };
          return {
            text: `I couldn't actually open your ${pretty(app)} just now, so I don't want to guess at what's in there. Sign in with the link (just once), then ask me again.`,
            links,
          };
        }
        const text = step.reply.trim();
        if (readApp) snapPut(readApp, text);
        return { text, links };
      } else if (typeof step.search === "string") {
        try {
          const v = await router("search", { queries: [{ use_case: step.search }] }, stopped);
          missing = missing || unconnected(v);
          seen = describeSearch(v);
        } catch (e) {
          seen = `Search failed: ${e.message}`;
        }
      } else if (typeof step.connect === "string") {
        const app = String(step.connect).trim().toLowerCase();
        try {
          const url = await link(app, stopped);
          links.push([pretty(app), url]);
          return {
            text: `I need access to your ${pretty(app)} first — sign in with the link (just once), then ask me again.`,
            links,
          };
        } catch (e) {
          if (stopped()) return { text: "Stopped.", links: [], stopped: true };
          seen = `Couldn't make a sign-in link: ${e.message}`;
        }
      } else if (step.run && typeof step.run === "object") {
        if (stopped()) return { text: "Stopped.", links, stopped: true };
        // A failed latest operation invalidates any earlier success in this turn.
        executed = false;
        const tool = String(step.run.tool || "");
        const args = step.run.arguments && typeof step.run.arguments === "object" ? step.run.arguments : {};
        if (needsYes(tool, args)) {
          // Shown, never run from here: only the yes path above runs a change.
          const key = actionKey(tool, args, step.run.account);
          const draft = recentNote(key) + addressNote(tool, args, turns) + draftOf(tool, args, step.run.account);
          shown = { key, tool, args, account: step.run.account, at: Date.now(), draft };
          return { text: draft, links };
        }
        try {
          const v = await router("execute", { tool_slug: tool, arguments: args,
            ...(typeof step.run.account === "string" ? { account: step.run.account } : {}) }, stopped);
          const failure = toolError(v);
          if (failure) {
            seen = `${tool} failed: ${failure}`;
          } else {
            executed = true;
            readApp = String(tool).split("_")[0].toLowerCase();
            seen = `${tool} result: ${clip(JSON.stringify(v.data ?? v), 6000)}`;
          }
        } catch (e) {
          seen = `${tool} failed: ${e.message}`;
        }
      } else {
        seen = "That wasn't one of the four JSON shapes — reply with search, run, connect or reply.";
      }
      messages.push({ role: "user", content: `[tool output]\n${seen}` });
    }

    if (!executed) return unavailable();
    if (stopped()) return { text: "Stopped.", links, stopped: true };
    // Out of steps: say what it got to rather than nothing.
    messages.push({ role: "user", content: 'Out of steps — reply now with what you found or did, as {"reply": …}.' });
    const raw = await complete(messages);
    if (stopped()) return { text: "Stopped.", links, stopped: true };
    const step = parseStep(raw);
    const text = (step && typeof step.reply === "string" ? step.reply : String(raw || "")).trim().replace(/`/g, "");
    if (readApp) snapPut(readApp, text);
    return { text, links };
  }

  // ------------------------------------------------- the yes before a change
  // The PC's hard gate (composio.rs changes / needs_yes / approved), here too:
  // a tool that sends, posts, deletes or changes runs only when that exact
  // draft was just shown and their latest words are a clear yes. The prompt
  // asks the model for this; the gate makes sure.
  const DOES = ["SEND", "REPLY", "POST", "FORWARD", "DELETE", "REMOVE", "TRASH", "ARCHIVE", "CREATE", "UPDATE", "PATCH", "MODIFY",
    "MOVE", "PAY", "PURCHASE", "BUY", "ACCEPT", "DECLINE", "INVITE", "PUBLISH", "COMMENT", "SHARE", "ADD", "INSERT",
    "SCHEDULE", "CANCEL", "MARK", "LABEL", "STAR", "UPLOAD", "RENAME", "TRANSFER", "SUBMIT", "TWEET", "RETWEET", "LIKE",
    "FOLLOW", "UNFOLLOW", "EDIT", "SET", "APPLY", "ASSIGN", "CLOSE", "MERGE", "WRITE", "REACT", "PIN", "MUTE", "BLOCK",
    "SUBSCRIBE", "UNSUBSCRIBE", "INSTALL", "REVOKE", "APPROVE", "REJECT", "RESPOND", "CHARGE", "REFUND", "BOOK"];
  const TIDY = ["STAR", "UNSTAR", "STARRED", "LABEL", "LABELS", "ARCHIVE", "UNARCHIVE", "MARK", "PIN", "UNPIN", "FLAG", "UNFLAG", "SNOOZE"];
  const ALONGSIDE = ["ADD", "REMOVE", "CREATE", "MODIFY", "UPDATE", "PATCH", "SET", "APPLY", "BATCH"];
  const toolWords = (tool) => String(tool || "").toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  function needsYes(tool, args = {}) {
    // A label change that moves mail to Trash is a delete, whatever the tool is called.
    if (/"(?:TRASH|SPAM)"/i.test(JSON.stringify(args ?? {}))) return true;
    const w = toolWords(tool);
    const has = (x) => w.includes(x);
    // Only making or saving a draft is free.
    if (has("DRAFT") && (has("CREATE") || has("SAVE")) && !has("SEND")) return false;
    if (!DOES.some(has)) return false;
    // Tidying their own items (star, label, archive, mark read) runs, unless something else changes too.
    const tidies = w.some((x) => TIDY.includes(x));
    const other = w.some((x) => !TIDY.includes(x) && !ALONGSIDE.includes(x) && DOES.includes(x));
    return !(tidies && !other);
  }
  // A clear yes is made only of yes words with at least one that approves
  // ("yes, send it", "go ahead", "please do"): "send me the draft again first",
  // "ok don't send it" or "ok thanks" is not one.
  const YES_CORE = ["yes", "yeah", "yep", "yup", "sure", "send", "post", "do", "confirm", "confirmed", "approve", "approved", "allow"];
  const YES_FILL = ["ok", "okay", "good", "perfect", "fine", "great", "it", "please", "sounds", "looks", "thanks", "thank", "now", "that", "this"];
  const YES_NO = ["no", "not", "don't", "dont", "wait", "stop", "change", "instead", "but", "cancel", "hold", "never", "later"];
  function saidYes(said) {
    const words = String(said || "").toLowerCase().replace(/[\u2018\u2019]/g, "'").split(/[^\p{L}\p{N}']+/u).map((w) => w.replace(/^'+|'+$/g, "")).filter(Boolean);
    // A question ("do you send it?") is never a yes.
    if (!words.length || said.includes("?") || words.some((w) => YES_NO.includes(w))) return false;
    // "go" approves only as "go ahead" ("go away", "go right away" are no yes); "you" only in "thank you".
    const go = (w, i) => (w === "go" && words[i + 1] === "ahead") || (w === "ahead" && words[i - 1] === "go");
    const fine = (w, i) => YES_CORE.includes(w) || YES_FILL.includes(w) || go(w, i) || (w === "you" && words[i - 1] === "thank")
      || (w === "right" && words[i + 1] === "away") || (w === "away" && words[i - 1] === "right");
    return words.every(fine) && words.some((w, i) => YES_CORE.includes(w) || go(w, i));
  }
  /** Done (or maybe done) in the last ten minutes: a repeat is pointed out before another yes. */
  const recent = new Map();
  const recentNote = (key) => (Date.now() - (recent.get(key) || 0) < 10 * 60 * 1000
    ? "Heads up: I did this exact thing a few minutes ago (or may have). Check before you say yes again.\n" : "");

  /** Run the action the person just approved, exactly as it was shown. */
  async function runApproved(a, stopped) {
    if (stopped()) return { text: "Stopped.", links: [], stopped: true };
    const verb = String(a.tool).toLowerCase().replace(/_/g, " ");
    recent.set(a.key, Date.now());
    const gen = replyGen;
    try {
      const v = await router("execute", { tool_slug: a.tool, arguments: a.args,
        ...(typeof a.account === "string" ? { account: a.account } : {}) }, stopped);
      const failure = toolError(v);
      if (failure) {
        recent.delete(a.key);
        return { text: `That didn't go through (${verb}): ${failure}`, links: [] };
      }
      if (gen === replyGen) watchReply(a.tool, a.args, Date.now(), a.account);
      return { text: `Done: ${pretty(String(a.tool).split("_")[0].toLowerCase())} confirmed it (${verb}).`, links: [] };
    } catch (e) {
      if (e.message === STOPPED) { recent.delete(a.key); return { text: "Stopped.", links: [], stopped: true }; }
      if (/^Composio answered 4/.test(String(e.message))) {
        recent.delete(a.key);
        return { text: `That didn't go through (${verb}): ${e.message}`, links: [] };
      }
      return { text: "I sent it, but no confirmation came back, so it may have gone through. Check before you ask me again.", links: [] };
    }
  }
  const tidyArgs = (v) => typeof v === "string" ? v.split("\n").map((l) => l.trim().split(/\s+/).join(" ")).join("\n").trim()
    : Array.isArray(v) ? v.map(tidyArgs)
    : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, tidyArgs(v[k])])) : v;
  const actionKey = (tool, args, account) => JSON.stringify([String(tool).toUpperCase(), tidyArgs(args), account || ""]);
  /** The draft that was shown, which a yes approves: {key, at}. */
  let shown = null;

  /** An email to someone they never typed is flagged on the draft (a wrong pick, or an address planted in an email it read). */
  function addressNote(tool, args, turns) {
    if (!String(tool).toUpperCase().startsWith("GMAIL_") || !needsYes(tool)) return "";
    const typed = new Set(turns.filter((t) => t.role === "user").flatMap((t) => t.content.split(/[^A-Za-z0-9._%+\-@]+/).map(address).filter(Boolean)));
    const picked = [];
    for (const k of ["recipient_email", "to", "extra_recipients", "cc", "bcc"]) {
      const v = args[k];
      const list = typeof v === "string" ? v.split(",") : Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
      for (const a of list.map(address).filter(Boolean)) if (!typed.has(a) && !picked.includes(a)) picked.push(a);
    }
    if (!picked.length) return "";
    return picked.length === 1
      ? `Check the address: you didn't type ${picked[0]} yourself, I picked it. Say yes only if that's the right person.\n`
      : `Check the addresses: you didn't type ${picked.join(", ")} yourself, I picked them. Say yes only if they're right.\n`;
  }

  /** What they're asked before a change: all of it, since a yes runs exactly this. */
  function draftOf(tool, args, account) {
    const used = new Set();
    const text = (v) => (Array.isArray(v) ? v.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(", ") : typeof v === "string" ? v.trim() : JSON.stringify(v));
    const empty = (v) => v == null || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && !v.length);
    const pick = (keys) => {
      const k = keys.find((x) => !used.has(x) && !empty(args[x]));
      if (!k) return "";
      used.add(k);
      return text(args[k]);
    };
    const lines = [`Here's what I'd do in ${pretty(String(tool).split("_")[0].toLowerCase())} (${String(tool).toLowerCase().replace(/_/g, " ")}):`];
    if (typeof account === "string" && account.trim()) lines.push(`From: ${account.trim()}`);
    for (const [label, keys] of [["To", ["recipient_email", "to", "recipient", "channel", "chat_id", "email", "attendees"]],
      ["Also to", ["extra_recipients"]], ["Cc", ["cc"]], ["Bcc", ["bcc"]], ["Subject", ["subject", "title", "summary", "name"]]]) {
      const v = pick(keys);
      if (v) lines.push(`${label}: ${v}`);
    }
    const body = pick(["body", "message_body", "message", "text", "content", "description", "comment"]);
    for (const k of Object.keys(args)) if (!used.has(k) && !empty(args[k])) lines.push(`${k}: ${text(args[k])}`);
    const tw = toolWords(tool);
    const sends = tw.some((x) => ["SEND", "REPLY", "FORWARD", "POST"].includes(x)) && !tw.some((x) => ["UPDATE", "EDIT", "PATCH", "MODIFY", "SET", "DELETE", "REMOVE"].includes(x));
    if (!sends) for (const k of Object.keys(args)) if (!used.has(k) && empty(args[k])) lines.push(`${k}: (set to empty)`);
    return lines.join("\n") + (body ? `\n\n${body}` : "") + "\n\nWant me to go ahead? Say “yes, send it” — or tell me what to change.";
  }

  // ------------------------------------------------------ waiting for a reply
  // The phone's half of replywatch.rs: an email this phone sent is watched
  // for the answer (checked when Izuki is open, at most every ten minutes),
  // for two weeks or until they reply. Read-only: it never answers anyone.
  const WAITS = "replyWaits";
  const WAIT_CHECKED = "replyChecked";
  const GIVE_UP_MS = 14 * 24 * 3600 * 1000;
  const REPLIES_ASK = /\b(?:any repl(?:y|ies)|(?:did|has|have) (?:anyone|anybody|they) (?:replied|reply|answered|answer)|who(?: hasn'?t| has|'?s)? replied|(?:who|what) am i waiting on|waiting for replies)\b/i;
  /** Only the question itself ("any replies yet?") is answered from the list; "email Sam and ask who has replied" is a job. */
  const ONLY_REPLIES_ASK = new RegExp("^\\s*(?:hey (?:izuki|nova),?\\s*)?(?:" + REPLIES_ASK.source + ")(?:\\s+(?:yet|to my emails?))?[\\s?.!]*$", "i");
  /** Gmail tools whose recipient is in the arguments. shortcut: a sent draft (GMAIL_SEND_DRAFT) names no recipient, so it isn't watched. */
  const WATCHED = ["GMAIL_SEND_EMAIL", "GMAIL_REPLY_TO_THREAD"];

  /** The plain address in "Maya <maya@x.com>", only when it really is one (it goes into a search). */
  function address(s) {
    const str = String(s || "").trim();
    const m = /<([^<>]*)>\s*$/.exec(str);
    const a = (m ? m[1] : str).trim().toLowerCase().replace(/[.,;:!?]+$/, "");
    return /^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(a) ? a : null;
  }
  const waits = () => {
    try {
      const v = JSON.parse(read(WAITS) || "[]");
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  };
  const openWait = (w, now) => !w.repliedAt && now - w.sentAt < GIVE_UP_MS;

  // "Tell me when sam@x.com emails me" (replywatch.rs from_request): a watch
  // for their next email, with nothing sent first.
  const FROM_NOT = ["my", "the", "a", "an", "some", "any", "someone", "somebody", "anyone", "anybody", "everyone", "everybody",
    "they", "them", "he", "she", "him", "her", "it", "this", "that", "people", "who", "me", "i", "you", "we", "our", "your"];
  /** An address, or a name or domain Gmail's from: finds — letters, digits and . - _ ' only (it goes into a search). */
  function sender(s) {
    const a = address(s);
    if (a) return a;
    const words = String(s || "").trim().replace(/^["“”]+|["“”]+$/g, "").toLowerCase().split(/\s+/).filter(Boolean);
    return words.length && words.length <= 3 && !FROM_NOT.includes(words[0]) && words.every((w) => w.length >= 2 && /^[a-z0-9.\-_']+$/.test(w)) ? words.join(" ") : null;
  }
  const ASK_WHEN = ["tell me when ", "let me know when ", "notify me when ", "alert me when ", "ping me when ", "tell me if ", "let me know if ", "notify me if "];
  const ASK_LEAD = ["hey", "izuki", "nova", "please", "can", "could", "would", "you", "ok", "okay", "and"];
  const MAIL_FROM = ["i get an email from ", "i get a email from ", "i get email from ", "i get an e-mail from ", "i receive an email from ",
    "i get mail from ", "i get a reply from ", "there's an email from ", "there is an email from ", "an email from ", "an email comes in from ", "email from "];
  const MAIL_ARRIVES = [" comes in", " arrives", " comes", " gets here", " lands"];
  const MAIL_BY = [" emails me", " e-mails me", " emails me back", " emails back", " emails", " email me", " mails me", " writes to me", " writes me",
    " writes back", " replies to me", " replies", " gets back to me", " answers my email", " answers me"];
  /** The sender in "tell me when Sam emails me": who, null when it names nobody Gmail can find, undefined when it isn't that request. */
  function askedFrom(said) {
    const t = String(said || "").trim().replace(/[.!?]+$/, "").toLowerCase().replace(/\u2019/g, "'");
    let at = -1, ask = "";
    for (const a of ASK_WHEN) { const i = t.indexOf(a); if (i >= 0) { at = i; ask = a; break; } }
    if (at < 0 || !t.slice(0, at).split(/[^\p{L}\p{N}]+/u).filter(Boolean).every((w) => ASK_LEAD.includes(w))) return undefined;
    const rest = t.slice(at + ask.length).trim();
    const f = MAIL_FROM.find((x) => rest.startsWith(x));
    let who;
    if (f) {
      const x = rest.slice(f.length);
      const end = MAIL_ARRIVES.find((s) => x.endsWith(s));
      who = end ? x.slice(0, -end.length) : x;
    } else {
      const b = MAIL_BY.find((x) => rest.endsWith(x));
      if (!b) return undefined;
      who = rest.slice(0, -b.length);
    }
    return sender(who);
  }
  function watchFrom(who, now = Date.now()) {
    if (!who) return "Who should I watch for? Say their email address or name, like “tell me when sam@example.com emails me”. (Replies to emails I send for you are watched already.)";
    if (!configured()) return "I can watch your inbox once Gmail is linked: open Apps, connect Gmail, then ask me again.";
    const all = waits();
    const day = 24 * 3600 * 1000;
    const had = all.find((w) => w.incoming && w.to === who && openWait(w, now));
    if (had) {
      const n = Math.ceil((GIVE_UP_MS - (now - had.sentAt)) / day);
      return `I'm already watching for an email from ${who}, for ${n === 1 ? "1 day" : `${n} days`} more.`;
    }
    write(WAITS, JSON.stringify([{ to: who, subject: "", sentAt: now, incoming: true }, ...all.filter((x) => now - x.sentAt < GIVE_UP_MS)].slice(0, 30)));
    // Confirmed only once it's really saved (a full or blocked storage drops it silently).
    if (!waits().some((w) => w.incoming && w.to === who && w.sentAt === now)) return "I couldn't save that watch on this phone, so I'm not watching yet. Try again in a moment.";
    return `Okay, I'll tell you when an email from ${who} comes in. I look whenever Izuki is open on this phone, every ten minutes at most, for the next two weeks.`;
  }
  /** Three days and no answer: one nudge, with the words that get a follow-up drafted (replywatch.rs nudge). */
  const NUDGE_MS = 3 * 24 * 3600 * 1000;
  function nudgeLine(w, now) {
    if (w.incoming || w.nudged || !openWait(w, now) || now - w.sentAt < NUDGE_MS) return "";
    const days = Math.floor((now - w.sentAt) / (24 * 3600 * 1000));
    const what = w.subject ? `“${w.subject}”` : "your email";
    return `⏳ ${w.to} hasn't answered ${what} in ${days} days. Say “email ${w.to} a follow-up${w.subject ? ` about ${w.subject}` : ""}” and I'll draft one for you to check.`;
  }
  /** Gmail's search for their answer: mail from them since the send. */
  const waitQuery = (w) => `from:${w.to.includes(" ") ? `"${w.to}"` : w.to} after:${Math.floor(w.sentAt / 1000)}`;

  function watchReply(tool, args, now = Date.now(), account) {
    if (!WATCHED.includes(String(tool).toUpperCase())) return false;
    const to = address(args.recipient_email ?? args.to);
    if (!to) return false;
    const subject = String(args.subject || "").trim().slice(0, 120);
    const w = { to, subject, sentAt: now, ...(typeof account === "string" && account ? { account } : {}) };
    write(WAITS, JSON.stringify([w, ...waits().filter((x) => now - x.sentAt < GIVE_UP_MS)].slice(0, 30)));
    return true;
  }
  /** "Forget everything" forgets these too. */
  let replyGen = 0;
  function forgetReplies() {
    replyGen++;
    forget(WAITS);
    forget(WAIT_CHECKED);
  }

  /** Answers that came in since the last look: [{who, subject, snippet}], and nudges: [{nudge}]. */
  async function replies(now = Date.now()) {
    if (!configured()) return [];
    if (now - Number(read(WAIT_CHECKED) || 0) < 10 * 60 * 1000) return [];
    const pending = waits().filter((w) => openWait(w, now));
    if (!pending.length) return [];
    write(WAIT_CHECKED, String(now));
    const came = [];
    const told = new Set();
    const gen = replyGen;
    const broken = new Set();
    for (const w of pending) {
      const acct = w.account || "";
      if (broken.has(acct)) continue;
      let v;
      let failed = false;
      try {
        v = await router("execute", { tool_slug: "GMAIL_FETCH_EMAILS", arguments: { query: waitQuery(w), max_results: 3, include_payload: false, verbose: false },
          ...(w.account ? { account: w.account } : {}) });
      } catch {
        failed = true;
      }
      if (gen !== replyGen) return [];
      if (failed || toolError(v)) {
        broken.add(acct);
        continue;
      }
      const d = v?.data ?? v;
      const list = (d?.messages || d?.emails || []).filter((m) => !(m.labelIds || []).includes("SENT"));
      const m = list[list.length - 1];
      if (!m) {
        const nudge = nudgeLine(w, now);
        if (nudge) {
          const all = waits();
          const x = all.find((y) => y.to === w.to && y.sentAt === w.sentAt);
          if (x) x.nudged = true;
          write(WAITS, JSON.stringify(all));
          came.push({ nudge });
        }
        continue;
      }
      const who = String(m.sender || m.from || w.to).replace(/\s*<[^>]*>\s*$/, "").replace(/"/g, "").trim() || w.to;
      const snippet = String(m.preview?.body || m.snippet || m.messageText || "").replace(/\s+/g, " ").trim().slice(0, 200);
      const all = waits();
      const x = all.find((y) => y.to === w.to && y.sentAt === w.sentAt);
      // Only who answered is kept: what they wrote is shown once, never fed back to the AI.
      if (x) Object.assign(x, { repliedAt: now, who });
      write(WAITS, JSON.stringify(all));
      // Two emails to the same person, one answer: told once.
      const id = `${w.incoming ? "in" : "re"}|${m.messageId || m.id || `${who}|${snippet}`}`;
      if (told.has(id)) continue;
      told.add(id);
      came.push(w.incoming ? { who, subject: String(m.subject || "").trim(), snippet, incoming: true } : { who, subject: w.subject, snippet });
    }
    if (came.length) shown = null;
    return came;
  }

  /** For the morning brief: who this phone is still waiting on (names and subjects only). */
  const waitingFor = (now = Date.now()) => waits().filter((w) => !w.incoming && openWait(w, now)).map((w) => (w.subject ? `${w.to} (“${w.subject}”)` : w.to));

  /** "Any replies?" — what's still waiting, and who answered this week. */
  function waitingLine(now = Date.now()) {
    const all = waits();
    const named = (w) => (w.subject ? `${w.to} (“${w.subject}”)` : w.to);
    const waiting = all.filter((w) => !w.incoming && openWait(w, now)).slice(0, 5).map(named);
    const watching = all.filter((w) => w.incoming && openWait(w, now)).slice(0, 5).map((w) => w.to);
    const watch = watching.length ? `Watching for an email from ${watching.join(", ")}.` : "";
    const answered = all.filter((w) => !w.incoming && w.repliedAt && now - w.repliedAt < 7 * 24 * 3600 * 1000).slice(0, 3)
      .map((w) => (w.subject ? `${w.who || w.to} (“${w.subject}”)` : w.who || w.to));
    if (!waiting.length && !answered.length) return watch || "You're not waiting on any replies. When I send an email for you, I'll watch for the answer and tell you when it comes.";
    const out = [];
    if (answered.length) out.push(`Replied: ${answered.join("; ")}.`);
    out.push(waiting.length ? `Still waiting on ${waiting.join(", ")}.` : "Nobody else to wait for.");
    if (watch) out.push(watch);
    return out.join(" ");
  }

  // ------------------------------------------------ emails waiting on you
  // The phone's half of owed.rs: recent mail from people you haven't
  // answered. Read-only. Gmail can't search "not replied", so the inbox's
  // recent personal mail minus every thread you wrote in after it. It reads
  // the Gmail account this phone's apps use.
  const OWED_INBOX_Q = "in:inbox category:primary -from:me -unsubscribe -in:chats newer_than:14d";
  const OWED_SENT_Q = "in:sent newer_than:15d";
  const OWED_AUTOMATED = ["noreply", "no-reply", "no_reply", "donotreply", "do-not-reply", "notification", "mailer-daemon", "newsletter", "postmaster", "bounce"];
  const OWED_SKIP = ["SENT", "CATEGORY_PROMOTIONS", "CATEGORY_SOCIAL", "CATEGORY_UPDATES", "CATEGORY_FORUMS"];
  const OWED_NEED = ["need to reply", "need to respond", "need to answer", "have to reply", "have to respond", "have to answer", "should reply", "should respond",
    "should answer", "owe a reply", "owe an answer", "owe replies", "owe a response"];
  const OWED_NOT_DONE = ["haven't replied", "haven't answered", "haven't responded", "haven't i replied", "haven't i answered", "haven't i responded", "didn't reply",
    "didn't answer", "didn't respond", "didn't i reply", "didn't i answer", "forgot to reply", "forgot to answer", "forget to reply", "not replied to",
    "not answered", "still need a reply", "still need an answer"];
  const OWED_WAITING = ["waiting on me", "waiting for me", "waiting on my reply", "waiting for my reply", "waiting on my answer", "waiting for my answer",
    "waiting for a reply from me", "waiting on a reply from me", "waiting to hear back from me", "waiting to hear from me"];
  const OWED_WHICH = ["what", "which", "who", "anyone", "anybody", "anything", "any email", "any emails", "any mail", "do i", "did i", "have i", "emails", "list"];
  const OWED_NOT_THIS = ["remind", "draft", "write", "send", "compose", "forward", "to me", "to my email", "to my emails"];
  /** A routine the PC sets up, by the same words as routines.rs parse: "every hour", "hourly",
      "every weekday", "every morning", "daily", "every friday", or a time with "on weekdays". */
  const OWED_EVERY = /\b(?:every|each) hour\b|\bhourly\b|\bevery (?:weekday|work ?day|weekend|monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?\b/i;
  const OWED_DAILY = /\b(?:every|each) (?:day|morning|afternoon|evening|night)\b|\bdaily\b/i;
  // Like routines.rs time_in: a number with am/pm (or a.m./p.m.), or "at 8". "Noon" isn't a time there.
  const OWED_TIME = /\b\d{1,2}(?::\d{2})?\s*(?:am|pm)\b|\bat \d{1,2}(?::\d{2})?\b/i;
  const OWED_ON = /\bon (?:weekdays|workdays|weekends|mondays|tuesdays|wednesdays|thursdays|fridays|saturdays|sundays)\b/i;
  /** routines.rs leaves a question ("what…", "who…") to be answered now. */
  const OWED_QUESTION = /^\s*(?:what|when|where|which|who|why|how|does|is|are)\s/i;
  function owedSchedule(said) {
    // Read the way routines.rs reads it: one space between words, "a.m." as "am".
    const s = String(said || "").toLowerCase().replace(/[,!?]/g, " ").replace(/\b([ap])\.m\.?/g, "$1m").replace(/\s+/g, " ").trim();
    if (OWED_QUESTION.test(s)) return false;
    return OWED_EVERY.test(s) || OWED_DAILY.test(s) || (OWED_TIME.test(s) && OWED_ON.test(s));
  }
  /** "Every morning check who's waiting on me": a routine for the PC to set up, not a question for now. */
  const owedLater = (said) => owedQuestion(said) && owedSchedule(said);
  /** "What emails do I need to reply to?", "who's waiting on me?" (owed.rs asked), asked for now. */
  const owedAsk = (said) => owedQuestion(said) && !owedSchedule(said);
  function owedQuestion(said) {
    const s = " " + String(said || "").toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[?!,.]/g, " ").split(/\s+/).filter(Boolean).join(" ") + " ";
    // Whole phrases ("waiting for me", not "waiting for mechanic"); the job words are stems ("reminder").
    const has = (ws) => ws.some((w) => s.includes(" " + w + " "));
    if (OWED_NOT_THIS.some((w) => s.includes(" " + w))) return false;
    return has(OWED_WAITING) || ((has(OWED_NEED) || has(OWED_NOT_DONE)) && has(OWED_WHICH));
  }
  const owedMail = (m) => ({ thread: String(m.threadId || ""), from: String(m.sender || m.from || "").trim(), subject: String(m.subject || "").trim(),
    at: Date.parse(m.messageTimestamp || ""), labels: m.labelIds || [] });
  const owedMachine = (m) => OWED_AUTOMATED.some((w) => m.from.toLowerCase().includes(w)) || m.labels.some((l) => OWED_SKIP.includes(l));
  /** The newest email from a person in each thread you haven't written in since, and how many couldn't be judged. */
  function owedFrom(inbox, sent, sentMore) {
    // More sent mail than was read: only what's newer than the oldest dated one read can be
    // judged, and with none dated, nothing can (the floor is then +Infinity).
    let floor = -Infinity;
    if (sentMore) {
      const dated = sent.map((s) => s.at).filter(Number.isFinite);
      floor = dated.length ? Math.min(...dated) : Infinity;
    }
    const seen = new Set();
    const list = [];
    let unsure = 0;
    for (const m of [...inbox].sort((a, b) => (b.at || 0) - (a.at || 0))) {
      if (owedMachine(m) || seen.has(m.thread)) continue;
      seen.add(m.thread);
      if (!m.thread || !Number.isFinite(m.at) || m.at < floor) { unsure++; continue; }
      // Answered only by a dated reply at or after theirs; an undated one in the thread can't say.
      const mine = sent.filter((s) => s.thread === m.thread);
      if (mine.some((s) => Number.isFinite(s.at) && s.at >= m.at)) continue;
      if (mine.some((s) => !Number.isFinite(s.at))) { unsure++; continue; }
      list.push(m);
    }
    return { list, unsure };
  }
  function owedWhen(at, now) {
    const d = new Date(at), n = new Date(now);
    const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    if (d.toDateString() === n.toDateString()) return `today ${time}`;
    if (new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1).toDateString() === d.toDateString()) return `yesterday ${time}`;
    return d.toLocaleDateString([], { month: "short", day: "numeric" });
  }
  /** What to say (owed.rs say). */
  function owedLine(inbox, sent, inboxMore, sentMore, now = Date.now()) {
    const { list, unsure } = owedFrom(inbox, sent, sentMore);
    const scope = `checked the Gmail this phone uses at ${new Date(now).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
    let out;
    if (!list.length) {
      // Some couldn't be checked, or more inbox mail than was read: only what was read is known.
      out = unsure || inboxMore
        ? `I found nobody waiting on a reply among the emails I could check (${scope}).`
        : inbox.some((m) => !owedMachine(m))
        ? `Nobody's waiting on a reply: you've answered every email from a person in your inbox from the last two weeks (${scope}).`
        : `No emails from people in your inbox in the last two weeks, so nobody's waiting on you (${scope}).`;
    } else {
      const head = list.length === 1 ? "This email" : `These ${list.length} emails`;
      const lines = list.slice(0, 5).map((m) => `• ${m.from.replace(/\s*<[^>]*>\s*$/, "").replace(/"/g, "").trim() || m.from} — “${m.subject || "(no subject)"}” · ${owedWhen(m.at, now)}`);
      if (list.length > 5) lines.push(`…and ${list.length - 5} more.`);
      out = `${head} from the last two weeks may be waiting on a reply from you (${scope}):\n${lines.join("\n")}\nI can draft an answer to any of them for you to check before it's sent.`;
    }
    if (unsure) out += ` (${unsure} older one${unsure === 1 ? "" : "s"} I couldn't check against everything you sent.)`;
    if (inboxMore) out += " (I read the newest 15 emails from people in your inbox.)";
    return out;
  }
  async function owedAnswer(stopped) {
    const get = (query, max) => router("execute", { tool_slug: "GMAIL_FETCH_EMAILS", arguments: { query, max_results: max, include_payload: false, verbose: false } }, stopped);
    let a, b;
    try {
      [a, b] = await Promise.all([get(OWED_INBOX_Q, 15), get(OWED_SENT_Q, 50)]);
    } catch (e) {
      if (stopped()) throw e;
      return "I couldn't reach your email just now, so I can't say who's waiting on you.";
    }
    if (toolError(a) || toolError(b)) return "I couldn't check your email just now, so I can't say who's waiting on you.";
    const mails = (v) => { const d = v?.data ?? v; return (d?.messages || d?.emails || []).map(owedMail); };
    const more = (v) => !!(v?.data ?? v)?.nextPageToken;
    return owedLine(mails(a), mails(b), more(a), more(b));
  }

  window.izukiApps = {
    configured,
    key,
    saveKey,
    testKey,
    connected,
    link,
    ask,
    replies,
    forgetReplies,
    waitingFor,
    repliesAsk: REPLIES_ASK,
    fromAsk: (said) => askedFrom(said) !== undefined,
    owedAsk,
    owedLater,
    // Exposed for the tests, not for the app.
    _test: { parseStep, askedApp, isReadQuestion, snapAnswer, snapPut, describeSearch, unconnected, pretty, toolError, address, watchReply, waitQuery, waitingLine, askedFrom, owedAsk, owedLater, owedFrom, owedLine, router, needsYes, saidYes, addressNote, draftOf },
  };
})();
