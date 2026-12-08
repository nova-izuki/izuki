// Dot — local interactions only. No model, microphone, network or connected
// account is touched. The point is the shape of the interaction: wake, context,
// one proposed action, an explicit yes for writes, and a quiet fallback.

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const body = document.body;
const listen = $("[data-listen]");
const dot = $("[data-dot]");
const toastEl = $("[data-toast]");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let state = "awake";
let heardOnce = false;
let wakeTimer = 0;
let toastTimer = 0;
let scene = "mail";
let pendingScene = "mail";
let pendingApp = "";
let mailSent = false;

const connected = new Set(["gmail", "calendar", "web", "pc"]);

const APPS = {
  gmail: {
    name: "Gmail",
    mark: "M",
    markClass: "x-appmark-mail",
    provider: "Google",
    sub: "Read the messages you ask about, draft in your voice, and send only after you approve.",
    scopes: [
      "Read the messages and threads you ask about",
      "Create drafts in your voice",
      "Send only after you approve the draft",
    ],
  },
  calendar: {
    name: "Google Calendar",
    mark: "31",
    markClass: "x-appmark-cal",
    provider: "Google",
    sub: "See your day, and add or move an event only when you approve it.",
    scopes: [
      "Read the events on your calendars",
      "Create or move an event when you ask",
      "Never change an event without your yes",
    ],
  },
  drive: {
    name: "Google Drive",
    mark: "D",
    markClass: "x-appmark-drive",
    provider: "Google",
    sub: "Find the files you choose. Create docs and sheets only when you ask.",
    scopes: [
      "Find and read the files you choose",
      "Create a doc or sheet when you ask",
      "Never change a file without your yes",
    ],
  },
  slack: {
    name: "Slack",
    mark: "S",
    markClass: "x-appmark-slack",
    provider: "Slack",
    sub: "Read the channels you choose, and post only after you approve the message.",
    scopes: [
      "Read the channels you choose",
      "Draft a message in your voice",
      "Post only after you approve it",
    ],
  },
  notion: {
    name: "Notion",
    mark: "N",
    markClass: "x-appmark-notion",
    provider: "Notion",
    sub: "Read the pages you choose, and write only when you ask.",
    scopes: [
      "Read the pages you choose",
      "Create or update a page when you ask",
      "Never change a page without your yes",
    ],
  },
};

const CONTEXT = {
  mail: () =>
    mailSent
      ? "In Gmail · Sarah Chen · sent just now"
      : "In Gmail · Sarah Chen · “Re: Friday walkthrough”",
  web: () => "On the web · Houston weekend · 3 sources",
  all: () => `${connected.size} connected · this PC · the rest through Composio`,
};

const RAIL = {
  mail: () =>
    mailSent
      ? "The reply is sent. Nothing else is moving."
      : "Gmail is in front. I can read the subject, not your screen.",
  web: () => "Three sources checked. I can show the receipts.",
  all: () => "Email, apps, files, screen, voice and the web — one presence.",
};

const WAKE_SAMPLE = {
  mail: { said: "“Reply to Sarah that Friday works.”", scene: "mail" },
  web: { said: "“What’s the weather in Houston this weekend?”", scene: "web" },
  all: { said: "“What else can you do?”", scene: "all" },
};

function timeNow() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

function toast(text) {
  toastEl.textContent = text;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.hidden = true;
  }, 3000);
}

function setState(next) {
  state = next;
  body.dataset.state = next;

  const label = next === "awake" ? "HERE" : next === "listening" ? "LISTENING" : "ASLEEP";
  $("[data-state-label]").textContent = label;
  $("[data-rail-state]").textContent = next === "awake" ? "Here" : next === "listening" ? "Listening" : "Asleep";
  $("[data-heard]").hidden = !(next === "awake" && heardOnce);
  $("[data-listen]").hidden = next !== "listening";

  dot.setAttribute("aria-expanded", String(next === "awake"));
  dot.setAttribute("aria-label", next === "awake" ? "Talk to IZUKI" : next === "asleep" ? "Wake IZUKI" : "Listening");

  const hint = $("[data-dot-hint]");
  hint.textContent = next === "awake" ? "Talk · Space" : next === "asleep" ? "Click to wake · Space" : "Listening…";

  if (next === "asleep") {
    $("[data-rail-note]").textContent = "Resting. Click the dot or press Space.";
  }
}

