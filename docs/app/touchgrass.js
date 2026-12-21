// 🌱 PC Missions: run your PC's work from your phone while you're out
// (the PC side is src-tauri/src/touch.rs, through the private link).
//
//   IzukiTouch.open(pcLink, { pass, onPair })   show it; ✕ closes it
//
// Your missions with their real results (Verified, Partly done, Blocked…),
// add one and start them, stop everything — and anything Izuki has ready to
// send or post, waiting for your yes: Approve runs exactly that draft once,
// Reject drops it. Only a phone paired with this PC (the Remote's pass) can
// use it; nothing here moves the PC's mouse.
(() => {
  "use strict";
  let root = null, base = "", pass = "", timer = 0, onPair = () => {}, lastWaiting = new Set();
  let vapid = "", pushOn = false;
  // Spoke into the team room: its answers are read out for a few minutes
  // (one after another, never over each other), with the app's own voice.
  let speakOut = null, voicedUntil = 0, spoken = Promise.resolve();
  const $ = (sel) => root.querySelector(sel);
  const auth = () => ({ Authorization: "Bearer " + pass, "Content-Type": "application/json" });
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  const STATE = {
    waiting: ["⏳", "Waiting"], paused: ["⏸", "Paused"], needs_screen: ["🖥️", "Needs the PC's screen"], running: ["⚙️", "Working on it…"], done: ["✅", "Verified"], needs_you: ["✋", "Needs you"],
    stopped: ["⏹", "Stopped"], partial: ["⚠️", "Partly done"], blocked: ["🔒", "Blocked"], failed: ["⚠️", "Failed"], unverified: ["❔", "Not verified"],
  };
  const APPROVAL = { waiting: "Waiting for you", sending: "Sending…", sent: "✅ Sent", rejected: "Rejected", failed: "⚠️ Didn't go through", expired: "Expired" };
  // A failure Izuki couldn't confirm either way (approvals.rs): it may have been sent.
  const approvalLabel = (a) => (a.state === "failed" && /^I couldn't confirm/.test(a.result || "") ? "❔ Not sure it went through" : APPROVAL[a.state] || a.state);

  const css = `
  .izt{position:fixed;inset:0;z-index:2147482001;background:#0b0d16;color:#fff;display:flex;flex-direction:column;font:14px system-ui,-apple-system,Segoe UI,sans-serif;overflow:auto}
  .izt[hidden],.izt section[hidden],.izt [hidden]{display:none}
  .izt header{display:flex;align-items:center;gap:8px;padding:12px;padding-top:max(12px,env(safe-area-inset-top));position:sticky;top:0;background:#0b0d16;z-index:1}
  .izt header b{flex:1;font-size:17px}
  .izt button{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:10px 12px;font:inherit;font-weight:600;touch-action:manipulation}
  .izt button:active{background:rgba(94,231,255,.3)}
  .izt section{margin:6px 12px 10px;padding:12px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);display:flex;flex-direction:column;gap:8px}
  .izt h3{margin:0;font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:rgba(255,255,255,.55)}
  .izt .now{font-size:15px;color:#dff9ff}
  .izt .muted{color:rgba(255,255,255,.5);font-size:12px}
  .izt .warn{color:#ffd27a;font-size:12.5px}
  .izt .stop{background:rgba(255,80,110,.35);border-color:rgba(255,80,110,.5)}
  .izt .go{background:rgba(94,231,255,.25);border-color:rgba(94,231,255,.5)}
  .izt .ok{background:rgba(52,211,153,.3);border-color:rgba(52,211,153,.6)}
  .izt .row{display:flex;gap:8px}
  .izt .row > *{flex:1}
  .izt input{min-width:0;background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:10px;font:inherit}
  .izt .card{padding:10px;border-radius:12px;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;gap:6px}
  .izt .card.ask{border-color:rgba(255,210,122,.55);background:rgba(255,210,122,.08)}
  .izt .draft{white-space:pre-wrap;font-size:13px;line-height:1.4;max-height:220px;overflow:auto}
  .izt .m{display:flex;gap:8px;align-items:flex-start}
  .izt .m .t{flex:1;min-width:0}
  .izt .m .t div:first-child{overflow-wrap:anywhere}
  .izt .m .x{padding:4px 8px;font-size:12px}
  .izt .note{margin:0 12px;min-height:18px;font-size:12.5px;color:#ffd27a}
  .izt .feed{display:flex;flex-direction:column;gap:6px;max-height:320px;overflow:auto}
  .izt .feed .msg{padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.25);overflow-wrap:anywhere;white-space:pre-wrap;line-height:1.35}
  .izt .feed .msg.me{background:rgba(94,231,255,.14);align-self:flex-end}
  .izt .feed .msg b{font-size:12px;color:#9fe9ff;margin-right:6px}
  .izt .safe{height:env(safe-area-inset-bottom)}`;

  function build() {
    const st = document.createElement("style");
    st.textContent = css;
    document.head.append(st);
    root = document.createElement("div");
    root.className = "izt";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "PC Missions — tasks and approvals from your PC");
    root.innerHTML = `
      <header><b>🌱 PC Missions</b><button class="watch" type="button" aria-label="Watch the PC live">🖥️ Watch</button><button class="close" type="button" aria-label="Close">✕</button></header>
      <p class="note" role="status"></p>
      <section class="pairbox" hidden><h3>First, pair this phone</h3><div>PC Missions needs this phone paired with your PC (once). Tap Pair — a code pops up on your PC to type in here.</div><button class="pair go" type="button">Pair this phone</button></section>
      <section class="bell"><h3>Notifications</h3><div class="muted belltext">Get a buzz on this phone when Izuki needs your yes or your missions finish — even with Izuki closed.</div><button class="push" type="button">🔔 Notify me on this phone</button></section>
      <section class="biz"><h3>Your business <button class="bizgo" type="button" aria-label="Refresh your business" style="float:right;padding:4px 10px;font-size:12px">↻</button></h3><div class="bizbody muted">Loading…</div></section>
      <section class="pc"><h3>Your PC</h3><div class="now">…</div><div class="warn locked" hidden>Your PC is locked, so anything that needs the screen waits. Email, apps and files still work.</div><button class="stop all" type="button">⏹ Stop everything</button></section>
      <section class="pcchat" hidden><h3>💻 Your PC chat</h3><div class="muted">The chat open on your PC, live. Write here and Izuki answers there, as if you typed it on the PC.</div><div class="feed" aria-live="polite"></div>
        <div class="row"><input class="csay" maxlength="4000" placeholder="Message Izuki on your PC" aria-label="Message your PC chat"><button class="csend" type="button" style="flex:0">Send</button></div></section>
      <section class="space" hidden><h3>🧹 Free up space</h3><div class="muted spacenow">…</div><button class="spacego" type="button">Free up space on my PC</button><div class="muted spacesaid" aria-live="polite"></div></section>
      <section class="skills" hidden><h3>🧠 My Skills</h3><div class="muted">What Izuki has learned to do on your PC. Tap Do it now and it runs there, asking first as usual.</div><div class="klist"></div></section>
      <section class="watchers" hidden><h3>👀 Your watchers</h3><div class="muted">What your PC keeps an eye on for you. Pause or resume one here.</div><div class="wlist"></div></section>
      <section class="team" hidden><h3>👥 Team room</h3><div class="muted who"></div><div class="feed" aria-live="polite"></div>
        <div class="row"><input class="tsay" maxlength="4000" placeholder="Say something — name an AI to ask it" aria-label="Message the team room"><button class="tmic" type="button" style="flex:0" aria-label="Talk instead of typing" hidden>🎤</button><button class="tsend" type="button" style="flex:0">Send</button></div></section>
      <section class="asks"><h3>Waiting for your yes</h3><div class="list"></div></section>
      <section class="ms"><h3>Missions</h3>
        <div class="row"><input class="new" maxlength="400" placeholder="Add a mission — e.g. summarise my unread emails" aria-label="New mission"><button class="add" type="button" style="flex:0">Add</button></div>
        <div class="list"></div>
        <div class="row"><button class="run go" type="button">▶ Start missions</button><button class="clear" type="button">Clear finished</button></div>
        <div class="muted">Izuki does them one by one and keeps your PC awake while it works. “Verified” means it saw the result; anything else tells you what to check.</div>
      </section>
      <div class="safe"></div>`;
    document.body.append(root);
    $(".close").onclick = close;
    $(".watch").onclick = () => { close(); window.IzukiRemote?.open(base, { pass }); };
    $(".pair").onclick = () => { close(); onPair(); };
    $(".all").onclick = () => act({ op: "stop" }, "Stopped everything on your PC.");
    $(".run").onclick = () => act({ op: "run" }, "Missions started.");
    $(".clear").onclick = () => act({ op: "clear" }, "");
    $(".push").onclick = togglePush;
    $(".bizgo").onclick = loadBusiness;
    const add = () => {
      const t = $(".new").value.trim();
      if (!t) return;
      act({ op: "add", text: t }, "Mission added.").then((ok) => { if (ok) $(".new").value = ""; });
    };
    $(".add").onclick = add;
    $(".new").addEventListener("keydown", (e) => { if (e.key === "Enter") add(); });
    const send = async () => {
      const text = $(".tsay").value.trim();
      if (!text) return;
      try {
        const v = await (await fetch(base + "room/say", { method: "POST", headers: auth(), body: JSON.stringify({ text }) })).json();
        if (v.ok === false) return say(`Couldn't: ${v.error}`);
        $(".tsay").value = "";
        loadRoom();
      } catch { say("Can't reach your PC — is it on, with Izuki running?"); }
    };
    $(".tsend").onclick = send;
    // Talk instead of typing: Android's own recognizer in the app, the
    // browser's elsewhere. The words land in the box to check, then Send.
    const native = window.IzukiNative?.canListen?.() ? window.IzukiNative : null;
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const mic = $(".tmic");
    mic.hidden = !native && !Rec;
    let rec = null;
    const heard = (words, done) => {
      const box = $(".tsay");
      box.placeholder = done ? "Say something — name an AI to ask it" : words || "Listening…";
      if (done && words) { box.value = (box.value.trim() ? box.value.trim() + " " : "") + words; box.focus(); voicedUntil = Date.now() + 180000; }
    };
    const stopMic = () => { mic.textContent = "🎤"; mic.setAttribute("aria-label", "Talk instead of typing"); mic.removeAttribute("aria-pressed"); };
    mic.onclick = async () => {
      if (mic.getAttribute("aria-pressed")) {
        if (native) return void native.stopListening(true);
        return void rec?.stop();
      }
      mic.textContent = "⏹";
      mic.setAttribute("aria-label", "Done talking");
      mic.setAttribute("aria-pressed", "true");
      heard("", false);
      if (native) {
        native.micBusy?.(true);
        const r = await native.listen((w) => heard(w, false));
        native.micBusy?.(false);
        stopMic();
        heard(r?.text || "", true);
        if (!r?.text && r?.error && r.error !== "cancelled") say(r.error === "permission" ? "Izuki needs the microphone: allow it in your phone's settings." : "Didn't hear anything. Try again, or type it.");
        return;
      }
      rec = new Rec();
      rec.interimResults = true;
      let last = "";
      rec.onresult = (e) => { last = [...e.results].map((r) => r[0].transcript).join(" ").trim(); heard(last, false); };
      rec.onerror = (e) => { if (e.error === "not-allowed") say("Izuki needs the microphone: allow it for this page."); };
      rec.onend = () => { stopMic(); heard(last, true); rec = null; };
      try { rec.start(); } catch { stopMic(); heard("", true); }
    };
    $(".tsay").addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });
    const sendChat = async () => {
      const text = $(".csay").value.trim();
      if (!text) return;
      try {
        const v = await (await fetch(base + "chat/say", { method: "POST", headers: auth(), body: JSON.stringify({ text }) })).json();
        if (v.ok === false) return say(`Couldn't: ${v.error}`);
        $(".csay").value = "";
        say("Sent to your PC — Izuki is on it.");
        setTimeout(loadChat, 1200);
      } catch { say("Can't reach your PC — is it on, with Izuki running?"); }
    };
    $(".csend").onclick = sendChat;
    $(".spacego").onclick = async () => {
      const b = $(".spacego");
      b.disabled = true;
      $(".spacesaid").textContent = "Clearing…";
      try {
        const v = await (await fetch(base + "space/clean", { method: "POST", headers: auth() })).json();
        $(".spacesaid").textContent = v.ok === false ? `Couldn't: ${v.error}` : v.said || "Done.";
      } catch { $(".spacesaid").textContent = "Can't reach your PC — is it on, with Izuki running?"; }
      b.disabled = false;
      loadSpace(true);
    };
    $(".csay").addEventListener("keydown", (e) => { if (e.key === "Enter") sendChat(); });
  }

  // The PC's open chat (livechat.rs): one conversation on both. An older PC
  // without it answers 404, and the section stays hidden.
  let chatSeen = "";
  async function loadChat() {
    try {
      const r = await fetch(base + "chat", { headers: auth(), cache: "no-store" });
      if (!r.ok) return;
      const c = (await r.json()).chat || {};
      $(".pcchat").hidden = false;
      const msgs = (c.messages || []).slice(-30);
      const last = msgs[msgs.length - 1];
      const seen = `${c.session}|${msgs.length}|${last ? last.content.length : 0}`;
      if (seen === chatSeen) return;
      chatSeen = seen;
      const feed = $(".pcchat .feed");
      feed.innerHTML = msgs.length ? msgs.map((m) => `<div class="msg${m.role === "user" ? " me" : ""}"><b>${m.role === "user" ? "You" : "Izuki"}</b>${esc(m.content)}</div>`).join("") : `<div class="muted">Nothing in your PC chat yet. Say something!</div>`;
      feed.scrollTop = feed.scrollHeight;
    } catch {}
  }

  // The team room (room.rs): the same room as the PC's Team tab. An older PC
  // without it answers 404, and the section stays hidden.
  let roomSeen = -1; // never a message time, so an empty room still shows its line
  async function loadRoom() {
    try {
      const r = await fetch(base + "room", { headers: auth(), cache: "no-store" });
      if (!r.ok) return;
      const v = await r.json();
      $(".team").hidden = false;
      const here = (v.agents || []).filter((a) => a.found).map((a) => a.busy ? `${a.name} (thinking…)` : a.sign_in ? `${a.name} (needs Sign in on the PC)` : a.name);
      $(".who").textContent = (v.connected ? "Connected: " : "Not connected — press Connect all in the PC's Team tab. Here: ") + (here.join(", ") || "no AIs found");
      const msgs = (v.msgs || []).slice(-40);
      const last = msgs.length ? msgs[msgs.length - 1].at : 0;
      if (last === roomSeen) return;
      const prev = roomSeen;
      roomSeen = last;
      const fresh = prev > 0 && Date.now() < voicedUntil ? msgs.filter((m) => m.at > prev && m.from !== "Owner") : [];
      if (fresh.length && speakOut) spoken = spoken.then(() => speakOut(fresh.map((m) => `${m.from}: ${m.text}`).join("\n"))).catch(() => {});
      const feed = $(".team .feed");
      feed.innerHTML = msgs.length ? msgs.map((m) => `<div class="msg${m.from === "Owner" ? " me" : ""}"><b>${esc(m.from === "Owner" ? "You" : m.from)}</b>${esc(m.text)}</div>`).join("") : `<div class="muted">Nobody's said anything yet.</div>`;
      feed.scrollTop = feed.scrollHeight;
    } catch {}
  }

  // Your watchers (the PC's Watchers tab): pause or resume from here. An
  // older PC without them answers 404, and the section stays hidden.
  const WATCH = { watching: "👀 Watching", idle: "⏸ Paused", triggered: "🔔 Spotted it", error: "⚠️ Trouble" };
  async function loadWatchers() {
    try {
      const r = await fetch(base + "watchers", { headers: auth(), cache: "no-store" });
      if (!r.ok) return;
      const ws = (await r.json()).watchers || [];
      $(".watchers").hidden = !ws.length;
      const box = $(".wlist");
      box.innerHTML = "";
      for (const w of ws) {
        const row = document.createElement("div");
        row.className = "m";
        const state = w.enabled ? WATCH[w.status] || "👀 Watching" : "⏸ Paused";
        row.innerHTML = `<div class="t"><div>${esc(w.name)}</div><div class="muted">${esc(state)}${w.message ? " — " + esc(w.message) : ""}</div></div><button class="x" type="button"></button>`;
        const b = row.querySelector("button");
        b.textContent = w.enabled ? "Pause" : "Resume";
        b.setAttribute("aria-label", `${w.enabled ? "Pause" : "Resume"} ${w.name}`);
        b.onclick = async () => {
          b.disabled = true;
          try {
            const v = await (await fetch(base + "watchers/toggle", { method: "POST", headers: auth(), body: JSON.stringify({ id: w.id, enabled: !w.enabled }) })).json();
            if (v.ok === false) say(`Couldn't: ${v.error}`);
          } catch { say("Can't reach your PC — is it on, with Izuki running?"); }
          loadWatchers();
        };
        box.append(row);
      }
    } catch {}
  }

  // Free up space on the PC (the Files tab's card). Measuring takes a few
  // seconds, so it's read once a minute, not on every 4-second refresh. An
  // older PC without it answers 404, and the section stays hidden.
  let spaceAt = 0;
  async function loadSpace(force) {
    if (!force && Date.now() - spaceAt < 60000) return;
    spaceAt = Date.now();
    try {
      const r = await fetch(base + "space", { headers: auth(), cache: "no-store" });
      if (!r.ok) return void (spaceAt = r.status === 404 ? spaceAt : 0);
      const s = (await r.json()).space;
      if (!s || !s.total_gb) return;
      $(".space").hidden = false;
      const left = s.safe_mb >= 1024 ? `${(s.safe_mb / 1024).toFixed(1)} GB` : `${s.safe_mb} MB`;
      $(".spacenow").textContent = `C: has ${s.free_gb.toFixed(1)} GB free of ${Math.round(s.total_gb)} GB.` + (s.safe_mb > 0 ? ` About ${left} of old temp files can go.` : " Nothing old to clear right now.");
    } catch { spaceAt = 0; }
  }

  // My Skills (the PC's My Skills tab): what Izuki learned, with its record.
  // Do it now sends the skill's task to the PC chat (/chat/say), so it runs
  // through the PC's usual pipeline and approvals, one at a time. Redrawn
  // only when the list changes, so a tap isn't lost to the 4-second refresh.
  let skillsSeen = "";
  async function loadSkills() {
    try {
      const r = await fetch(base + "skills", { headers: auth(), cache: "no-store" });
      if (!r.ok) return;
      const ks = (await r.json()).skills || [];
      const key = JSON.stringify(ks);
      if (key === skillsSeen) return;
      skillsSeen = key;
      $(".skills").hidden = !ks.length;
      const box = $(".klist");
      box.innerHTML = "";
      for (const k of ks) {
        const row = document.createElement("div");
        row.className = "m";
        const app = (k.app || "").replace(/\.exe$/i, "");
        const record = k.wins ? `worked ${k.wins}×` : k.at ? "worked once" : "not run yet";
        row.innerHTML = `<div class="t"><div>${esc(k.task)}</div><div class="muted">${esc([app && "in " + app, `${k.steps} step${k.steps === 1 ? "" : "s"}`, record, k.fails ? `${k.fails} didn't finish` : ""].filter(Boolean).join(" · "))}</div></div><button class="x" type="button">Do it now</button>`;
        const b = row.querySelector("button");
        b.setAttribute("aria-label", `Do it now: ${k.task}`);
        b.onclick = async () => {
          b.disabled = true;
          try {
            const v = await (await fetch(base + "chat/say", { method: "POST", headers: auth(), body: JSON.stringify({ text: k.task }) })).json();
            say(v.ok === false ? `Couldn't: ${v.error}` : "Sent to your PC — Izuki is on it. Its answer shows in Your PC chat.");
            if (v.ok !== false) setTimeout(loadChat, 1200);
          } catch { say("Can't reach your PC — is it on, with Izuki running?"); }
          b.disabled = false;
        };
        box.append(row);
      }
    } catch {}
  }

  function say(t) { if (root) $(".note").textContent = t || ""; }

  async function act(body, done) {
    try {
      const r = await fetch(base + "touch", { method: "POST", headers: auth(), body: JSON.stringify(body) });
      if (r.status === 401) { showPair(); return false; }
      const v = await r.json();
      if (v.ok === false) { say(v.error ? `Couldn't: ${v.error}` : (v.approval?.result || "That didn't work.")); refresh(); return false; }
      if (v.said || v.approval?.result) say(v.said || v.approval.result);
      else if (done) say(done);
      refresh();
      return true;
    } catch {
      say("Can't reach your PC — is it on, with Izuki running?");
      return false;
    }
  }

  /** Switch real notifications on (or off) for this phone. */
  async function togglePush() {
    const btn = $(".push");
    if (pushOn) {
      try { (await (await navigator.serviceWorker.ready).pushManager.getSubscription())?.unsubscribe(); } catch {}
      return act({ op: "push_off" }, "Notifications off on this phone.");
    }
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      return say(/iphone|ipad/i.test(navigator.userAgent)
        ? "On iPhone: tap Share → Add to Home Screen, open Izuki from there, then tap this again (iOS 16.4 or newer)."
        : "This browser can't show notifications from a web app — try Chrome.");
    }
    if (!vapid) return say("Your PC needs Izuki 1.0.122 or newer for notifications.");
    btn.disabled = true;
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") { say("Notifications are blocked for this site — allow them in the browser's site settings."); return; }
      const reg = await navigator.serviceWorker.ready;
      const key = Uint8Array.from(atob(vapid.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((vapid.length + 3) % 4)), (c) => c.charCodeAt(0));
      let sub = await reg.pushManager.getSubscription();
      if (sub) { try { await sub.unsubscribe(); } catch {} }
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
      await act({ op: "push_on", sub: sub.toJSON() }, "🔔 Notifications on — a test one is on its way.");
    } catch (e) {
      say("Couldn't switch notifications on: " + (e?.message || e));
    } finally {
      btn.disabled = false;
    }
  }

  function showPair() {
    $(".pairbox").hidden = false;
    for (const s of [".pc", ".asks", ".ms", ".bell", ".biz", ".team", ".pcchat", ".watchers", ".space", ".skills"]) $(s).hidden = true;
    skillsSeen = "";
  }

  function render(v) {
    $(".pairbox").hidden = true;
    for (const s of [".pc", ".asks", ".ms", ".bell", ".biz"]) $(s).hidden = false;
    vapid = v.vapid || "";
    pushOn = !!v.push_on;
    $(".push").textContent = pushOn ? "🔕 Turn notifications off" : "🔔 Notify me on this phone";
    $(".belltext").textContent = pushOn
      ? "On — this phone buzzes when Izuki needs your yes or your missions finish."
      : "Get a buzz on this phone when Izuki needs your yes or your missions finish — even with Izuki closed.";
    $(".now").textContent = v.busy ? `🤖 ${v.doing || "Working…"}` : v.running ? "🤖 Doing your missions…" : v.lesson ? `🎓 ${v.lesson}` : "Free — nothing running.";
    $(".locked").hidden = !v.locked;
    $(".all").hidden = !(v.busy || v.running);

    // Approvals: waiting first, with the exact draft and two clear buttons.
    const asks = v.approvals || [];
    const box = $(".asks .list");
    box.innerHTML = asks.length ? "" : `<div class="muted">Nothing waiting. When Izuki has an email or post ready, it shows up here to approve.</div>`;
    for (const a of asks.slice(0, 8)) {
      const c = document.createElement("div");
      c.className = "card" + (a.state === "waiting" ? " ask" : "");
      c.innerHTML = `<div><b>${esc(a.app)}</b> · <span class="muted">${esc(approvalLabel(a))} · ${new Date(a.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span></div><div class="draft">${esc(a.draft)}</div>${a.result ? `<div class="muted">${esc(a.result)}</div>` : ""}`;
      if (a.state === "waiting") {
        const row = document.createElement("div");
        row.className = "row";
        const yes = document.createElement("button");
        yes.type = "button"; yes.className = "ok"; yes.textContent = "✓ Approve";
        const no = document.createElement("button");
        no.type = "button"; no.textContent = "✕ Reject";
        // One tap decides: both buttons go quiet so it can't be sent and rejected.
        const decide = () => { yes.disabled = true; no.disabled = true; };
        yes.onclick = () => { decide(); act({ op: "approve", id: a.id }, ""); };
        no.onclick = () => { decide(); act({ op: "reject", id: a.id }, "Rejected — nothing was sent."); };
        row.append(yes, no);
        c.append(row);
      }
      box.append(c);
    }
    // A new one waiting: a buzz, so you notice it.
    const now = new Set(asks.filter((a) => a.state === "waiting").map((a) => a.id));
    if ([...now].some((id) => !lastWaiting.has(id)) && lastWaiting.size >= 0 && document.visibilityState === "visible") {
      try { navigator.vibrate?.([80, 60, 80]); } catch {}
    }
    lastWaiting = now;

    // Missions with their real results.
    const ms = v.missions || [];
    const list = $(".ms .list");
    list.innerHTML = ms.length ? "" : `<div class="muted">No missions yet.</div>`;
    for (const m of ms.slice(0, 30)) {
      const [icon, label] = STATE[m.state] || ["•", m.state];
      const el = document.createElement("div");
      el.className = "m";
      el.innerHTML = `<span>${icon}</span><div class="t"><div>${esc(m.text)}</div><div class="muted">${esc(label)}${m.result ? " — " + esc(m.result.slice(0, 160)) + (m.result.length > 160 ? "…" : "") : ""}</div></div>`;
      const small = (label, aria, op, done) => {
        const x = document.createElement("button");
        x.type = "button"; x.className = "x"; x.textContent = label; x.setAttribute("aria-label", aria);
        x.onclick = () => act({ op, id: m.id }, done);
        el.append(x);
      };
      if (m.state === "running") small("Cancel", "Cancel this mission", "cancel", "It stops at its next step.");
      else if (m.state === "waiting" || m.state === "paused") {
        if (m.state === "waiting") { small("First", "Do this one first", "first", ""); small("Pause", "Pause this mission", "pause", ""); }
        else small("Resume", "Resume this mission", "resume", "");
        small("Remove", "Remove this mission", "remove", "");
      } else {
        // The same as the PC's Missions card: again, keep the result, every morning.
        const row = document.createElement("div");
        row.className = "row";
        const btn = (label, op, done) => {
          const b = document.createElement("button");
          b.type = "button"; b.className = "x"; b.textContent = label;
          // One tap, one request: the row waits while it's on its way.
          b.onclick = async () => {
            const all = [...row.querySelectorAll("button")];
            all.forEach((x) => (x.disabled = true));
            if (!(await act({ op, id: m.id }, done))) all.forEach((x) => (x.disabled = false));
          };
          row.append(b);
        };
        btn("↻ Try again", "retry", "Put back on the list.");
        if (m.result) btn("📝 Save to Notes", "note", "Saved to Izuki Notes.");
        btn("📅 Every morning", "daily", "It'll run every morning at 8.");
        el.querySelector(".t").append(row);
      }
      list.append(el);
    }
    $(".run").disabled = !!v.running || !ms.some((m) => m.state === "waiting");
    $(".run").textContent = v.running ? "⚙️ Working…" : "▶ Start missions";
  }

  const usd = (v) => (v < 0 ? "−" : "") + "$" + Math.abs(v).toLocaleString(undefined, { maximumFractionDigits: Math.abs(v) >= 1000 ? 0 : 2, minimumFractionDigits: Math.abs(v) >= 1000 ? 0 : 2 });
  const cents = (c, cur) => (String(cur || "usd").toLowerCase() === "usd" ? usd(c / 100) : (c / 100).toFixed(2) + " " + String(cur).toUpperCase());

  /** Money, shop and websites — once when opened (they're network calls on the PC), and on ↻. */
  async function loadBusiness() {
    const box = $(".bizbody");
    box.textContent = "Loading…";
    try {
      const r = await fetch(base + "touch/business", { headers: auth(), cache: "no-store" });
      if (r.status === 401) return showPair();
      if (r.status === 404) { box.textContent = "Update Izuki on your PC (1.0.136 or newer) to see your business here."; return; }
      const v = await r.json();
      const parts = [];
      if (v.month) {
        const kept = v.month.money_in - v.month.money_out;
        parts.push(`<div class="card"><div class="now">💰 ${esc(new Date(v.month.month + "-01T12:00:00").toLocaleDateString([], { month: "long" }))}: ${usd(v.month.money_in)} in · ${usd(v.month.money_out)} out</div><div class="muted">${kept >= 0 ? "Kept" : "Down"} ${usd(Math.abs(kept))}${v.unusual ? ` · <span class="warn">${v.unusual} unusual charge${v.unusual === 1 ? "" : "s"}</span>` : ""}${v.subscriptions ? ` · ${usd(v.subscriptions)}/mo in subscriptions` : ""}</div></div>`);
      }
      const st = v.shop?.stripe;
      if (st) parts.push(`<div class="card"><div class="now">💳 Today ${cents(st.today, st.currency)} · month ${cents(st.month, st.currency)}</div><div class="muted">${cents(st.available, st.currency)} available, ${cents(st.pending, st.currency)} on the way</div></div>`);
      else if (v.shop?.stripe_error) parts.push(`<div class="muted">Stripe: ${esc(v.shop.stripe_error)}</div>`);
      const sh = v.shop?.shopify;
      if (sh) parts.push(`<div class="card"><div class="now">🛍️ ${sh.today_orders} order${sh.today_orders === 1 ? "" : "s"} today · ${sh.month_orders} this month</div>${sh.to_ship ? `<div class="warn">📦 ${sh.to_ship} to send</div>` : ""}${sh.low_stock.length ? `<div class="warn">⚠️ Low: ${esc(sh.low_stock.slice(0, 3).map(([n, q]) => `${n} (${q})`).join(", "))}</div>` : ""}</div>`);
      else if (v.shop?.shopify_error) parts.push(`<div class="muted">Shopify: ${esc(v.shop.shopify_error)}</div>`);
      for (const s of v.sites || []) parts.push(`<div class="muted">🌐 ${esc(s.name)}: ${s.up === null ? "not checked yet" : s.up ? `up${s.ms ? ` (${(s.ms / 1000).toFixed(1)} s)` : ""}${s.issues ? ` · ${s.issues} thing${s.issues === 1 ? "" : "s"} to fix` : ""}` : `<span class="warn">DOWN</span>`}</div>`);
      box.classList.toggle("muted", !parts.length);
      box.innerHTML = parts.length ? parts.join("") : "Nothing here yet. On your PC: Apps → Empire (your business), Money (a bank statement) or Shop & payments (Stripe/Shopify).";
    } catch {
      box.textContent = "Can't reach your PC — is it on, with Izuki running?";
    }
  }

  async function refresh() {
    clearTimeout(timer);
    if (!root || root.hidden) return;
    try {
      const r = await fetch(base + "touch/status", { headers: auth(), cache: "no-store" });
      if (r.status === 401) return showPair();
      render(await r.json());
      loadRoom();
      loadChat();
      loadWatchers();
      loadSpace();
      loadSkills();
    } catch {
      say("Can't reach your PC — is it on, with Izuki running?");
    }
    timer = setTimeout(refresh, 4000);
  }

  function open(pcLink, opts = {}) {
    base = pcLink.endsWith("/") ? pcLink : pcLink + "/";
    pass = opts.pass || "";
    onPair = opts.onPair || (() => {});
    speakOut = opts.speak || null;
    if (!root) build();
    root.hidden = false;
    say("");
    if (!pass) return showPair();
    refresh();
    loadBusiness();
    if (opts.team) loadRoom().then(() => $(".team").scrollIntoView({ block: "start" }));
    if (opts.chat) loadChat().then(() => $(".pcchat").scrollIntoView({ block: "start" }));
  }

  function close() {
    clearTimeout(timer);
    if (root) root.hidden = true;
  }

  document.addEventListener("visibilitychange", () => { if (!document.hidden && root && !root.hidden) refresh(); });
  window.IzukiTouch = { open, close };
})();
