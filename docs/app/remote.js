// The phone as a remote for the PC (the PC side is src-tauri/src/remote.rs),
// through the private link the phone already has to its PC.
//
//   IzukiRemote.open(pcLink, { pass, savePass })    show it; ✕ closes it
//
// A live video of the PC's screen (tap it: the pointer goes there and
// clicks), a trackpad (slide to move, tap to click, two fingers to scroll or
// right-click, press and hold to drag), typing, keys and music buttons —
// and what Izuki is doing, with Stop and an "Ask Izuki" box, so you can
// watch it work. The PC must have "Let my phone control this PC" on, and
// this phone must be one you allowed there (Pair this phone: a box with a
// code pops up on the PC; the pass it gives is kept on this phone).
(() => {
  "use strict";
  // A request to the PC gives up after a while: on a weak signal one hung request would freeze the remote (moves go one at a time).
  const within = (ms) => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
  let root = null, base = "", live = true, shotTimer = 0, shotUrl = "", inFlight = false;
  let pass = "", savePass = () => {}, streamCtl = null, statusTimer = 0, quality = "balanced";
  let seen = { frames: 0, at: performance.now(), fps: 0 };
  // One session per PC view: every open, close and switch starts a new one.
  // An answer from an older session is dropped (no screen change, no next
  // step), and no tap-to-click or sign-in typing goes out before this
  // session's own first picture.
  let session = 0, fresh = false;
  const QUALITY = {
    saver: { w: 640, fps: 3, q: 45, label: "Data saver" },
    balanced: { w: 960, fps: 6, q: 55, label: "Balanced" },
    smooth: { w: 1280, fps: 10, q: 60, label: "Smooth" },
  };
  try { quality = localStorage.getItem("izuki.remoteQuality") || "balanced"; } catch {}
  if (!QUALITY[quality]) quality = "balanced";
  const auth = () => (pass ? { Authorization: "Bearer " + pass } : {});
  /** Your PCs: [{ name, link, pass }] — this phone's pass for each. */
  const pcs = () => { try { return JSON.parse(localStorage.getItem("izuki.remotePcs") || "[]"); } catch { return []; } };
  const savePcs = (list) => { try { localStorage.setItem("izuki.remotePcs", JSON.stringify(list)); } catch {} };
  let tab = "screen", filePath = "";
  // Opened for a sign-in: what "I'm signed in" does (the chat carries on).
  let signedIn = null;
  let pairingAttempt = 0;
  let pend = { dx: 0, dy: 0 };
  /** A held button (press-and-hold drag): always let go of it, never leave it down on the PC. */
  let dragging = false;
  function releaseDrag() {
    if (!dragging) return;
    dragging = false;
    void send({ op: "up", button: "left" });
  }
  addEventListener("pagehide", releaseDrag);
  document.addEventListener("visibilitychange", () => { if (document.hidden) releaseDrag(); });
  const $ = (sel) => root.querySelector(sel);

  const FOLDER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`;
  const FILE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/></svg>`;
  const PENCIL = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/></svg>`;
  const css = `
  .izr{position:fixed;inset:0;z-index:2147482000;background:#131210;color:#ece8e0;display:flex;flex-direction:column;overflow-y:auto;overscroll-behavior:contain;font:14px system-ui,-apple-system,Segoe UI,sans-serif}
  .izr header{display:flex;align-items:center;gap:8px;padding:10px 12px;padding-top:max(10px,env(safe-area-inset-top))}
  .izr header b{flex:1;font-size:16px}
  .izr button{background:#1b1a17;color:#ece8e0;border:1px solid rgba(236,232,224,.1);border-radius:12px;padding:10px 12px;font:inherit;font-weight:600;touch-action:manipulation}
  .izr button:active{background:#252320}
  .izr :focus-visible{outline:2px solid #ece8e0;outline-offset:2px}
  .izr .shot{position:relative;margin:0 12px;border-radius:12px;overflow:hidden;background:#000;aspect-ratio:16/9;max-height:34vh}
  .izr .shot img{width:100%;height:100%;object-fit:contain;display:block}
  .izr .note{margin:6px 12px 0;font-size:12px;color:#ffd27a;min-height:16px}
  .izr .pad{flex:1;min-height:150px;margin:8px 12px;border-radius:16px;background:#1b1a17;border:1px solid rgba(236,232,224,.1);touch-action:none;display:flex;align-items:center;justify-content:center;color:#a39e94;font-size:12px;text-align:center;padding:10px}
  .izr .row{display:flex;gap:6px;padding:0 12px 6px;flex-wrap:wrap}
  .izr .row button{flex:1;min-width:36px;padding:10px 4px}
  .izr .shot img:not([src]){visibility:hidden}
  .izr .shot .wait{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#a39e94;font-size:12px}
  .izr .type{display:flex;gap:6px;padding:0 12px 6px}
  .izr .type input{flex:1;min-width:0;background:#1b1a17;color:#ece8e0;caret-color:#ff6b2c;border:1px solid rgba(236,232,224,.2);border-radius:12px;padding:10px;font:inherit}
  .izr .safe{height:env(safe-area-inset-bottom)}
  .izr .signin{margin:6px 12px 0;padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,.16);font-size:12.5px;display:flex;flex-direction:column;gap:8px}
  .izr .signin[hidden]{display:none}
  .izr .signin .type{padding:0}
  .izr header select{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:8px;font:inherit;font-size:12px}
  .izr .ai{margin:6px 12px 0;padding:8px 10px;border-radius:12px;background:#1b1a17;border:1px solid rgba(236,232,224,.1);font-size:12px;display:flex;flex-direction:column;gap:6px}
  .izr .ai .doing{color:#ece8e0}
  .izr .ai .stats{color:#a39e94;font-size:11px}
  .izr .ai .askrow{display:flex;gap:6px}
  .izr .ai input{flex:1;min-width:0;background:#131210;color:#ece8e0;caret-color:#ff6b2c;border:1px solid rgba(236,232,224,.2);border-radius:10px;padding:8px;font:inherit;font-size:12px}
  .izr .ai button{padding:8px 10px;font-size:12px}
  .izr .ai .stop{background:#d13a40;border-color:transparent;color:#fff}
  .izr .pair{margin:6px 12px 0;padding:10px;border-radius:12px;background:rgba(255,210,122,.1);border:1px solid rgba(255,210,122,.35);font-size:12.5px;display:flex;flex-direction:column;gap:8px}
  .izr .pair .code{font-size:26px;font-weight:800;letter-spacing:4px;text-align:center}
  .izr .pair[hidden],.izr .ai[hidden]{display:none}
  .izr .tabs{display:flex;gap:6px;padding:0 12px 6px}
  .izr .tabs button{flex:1;padding:8px}
  .izr .tabs button[aria-pressed=true]{background:#ece8e0;border-color:#ece8e0;color:#151412}
  .izr .pane{display:flex;flex-direction:column;flex:1;min-height:0}
  .izr .pane[hidden]{display:none}
  .izr .files{flex:1;min-height:0;overflow:auto;margin:0 12px;border-radius:12px;border:1px solid rgba(236,232,224,.1)}
  .izr .files .item{display:flex;align-items:center;gap:8px;padding:10px;border-bottom:1px solid rgba(236,232,224,.1);font-size:13px}
  .izr .files .item .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .izr .files .item .sz{color:#a39e94;font-size:11px}
  .izr .files .item button{padding:4px 8px;font-size:12px}
  .izr .crumb{margin:0 12px 6px;font-size:11px;color:#a39e94;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .izr .term{flex:1;min-height:0;overflow:auto;margin:0 12px;padding:10px;border-radius:12px;background:#0e0d0b;border:1px solid rgba(236,232,224,.1);font:12px ui-monospace,Consolas,monospace;white-space:pre-wrap;color:#ece8e0}
  .izr header select{background:#1b1a17;color:#ece8e0;border-color:rgba(236,232,224,.1)}
  .izr .signin{border-color:rgba(236,232,224,.1)}
  .izr button svg{width:18px;height:18px;display:block;margin:auto}
  .izr header b svg{width:20px;height:20px;margin:0;color:#a39e94}
  .izr .files .item svg{width:16px;height:16px;flex:none;color:#a39e94}`;

  function open(pcLink, opts = {}) {
    // A button still held is let go on the PC holding it, before `base` moves on.
    releaseDrag();
    base = pcLink.endsWith("/") ? pcLink : pcLink + "/";
    pass = opts.pass || "";
    signedIn = opts.signIn || null;
    if (signedIn) tab = "screen";
    // The phone's main PC is always in the list; others are added here.
    const list = pcs();
    const mine = list.find((p) => p.link === base);
    // Assisted sign-in must use the pairing from the originating chat, not a stale saved one.
    if (mine && !signedIn) pass = mine.pass || pass;
    else if (!mine) savePcs([{ name: "My PC", link: base, pass }, ...list]);
    // A pass is kept for the PC that gave it (`link`, fixed when the pairing
    // was asked), never for whichever PC is on screen when the answer lands.
    const outer = opts.savePass || (() => {});
    savePass = (p, link) => {
      outer(p, link);
      savePcs(pcs().map((x) => (x.link === link ? { ...x, pass: p } : x)));
    };
    if (!root) build();
    newSession();
    fillPcs();
    root.hidden = false;
    $(".signin").hidden = !signedIn;
    live = true;
    say("");
    if (!pass) return showPair();
    $(".pair").hidden = true;
    showTab(tab);
    pollStatus();
  }

  function close() {
    releaseDrag();
    if (!root) return;
    root.hidden = true;
    discardSignIn();
    // Nothing typed, and no picture, stays in the closed Remote.
    newSession();
    clearTimeout(shotTimer);
    clearTimeout(statusTimer);
    stopStream();
    if (shotUrl) URL.revokeObjectURL(shotUrl);
    shotUrl = "";
  }

  function stopStream() {
    if (streamCtl) streamCtl.abort();
    streamCtl = null;
  }

  // Pairing: the PC shows a box with this code; Yes there gives this phone
  // its own pass (kept here). Without it, the PC refuses every remote action.
  function showPair(note) {
    stopStream();
    const p = $(".pair");
    p.hidden = false;
    p.innerHTML = `<b>Pair this phone with your PC</b><span>${note || "Your PC only lets phones you allowed on it see or control it."} Tap below — a box pops up on your PC with a code. Check it matches, then press Yes there.</span><button data-pair>Pair this phone</button>`;
    const shownSession = session, shownBase = base, shownPass = pass;
    p.querySelector("[data-pair]").onclick = async () => {
      // A detached pairing button from another session cannot start a request.
      if (session !== shownSession || base !== shownBase || pass !== shownPass) return;
      const at = base, atSession = session, atPass = pass, attempt = ++pairingAttempt;
      const persist = savePass;
      const current = () => session === atSession && base === at && pass === atPass && attempt === pairingAttempt;
      const code = String(1000 + Math.floor(Math.random() * 9000));
      p.innerHTML = `<span>On your PC, check the box shows</span><div class="code">${code}</div><span>then press <b>Yes</b>. (Someone needs to be at the PC for this, once.)</span>`;
      try {
        const name = /iphone|ipad/i.test(navigator.userAgent) ? "iPhone" : "Android phone";
        const r = await fetch(at + "link", { signal: within(15000), method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, kind: "phone", code }) });
        if (!current()) return;
        const v = await r.json();
        if (!current()) return;
        if (!v.ok || !v.token) throw new Error(v.error || "The PC didn't allow it.");
        // Only the still-current attempt may update its own saved pass and screen.
        persist(v.token, at);
        pass = v.token;
        p.hidden = true;
        say("Paired ✓");
        refresh();
        pollStatus();
      } catch (e) {
        if (current()) showPair(String(e.message || e));
      }
    };
  }

  function say(text) {
    const n = $(".note");
    if (n) n.textContent = text;
  }

  function explain(error) {
    if (error === "pair") return showPair("This phone isn't allowed on your PC yet (or it was removed there).");
    if (error === "off") say("Turn on “Let my phone control this PC” on your PC: Izuki → Settings → Phone.");
    else if (error === "locked") say("Your PC is locked — unlock it first (Izuki never works the lock screen).");
    else if (error) say("The PC said: " + error);
  }

  async function send(body) {
    const at = session;
    try {
      const r = await fetch(base + "remote", { signal: within(10000), method: "POST", headers: { "Content-Type": "application/json", ...auth() }, body: JSON.stringify(body) });
      const v = await r.json();
      if (at !== session) return { ok: false, stale: true };
      if (!v.ok) explain(v.error);
      else if ($(".note").textContent.startsWith("Turn on") || $(".note").textContent.startsWith("Can't reach")) say("");
      return v;
    } catch {
      if (at !== session) return { ok: false, stale: true };
      say("Can't reach your PC — is Izuki open with the phone link on?");
      return { ok: false };
    }
  }

  // Finger movement is gathered and sent one request at a time (never a queue).
  function move(dx, dy) {
    pend.dx += dx;
    pend.dy += dy;
    if (inFlight) return;
    const go = () => {
      if (!pend.dx && !pend.dy) return;
      const d = pend, at = session;
      pend = { dx: 0, dy: 0 };
      inFlight = true;
      send({ op: "move", dx: d.dx, dy: d.dy }).finally(() => {
        // Another PC's view now: its own movement already started afresh.
        if (at !== session) return;
        inFlight = false;
        go();
      });
    };
    go();
  }

  /** One picture of the live view on screen (the old one let go once it's replaced). */
  function show(bytes) {
    const url = URL.createObjectURL(new Blob([bytes], { type: "image/jpeg" }));
    const img = $(".shot img");
    const old = shotUrl;
    img.onload = () => old && URL.revokeObjectURL(old);
    img.src = url;
    shotUrl = url;
    fresh = true;
    $(".shot .wait").hidden = true;
    seen.frames++;
    const now = performance.now();
    if (now - seen.at > 1000) {
      seen.fps = (seen.frames * 1000) / (now - seen.at);
      seen = { frames: 0, at: now, fps: seen.fps };
    }
  }

  function find(buf, seq, from = 0) {
    outer: for (let i = from; i <= buf.length - seq.length; i++) {
      for (let j = 0; j < seq.length; j++) if (buf[i + j] !== seq[j]) continue outer;
      return i;
    }
    return -1;
  }

  // The live view: one long stream of pictures from the PC, read here part by
  // part (a header with its length, then the picture).
  async function refresh() {
    clearTimeout(shotTimer);
    stopStream();
    if (!root || root.hidden || !live || !pass) return;
    const at = session;
    const q = QUALITY[quality];
    const ctl = new AbortController();
    streamCtl = ctl;
    let r;
    try {
      r = await fetch(`${base}remote/stream?w=${q.w}&fps=${q.fps}&q=${q.q}`, { headers: auth(), signal: ctl.signal, cache: "no-store" });
    } catch {
      if (ctl.signal.aborted || at !== session) return;
      say("Can't reach your PC — is Izuki open with the phone link on?");
      shotTimer = setTimeout(refresh, 3000);
      return;
    }
    if (at !== session) return;
    if (r.status === 401) return explain((await r.json().catch(() => ({}))).error || "pair");
    if (r.status === 404 || !r.body) return poll();
    if (!r.ok) {
      explain((await r.text()).trim());
      shotTimer = setTimeout(refresh, 4000);
      return;
    }
    if ($(".note").textContent.startsWith("Can't reach")) say("");
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buf = new Uint8Array(0);
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const joined = new Uint8Array(buf.length + value.length);
        joined.set(buf);
        joined.set(value, buf.length);
        buf = joined;
        for (;;) {
          const end = find(buf, [13, 10, 13, 10]);
          if (end < 0) break;
          const m = dec.decode(buf.subarray(0, end)).match(/Content-Length:\s*(\d+)/i);
          if (!m) { buf = buf.subarray(end + 4); continue; }
          const len = Number(m[1]);
          if (buf.length < end + 4 + len) break;
          if (at !== session) return;
          show(buf.slice(end + 4, end + 4 + len));
          buf = buf.subarray(end + 4 + len);
        }
      }
    } catch {
      /* stopped, or the connection dropped */
    }
    if (!ctl.signal.aborted && at === session && root && !root.hidden && live) shotTimer = setTimeout(refresh, 1500);
  }

  // An older PC with no live stream: a picture every 1.5 s, as before.
  async function poll() {
    clearTimeout(shotTimer);
    if (!root || root.hidden || !live) return;
    const at = session;
    try {
      const w = Math.min(1280, Math.round(innerWidth * (devicePixelRatio || 1)));
      const r = await fetch(base + "remote/screen?w=" + w, { signal: within(10000), cache: "no-store", headers: auth() });
      const blob = r.ok ? await r.blob() : null;
      // Another PC (or Remote closed) since: this picture is dropped, and so is its next poll.
      if (at !== session) return;
      if (blob) {
        const url = URL.createObjectURL(blob);
        $(".shot img").src = url;
        $(".shot .wait").hidden = true;
        if (shotUrl) URL.revokeObjectURL(shotUrl);
        shotUrl = url;
        fresh = true;
      } else explain((await r.text()).trim());
    } catch {
      if (at !== session) return;
      say("Can't reach your PC — is Izuki open with the phone link on?");
    }
    shotTimer = setTimeout(poll, 1500);
  }

  // A terminal command may rightly run for minutes (the PC sets no deadline): no limit for it.
  // null: the answer came from an older session (another PC); its caller drops it.
  async function post(path, body) {
    const at = session;
    try {
      const r = await fetch(base + path, { signal: path === "remote/term" ? undefined : within(15000), method: "POST", headers: { "Content-Type": "application/json", ...auth() }, body: JSON.stringify(body) });
      const v = await r.json();
      if (at !== session) return null;
      if (r.status === 401 || v.error === "pair") explain("pair");
      return v;
    } catch {
      return at !== session ? null : { ok: false, error: "Can't reach your PC." };
    }
  }

  function fillPcs() {
    const sel = $("[data-pc]");
    if (!sel) return;
    const list = pcs();
    sel.innerHTML = list.map((p) => `<option value="${p.link.replace(/"/g, "&quot;")}">${p.name.replace(/</g, "&lt;")}</option>`).join("") + `<option value="+">Add a PC…</option>`;
    sel.value = base;
  }

  const TYPE_BOXES = ["[data-typing]", "[data-user]", "[data-secret]", "[data-cmd]", "[data-ask]"];

  function newSession() {
    session++;
    fresh = false;
    pend = { dx: 0, dy: 0 };
    inFlight = false;
    dragging = false;
    filePath = "";
    stopStream();
    clearTimeout(shotTimer);
    for (const box of TYPE_BOXES) { const el = $(box); if (el) el.value = ""; }
    // The last PC's picture goes at once: a tap is never aimed at it.
    const img = $(".shot img");
    if (img) img.src = "";
    if (shotUrl) URL.revokeObjectURL(shotUrl);
    shotUrl = "";
    const wait = $(".shot .wait");
    if (wait) wait.hidden = false;
    // The last PC's folders, terminal output and status go too.
    if (!root) return;
    root.dataset.up = "";
    for (const sel of [".files", ".crumb", ".term", ".ai .doing", ".ai .stats"]) { const el = $(sel); if (el) el.textContent = ""; }
  }

  function discardSignIn() {
    signedIn = null;
    if (root) $(".signin").hidden = true;
  }

  function switchTo(link) {
    const p = pcs().find((x) => x.link === link);
    if (!p) return fillPcs();
    // A held button is let go on the PC that holds it, before the switch.
    releaseDrag();
    discardSignIn();
    stopStream();
    base = p.link;
    pass = p.pass || "";
    fillPcs();
    say("");
    // Words, a username or a password typed for the last PC never go to this one.
    newSession();
    if (!pass) return showPair("This PC hasn't allowed this phone yet.");
    $(".pair").hidden = true;
    showTab(tab);
    pollStatus();
  }

  function showTab(name) {
    tab = name;
    root.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tab === name)));
    root.querySelectorAll("[data-pane]").forEach((p) => (p.hidden = p.dataset.pane !== name));
    // The live picture only while you look at it (saves data on Files / Terminal).
    if (name === "screen") refresh();
    else stopStream();
    if (name === "files") listFiles(filePath);
  }

  const size = (n) => (n > 1e9 ? (n / 1e9).toFixed(1) + " GB" : n > 1e6 ? (n / 1e6).toFixed(1) + " MB" : n > 1e3 ? Math.round(n / 1e3) + " KB" : n + " B");

  // Files: your folders on the PC (only those). Tap a folder to open it, a
  // file to download it; the pencil renames.
  async function listFiles(path) {
    const box = $(".files");
    // Answers and taps belong to the PC they came from, never the one on screen now.
    const at = session;
    const mine = () => at === session;
    if (!path) {
      try {
        const r = await fetch(base + "remote/files/roots", { signal: within(15000), headers: auth() });
        const v = await r.json();
        if (!mine()) return;
        if (r.status === 401) return explain("pair");
        filePath = "";
        root.dataset.up = "";
        $(".crumb").textContent = "Your folders";
        const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
        box.innerHTML = (v.roots || []).map((x) => `<div class="item" data-open="${encodeURIComponent(x.path)}">${FOLDER}<span class="nm">${esc(x.name)}</span></div>`).join("");
      } catch {
        if (!mine()) return;
        box.textContent = "Can't reach your PC.";
      }
    } else {
      try {
        const r = await fetch(base + "remote/files/list?p=" + encodeURIComponent(path), { signal: within(15000), headers: auth() });
        const v = await r.json();
        if (!mine()) return;
        if (r.status === 401) return explain("pair");
        if (v.ok === false) return say(v.error === "locked" ? "Your PC is locked." : v.error);
        filePath = v.path;
        root.dataset.up = v.up || "";
        $(".crumb").textContent = v.path;
        const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
        box.innerHTML = v.items.length
          ? v.items.map((it) => {
              const full = encodeURIComponent(v.path.replace(/[\\/]+$/, "") + "\\" + it.name);
              return `<div class="item" ${it.dir ? `data-open="${full}"` : `data-get="${full}" data-name="${encodeURIComponent(it.name)}"`}>${it.dir ? FOLDER : FILE}<span class="nm">${esc(it.name)}</span>${it.dir ? "" : `<span class="sz">${size(it.size)}</span>`}<button data-ren="${full}" data-name="${encodeURIComponent(it.name)}" aria-label="Rename">${PENCIL}</button></div>`;
            }).join("")
          : `<div class="item"><span class="nm">Empty folder</span></div>`;
      } catch {
        if (!mine()) return;
        box.textContent = "Can't reach your PC.";
      }
    }
    box.querySelectorAll("[data-open]").forEach((el) => (el.onclick = (e) => { if (mine() && !e.target.closest("[data-ren]")) listFiles(decodeURIComponent(el.dataset.open)); }));
    box.querySelectorAll("[data-get]").forEach((el) => (el.onclick = (e) => { if (mine() && !e.target.closest("[data-ren]")) download(decodeURIComponent(el.dataset.get), decodeURIComponent(el.dataset.name)); }));
    box.querySelectorAll("[data-ren]").forEach((b) => (b.onclick = async () => {
      if (!mine()) return;
      const now = decodeURIComponent(b.dataset.name);
      const name = prompt("New name:", now);
      if (!name || name === now) return;
      const v = await post("remote/files/rename", { path: decodeURIComponent(b.dataset.ren), name });
      if (!v) return;
      if (v.ok === false) return say(v.error);
      listFiles(filePath);
    }));
  }

  async function download(path, name) {
    const at = session;
    say(`Downloading ${name}…`);
    try {
      const r = await fetch(base + "remote/files/get?p=" + encodeURIComponent(path), { headers: auth() });
      if (at !== session) return;
      if (!r.ok) {
        const v = await r.json().catch(() => ({}));
        return at === session && say(v.error || "Couldn't download that.");
      }
      const blob = await r.blob();
      // The file finished arriving after a switch: it's not saved or reported on this PC's view.
      if (at !== session) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
      say(`Downloaded ${name} ✓`);
    } catch {
      if (at !== session) return;
      say("The download stopped — check the connection.");
    }
  }

  // What Izuki is doing on the PC (and how the stream is going), every 3 s.
  async function pollStatus() {
    clearTimeout(statusTimer);
    if (!root || root.hidden || !pass) return;
    try {
      const at = session;
      const r = await fetch(base + "remote/status", { signal: within(10000), headers: auth(), cache: "no-store" });
      const v = await r.json();
      if (at !== session) return;
      if (v.ok === false) {
        if (v.error === "pair") return explain("pair");
      } else {
        $(".ai .doing").textContent = v.doing || "";
        $(".ai .stop").hidden = !v.busy;
        const waiting = (v.missions || []).filter((m) => m.state === "waiting" || m.state === "running").length;
        const needs = (v.missions || []).filter((m) => ["needs_you", "partial", "blocked", "failed", "unverified"].includes(m.state)).length;
        $(".ai .stats").textContent =
          `${seen.fps ? seen.fps.toFixed(1) + " pictures/s here" : "—"} · ${Math.round(v.kbps || 0)} kb/s · ${v.encode_ms || 0} ms per picture` +
          (waiting || needs ? ` · missions: ${waiting} to go${needs ? `, ${needs} need you` : ""}` : "");
      }
    } catch {
      /* the stream shows the connection trouble */
    }
    statusTimer = setTimeout(pollStatus, 3000);
  }

  function build() {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
    root = document.createElement("div");
    root.className = "izr";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "Remote for your PC");
    root.innerHTML = `
      <header><b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v4"/></svg></b><select data-pc aria-label="Which PC"></select><select data-quality aria-label="Picture quality">${Object.entries(QUALITY).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}</select><button data-live aria-pressed="true">Live</button><button data-close aria-label="Close">✕</button></header>
      <div class="pair" hidden></div>
      <div class="tabs"><button data-tab="screen" aria-pressed="true">Screen</button><button data-tab="files" aria-pressed="false">Files</button><button data-tab="term" aria-pressed="false">Terminal</button></div>
      <div class="pane" data-pane="files" hidden>
        <div class="crumb"></div>
        <div class="row"><button data-up>Up</button><button data-upload>Upload</button><button data-mkdir>New folder</button></div>
        <input type="file" data-file multiple hidden>
        <div class="files"></div>
      </div>
      <div class="pane" data-pane="term" hidden>
        <div class="term">PowerShell on your PC. Commands that only look run at once; anything that could change something asks you first.\n</div>
        <div class="type"><input type="text" data-cmd placeholder="e.g. Get-ChildItem Downloads" enterkeyhint="send" autocomplete="off" autocapitalize="off" spellcheck="false"><button data-run>Run</button></div>
      </div>
      <div class="pane" data-pane="screen">
      <div class="shot"><span class="wait">Your PC's screen shows here</span><img alt="Your PC's screen — tap to click there"></div>
      <div class="note" aria-live="polite"></div>
      <div class="signin" hidden>
        <div>Tap the box on the screen above, then type here. It goes straight into that box on your PC: Izuki's AI never sees it, and Izuki doesn't keep it.</div>
        <div class="type"><input type="text" data-user placeholder="Email or username" autocomplete="username" enterkeyhint="send" autocapitalize="off" spellcheck="false"><button data-usersend>Type</button></div>
        <div class="type"><input type="password" data-secret placeholder="Password or code" autocomplete="current-password" enterkeyhint="send" autocapitalize="off" spellcheck="false"><button data-secretsend>Type</button></div>
        <button data-signed>I'm signed in, carry on</button>
      </div>
      <div class="ai">
        <div class="doing">…</div>
        <div class="askrow"><input type="text" data-ask placeholder="Ask Izuki to do something on your PC…" enterkeyhint="send" autocomplete="off"><button data-asksend>Ask</button><button class="stop" data-stop hidden>Stop Izuki</button></div>
        <div class="stats"></div>
      </div>
      <div class="pad">Slide to move · tap to click · two fingers: tap = right-click, slide = scroll · press and hold to drag</div>
      <div class="row"><button data-click="left">Click</button><button data-click="right">Right-click</button><button data-click="double">Double</button></div>
      <div class="type"><input type="text" data-typing placeholder="Type on your PC…" enterkeyhint="send" autocomplete="off"><button data-send>Type</button></div>
      <div class="row"><button data-key="enter">Enter</button><button data-key="backspace">⌫</button><button data-key="tab">Tab</button><button data-key="escape">Esc</button><button data-key="left">←</button><button data-key="up">↑</button><button data-key="down">↓</button><button data-key="right">→</button></div>
      <div class="row"><button data-key="ctrl+c">Copy</button><button data-key="ctrl+v">Paste</button><button data-key="ctrl+z">Undo</button><button data-key="alt+tab">Switch</button><button data-key="win">Start</button></div>
      <div class="row"><button data-key="prevtrack" aria-label="Previous track"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 5v14M18 6l-9 6 9 6z"/></svg></button><button data-key="playpause" aria-label="Play or pause"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 5l8 7-8 7zM16 6v12M20 6v12"/></svg></button><button data-key="nexttrack" aria-label="Next track"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 5v14M6 6l9 6-9 6z"/></svg></button><button data-key="volumedown" aria-label="Volume down"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5"/></svg></button><button data-key="volumeup" aria-label="Volume up"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg></button><button data-key="volumemute" aria-label="Mute"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="m16 10 4 4M20 10l-4 4"/></svg></button></div>
      </div>
      <div class="safe"></div>`;
    document.body.append(root);

    $("[data-close]").onclick = close;
    // Several PCs: switch, or add one with its private link (then pair it).
    $("[data-pc]").onchange = async (e) => {
      const v = e.target.value;
      if (v === "+") {
        const link = prompt("Paste the other PC's Izuki link (Settings → Phone → Call Izuki from your phone):");
        fillPcs();
        if (!link) return;
        const ok = window.IzukiPairing ? await window.IzukiPairing.check(link).then((r) => r.link).catch((err) => (alert(String(err.message || err)), null)) : link;
        if (!ok) return;
        const name = prompt("A name for it (e.g. Home desktop):", "PC " + (pcs().length + 1)) || "PC";
        savePcs([...pcs().filter((p) => p.link !== ok), { name, link: ok, pass: "" }]);
        switchTo(ok);
        return;
      }
      switchTo(v);
    };
    root.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => showTab(b.dataset.tab)));
    $("[data-up]").onclick = () => listFiles(root.dataset.up || "");
    $("[data-mkdir]").onclick = async () => {
      const name = prompt("New folder name:");
      if (!name || !filePath) return;
      const v = await post("remote/files/mkdir", { dir: filePath, name });
      if (!v) return;
      if (v.ok === false) return say(v.error);
      listFiles(filePath);
    };
    $("[data-upload]").onclick = () => $("[data-file]").click();
    $("[data-file]").onchange = async (e) => {
      // Every file goes to the PC and folder it was picked for; a switch stops the rest.
      const at = session, to = base, dir = filePath, files = [...e.target.files];
      e.target.value = "";
      for (const f of files) {
        if (at !== session) return;
        say(`Uploading ${f.name}…`);
        try {
          const r = await fetch(`${to}remote/files/put?dir=${encodeURIComponent(dir)}&name=${encodeURIComponent(f.name)}`, { method: "POST", headers: auth(), body: f });
          const v = await r.json();
          if (at !== session) return;
          say(v.ok === false ? `${f.name}: ${v.error}` : `Uploaded ${f.name} ✓`);
        } catch {
          if (at !== session) return;
          say(`${f.name}: the upload stopped — check the connection.`);
        }
      }
      listFiles(filePath);
    };
    const cmdBox = $("[data-cmd]");
    const runCmd = async (confirmed = false, cmd = cmdBox.value.trim()) => {
      if (!cmd) return;
      cmdBox.value = "";
      const out = $(".term");
      if (!confirmed) out.textContent += `\n> ${cmd}\n`;
      const v = await post("remote/term", { cmd, confirmed });
      // Asked on another PC: never confirmed here and run on this one.
      if (!v) return;
      if (v.ok === false) out.textContent += (v.error === "terminal_off" ? "The terminal is off. Turn on “Let my phone use the terminal” on your PC (Settings → Phone)." : "Error: " + v.error) + "\n";
      else if (v.needs_ok) {
        if (confirm(`This could change things on your PC:\n\n${cmd}\n\nRun it?`)) return runCmd(true, cmd);
        out.textContent += "(not run)\n";
      } else out.textContent += (v.output || "") + "\n";
      out.scrollTop = out.scrollHeight;
    };
    $("[data-run]").onclick = () => runCmd();
    cmdBox.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); runCmd(); } });
    const qSel = $("[data-quality]");
    qSel.value = quality;
    qSel.onchange = () => {
      quality = qSel.value;
      try { localStorage.setItem("izuki.remoteQuality", quality); } catch {}
      refresh();
    };
    $("[data-stop]").onclick = () => void send({ op: "stop" }).then(() => pollStatus());
    // "Ask Izuki" — a request to the PC, done there while you watch.
    const askBox = $("[data-ask]");
    const ask = async () => {
      const text = askBox.value.trim();
      if (!text) return;
      askBox.value = "";
      say("Asked — watch it work…");
      const at = session;
      try {
        // This phone's pass names its pairing, and `waits` tells the PC how long it
        // waits here, so a longer job's whole answer reaches this phone later (call.rs).
        const waits = 90000;
        const r = await fetch(base + "talk", { signal: within(waits), method: "POST", headers: { "Content-Type": "application/json", ...auth() }, body: JSON.stringify({ text, waits }) });
        const v = await r.json();
        if (at !== session) return;
        say(v.text ? "Izuki: " + v.text : "");
      } catch {
        if (at !== session) return;
        say("Can't reach your PC — is Izuki open with the phone link on?");
      }
      pollStatus();
    };
    $("[data-asksend]").onclick = ask;
    askBox.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); ask(); } });
    $("[data-live]").onclick = (e) => {
      live = !live;
      e.currentTarget.setAttribute("aria-pressed", String(live));
      e.currentTarget.textContent = live ? "Live" : "Off";
      if (live) refresh();
      else stopStream();
    };
    root.querySelectorAll("[data-click]").forEach((b) => (b.onclick = () => {
      const k = b.dataset.click;
      void send({ op: "click", button: k === "right" ? "right" : "left", double: k === "double" });
    }));
    root.querySelectorAll("[data-key]").forEach((b) => (b.onclick = () => void send({ op: "key", combo: b.dataset.key })));
    // Each box types into whatever has the keyboard on the PC. (By its own mark:
    // ".type input" alone found the Terminal's box first, so Type sent nothing.)
    // The password box is marked secret: the PC types it only into a box it
    // confirms is a password box, key by key, never through its clipboard.
    for (const [box, button, secret] of [["[data-typing]", "[data-send]", false], ["[data-user]", "[data-usersend]", false], ["[data-secret]", "[data-secretsend]", true]]) {
      const input = $(box);
      // The PC these words were typed for: they go to that PC only.
      let typedFor = session;
      input.addEventListener("input", () => { typedFor = session; });
      const typeIt = () => {
        const text = input.value;
        if (!text) return;
        // A username or password waits for this PC's own picture first.
        if (box !== "[data-typing]" && !fresh) return say("Wait for this PC's screen to show, then press Type.");
        input.value = "";
        if (typedFor !== session) return say("That was typed while another PC was open, so it wasn't sent. Type it again for this PC.");
        void send(secret ? { op: "type", text, secret } : { op: "type", text });
      };
      $(button).onclick = typeIt;
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); typeIt(); } });
    }
    $("[data-signed]").onclick = () => {
      const done = signedIn;
      if (!done) return;
      discardSignIn();
      close();
      done();
    };

    // A tap on the screen view: the pointer goes there, and clicks.
    $(".shot img").addEventListener("click", (e) => {
      const img = e.currentTarget;
      const box = img.getBoundingClientRect();
      // The picture is "contain"-fitted: work out where it actually sits.
      const iw = img.naturalWidth || 16, ih = img.naturalHeight || 9;
      const scale = Math.min(box.width / iw, box.height / ih);
      const w = iw * scale, h = ih * scale;
      const nx = (e.clientX - box.left - (box.width - w) / 2) / w;
      const ny = (e.clientY - box.top - (box.height - h) / 2) / h;
      if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;
      // Only on this PC's own picture; and a point answered after a switch never becomes a click.
      if (!fresh) return;
      const at = session;
      // Click only where the pointer really went: never at its old spot after a failed move.
      void send({ op: "point", nx, ny }).then((v) => v.ok && at === session && send({ op: "click", button: "left" }));
    });

    // The trackpad.
    const pad = $(".pad");
    const touches = new Map();
    // gestureAt: the PC view a touch began on; it never acts on another.
    let start = 0, moved = 0, maxFingers = 0, holdTimer = 0, lastScrollY = null, scrollAcc = 0, gestureAt = -1;
    pad.addEventListener("pointerdown", (e) => {
      if (!touches.size) gestureAt = session;
      pad.setPointerCapture?.(e.pointerId);
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      maxFingers = Math.max(maxFingers, touches.size);
      // A second finger during a drag: let go first (it becomes a scroll).
      if (touches.size >= 2) releaseDrag();
      if (touches.size === 1) {
        start = performance.now();
        moved = 0;
        // Press and hold, still: pick it up to drag.
        holdTimer = setTimeout(() => {
          if (moved < 8 && touches.size === 1 && gestureAt === session) {
            dragging = true;
            navigator.vibrate?.(20);
            void send({ op: "down", button: "left" });
          }
        }, 450);
      }
    });
    pad.addEventListener("pointermove", (e) => {
      const t = touches.get(e.pointerId);
      if (!t || gestureAt !== session) return;
      const dx = e.clientX - t.x, dy = e.clientY - t.y;
      t.x = e.clientX;
      t.y = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      if (touches.size >= 2) {
        // Two fingers: scroll.
        const ys = [...touches.values()].map((p) => p.y);
        const y = ys.reduce((a, b) => a + b, 0) / ys.length;
        if (lastScrollY !== null) {
          scrollAcc += (lastScrollY - y) / 18;
          const n = Math.trunc(scrollAcc);
          if (n) {
            scrollAcc -= n;
            void send({ op: "scroll", dy: n });
          }
        }
        lastScrollY = y;
        return;
      }
      // Faster finger, further pointer (like a laptop trackpad).
      const speed = Math.hypot(dx, dy);
      const gain = 1.6 + Math.min(3, speed / 6);
      move(dx * gain, dy * gain);
    });
    const end = (e) => {
      if (!touches.has(e.pointerId)) return;
      touches.delete(e.pointerId);
      clearTimeout(holdTimer);
      if (touches.size) return;
      lastScrollY = null;
      scrollAcc = 0;
      const quick = performance.now() - start < 260 && moved < 10;
      if (dragging) {
        releaseDrag();
      } else if (quick && gestureAt === session) {
        void send({ op: "click", button: maxFingers >= 2 ? "right" : "left" });
      }
      maxFingers = 0;
    };
    pad.addEventListener("pointerup", end);
    pad.addEventListener("pointercancel", end);
  }

  window.IzukiRemote = { open, close };
})();