function showScene(name) {
  scene = name;
  $$("[data-scene-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.scenePanel !== name;
  });
  $("[data-context]").textContent = CONTEXT[name]();
  $("[data-rail-note]").textContent = RAIL[name]();

  const count = $("[data-connected-count]");
  if (count) count.textContent = `${connected.size} connected`;
}

function wake() {
  if (state === "listening") return;
  clearTimeout(wakeTimer);
  heardOnce = false;

  const sample = WAKE_SAMPLE[scene] || WAKE_SAMPLE.mail;
  pendingScene = sample.scene;
  $("[data-said]").textContent = sample.said;
  $("[data-heard]").hidden = true;
  setState("listening");

  wakeTimer = window.setTimeout(
    () => {
      heardOnce = true;
      setState("awake");
      showScene(pendingScene);
    },
    reduced ? 700 : 2600
  );
}

function skipWake() {
  if (state !== "listening") return;
  clearTimeout(wakeTimer);
  heardOnce = true;
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  setState("awake");
  showScene(pendingScene);
}

function sleep() {
  clearTimeout(wakeTimer);
  heardOnce = false;
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  setState("asleep");
}

function openDialog(selector) {
  const dialog = $(selector);
  if (!dialog) return;
  $$("dialog[open]").forEach((open) => {
    if (open !== dialog) open.close();
  });
  if (!dialog.open) dialog.showModal();
}

function openConnectors() {
  openDialog("[data-connectors]");
}

function updateConnector(name, on) {
  const chip = $(`[data-connector="${name}"]`);
  if (chip) {
    chip.classList.toggle("is-on", on);
    const stateLabel = $("b", chip);
    if (stateLabel) stateLabel.textContent = on ? "on" : "connect";
  }

  const row = $(`[data-app-state="${name}"]`);
  if (row) {
    row.textContent = on ? "Connected" : "Not connected";
    row.classList.toggle("is-on", on);
  }

  const action = $(`[data-connect-app="${name}"]`);
  if (action) action.hidden = on;

  const count = $("[data-connected-count]");
  if (count) count.textContent = `${connected.size} connected`;
}

function openConnect(name) {
  const app = APPS[name];
  if (!app) return;

  pendingApp = name;
  const dialog = $("[data-connect]");
  const mark = $("[data-connect-mark]");
  const title = $("#x-connect-title");
  const sub = $("[data-connect-sub]");
  const scopes = $("[data-connect-scopes]");
  const button = $("[data-action='do-connect']");
  const status = $("[data-connect-status]");

  if (!dialog || !mark || !title || !sub || !scopes || !button || !status) return;

  mark.className = `x-appmark ${app.markClass}`;
  mark.textContent = app.mark;
  title.textContent = `Connect ${app.name}`;
  sub.textContent = app.sub;
  scopes.replaceChildren(
    ...app.scopes.map((scope) => {
      const li = document.createElement("li");
      li.textContent = scope;
      return li;
    })
  );
  button.textContent = `Open ${app.provider} sign-in`;
  button.disabled = false;
  status.textContent = "";

  openDialog("[data-connect]");
}

function doConnect() {
  const app = APPS[pendingApp];
  if (!app) return;

  const button = $("[data-action='do-connect']");
  const status = $("[data-connect-status]");
  if (!button || !status || button.disabled) return;

  button.disabled = true;
  status.textContent = `Waiting for ${app.provider}…`;

  window.setTimeout(() => {
    connected.add(pendingApp);
    updateConnector(pendingApp, true);
    status.textContent = `Connected as demo@izuki.local · demo only.`;
    button.textContent = "Connected";
    logActivity(`Connected ${app.name}`, "DEMO", true);
    toast(`${app.name} connected · local demo`);

    window.setTimeout(() => {
      const dialog = $("[data-connect]");
      if (dialog?.open) dialog.close();
    }, 850);
  }, 1100);
}

function logActivity(text, badge, auto = false) {
  const ledger = $("[data-ledger]");
  if (!ledger) return;

  if (text.startsWith("Sent")) {
    [...ledger.children].find((item) => item.textContent.includes("Waiting for your yes"))?.remove();
  }

  const li = document.createElement("li");
  const time = document.createElement("time");
  time.textContent = timeNow();
  const line = document.createElement("p");
  line.textContent = text;
  const tag = document.createElement("span");
  tag.className = `x-badge${auto ? " x-badge-auto" : ""}`;
  tag.textContent = badge;

  li.append(time, line, tag);
  ledger.prepend(li);

  while (ledger.children.length > 8) ledger.lastElementChild.remove();
}

function sendDraft() {
  if (mailSent) return;

  mailSent = true;
  $("[data-action-card]").hidden = true;
  $("[data-sent]").hidden = false;
  $("[data-edit]").hidden = true;
  $("[data-context]").textContent = CONTEXT.mail();
  $("[data-rail-note]").textContent = RAIL.mail();
  $("[data-just]").innerHTML = 'Just did: read 3 emails · sent 1 reply. <button type="button" data-action="activity">See all</button>';

  logActivity("Sent the reply to Sarah", "YOU SAID YES");
  toast("Sent to Sarah · local demo");
}

function undoDraft() {
  mailSent = false;
  $("[data-action-card]").hidden = false;
  $("[data-sent]").hidden = true;
  $("[data-action-card]").classList.remove("is-dismissed");
  $("[data-context]").textContent = CONTEXT.mail();
  $("[data-rail-note]").textContent = RAIL.mail();
  $("[data-just]").innerHTML = 'Just did: read 3 emails · drafted 1 reply. <button type="button" data-action="activity">See all</button>';

  logActivity("Restored the draft", "AUTO", true);
  toast("Draft restored · nothing was sent twice");
}

function editDraft() {
  const card = $("[data-action-card]");
  const editor = $("[data-edit]");
  const input = $("[data-edit-input]");
  if (!card || !editor || !input) return;

  card.hidden = true;
  card.classList.remove("is-dismissed");
  editor.hidden = false;
  input.value = $("[data-draft]").textContent.trim();
  input.focus();
}

function saveDraft() {
  const input = $("[data-edit-input]");
  const draft = $("[data-draft]");
  if (!input || !draft) return;

  const next = input.value.trim();
  if (!next) {
    input.focus();
    toast("A draft needs words first.");
    return;
  }

  draft.textContent = next;
  $("[data-edit]").hidden = true;
  $("[data-action-card]").hidden = false;
  $("[data-action-card]").classList.remove("is-dismissed");
  logActivity("Updated the draft", "AUTO", true);
  toast("Draft updated · nothing sent");
}

function cancelEdit() {
  $("[data-edit]").hidden = true;
  $("[data-action-card]").hidden = false;
}

function dismissDraft() {
  const card = $("[data-action-card]");
  if (!card) return;
  card.classList.add("is-dismissed");
  toast("Not now. The draft stays in Gmail.");
}

function checkAgain() {
  const stamp = $("[data-web-time]");
  if (!stamp) return;
  stamp.textContent = "checking 3 sources…";
  window.setTimeout(() => {
    stamp.textContent = "checked just now";
    toast("Checked 3 sources · local sample");
  }, 700);
}

function typeInstead(force) {
  const form = $("[data-type]");
  const input = $("[data-type-input]");
  if (!form || !input) return;

  const open = typeof force === "boolean" ? force : form.hidden;
  form.hidden = !open;
  if (open) input.focus();
  else input.blur();
}

// ---- events -------------------------------------------------------------

document.addEventListener("click", (event) => {
  const close = event.target.closest("[data-close]");
  if (close) {
    close.closest("dialog")?.close();
    return;
  }

  const settingsButton = event.target.closest("[data-open-settings]");
  if (settingsButton) {
    openDialog("[data-settings]");
    return;
  }

  const chip = event.target.closest("[data-connector]");
  if (chip) {
    const name = chip.dataset.connector;
    if (connected.has(name)) openConnectors();
    else openConnect(name);
    return;
  }

  const connectButton = event.target.closest("[data-connect-app]");
  if (connectButton) {
    openConnect(connectButton.dataset.connectApp);
    return;
  }

  const cap = event.target.closest("[data-cap]");
  if (cap) {
    const detail = $("small", cap)?.textContent ?? "";
    toast(`${cap.dataset.cap} · ${detail}. The real app uses the connected service or IZUKI’s own automation.`);
    return;
  }

  const actionEl = event.target.closest("[data-action]");
  if (!actionEl) return;

  const action = actionEl.dataset.action;
  switch (action) {
    case "wake":
      wake();
      break;
    case "sleep":
      sleep();
      break;
    case "skip":
      skipWake();
      break;
    case "send":
      sendDraft();
      break;
    case "undo":
      undoDraft();
      break;
    case "edit":
      editDraft();
      break;
    case "save-edit":
      saveDraft();
      break;
    case "cancel-edit":
      cancelEdit();
      break;
    case "dismiss":
      dismissDraft();
      break;
    case "connectors":
      openConnectors();
      break;
    case "do-connect":
      doConnect();
      break;
    case "activity":
      openDialog("[data-activity]");
      break;
    case "mail":
      showScene("mail");
      break;
    case "web":
      showScene("web");
      break;
    case "all":
      showScene("all");
      break;
    case "web-again":
      checkAgain();
      break;
    case "web-calendar":
      toast("Calendar is a write. The real app would show the event and ask first.");
      break;
    case "source":
      toast("Sources open in the real app; this study stays local.");
      break;
    case "type":
      typeInstead();
      break;
  }
});

dot.addEventListener("click", () => {
  if (state === "listening") skipWake();
  else wake();
});

listen.addEventListener("click", () => {
  if (state === "listening") skipWake();
});

$("[data-type]")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("[data-type-input]");
  if (!input) return;
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

  input.value = "";
  typeInstead(false);
  $("[data-context]").textContent = `You typed · “${text}”`;
  toast("Typed requests use the same brain in the real app. This study has no model.");
});

$$("[data-toggle-glass]").forEach((input) => {
  input.addEventListener("change", () => {
    body.classList.toggle("no-glass", !input.checked);
  });
});

$$("[data-toggle-motion]").forEach((input) => {
  input.addEventListener("change", () => {
    body.classList.toggle("no-motion", !input.checked);
  });
});

$$("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

window.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === ",") {
    event.preventDefault();
    openDialog("[data-settings]");
    return;
  }

  if (event.key === "Escape") {
    if ($("dialog[open]")) return;
    const typeForm = $("[data-type]");
    if (typeForm && !typeForm.hidden) {
      event.preventDefault();
      typeInstead(false);
      return;
    }
    if (state === "listening") {
      event.preventDefault();
      skipWake();
    } else if (state === "awake") {
      event.preventDefault();
      sleep();
    }
    return;
  }

  if (event.code !== "Space") return;
  const target = event.target;
  const typing =
    target instanceof HTMLElement &&
    (target.matches("input, textarea, select, button, a, [contenteditable='true']") || target.isContentEditable);
  if (typing || $("dialog[open]")) return;

  event.preventDefault();
  if (state === "listening") skipWake();
  else wake();
});

// No surprises on load: the concept opens awake so the panel can be read.
setState("awake");
showScene("mail");
