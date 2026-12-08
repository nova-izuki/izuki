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
const phone = window.matchMedia("(max-width: 720px)").matches;

let state = "awake";
let heardOnce = false;
let wakeTimer = 0;
let toastTimer = 0;
let scene = "mail";
let pendingScene = "mail";
let pendingApp = "";
let mailSent = false;

const connected = new Set(["gmail", "calendar", "web", "pc"]);

const APP_NAMES = {
  gmail: "Gmail",
  calendar: "Calendar",
  drive: "Drive",
  slack: "Slack",
  notion: "Notion",
  web: "Web",
  pc: "This PC",
};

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

const SCENES = {
  mail: () =>
    mailSent
      ? {
          context: "In Gmail · Sarah Chen · sent just now",
          headline: "Sent to Sarah.",
          sub: "Friday at 10. I’ll tell you when she replies — nothing else is moving.",
        }
      : {
          context: "In Gmail · 1 new from Sarah",
          headline: "I can reply to Sarah.",
          sub: "She asked if Friday at 10 works. I wrote this — you only need to say yes.",
        },
  day: {
    context: "Today · 3 things · walkthrough at 10:00",
    headline: "Your day, handled.",
    sub: "One walkthrough, one focus block and the deck. I can make room for all three.",
  },
  files: {
    context: "Files · Google Drive · 1 match",
    headline: "Found the timeline.",
    sub: "Timeline-v4.pdf is the revised one Sarah mentioned. I can attach it to your reply.",
  },
  web: {
    context: "On the web · Houston weekend · 3 sources",
    headline: "Saturday is the good day.",
    sub: "Dry and warm, around 24°C. Sunday turns wet after 4pm — I checked three sources.",
  },
  all: () => ({
    context: `Everything · ${connected.size} apps ready`,
    headline: "What should we do next?",
    sub: "Pick one. I’ll take it from there — and ask before anything leaves your account.",
  }),
};

const WAKE_SAMPLE = {
  mail: "“Reply to Sarah that Friday works.”",
  day: "“Plan my day around the walkthrough.”",
  files: "“Find the revised timeline.”",
  web: "“What’s the weather in Houston this weekend?”",
  all: "“What else can you do?”",
};

function timeNow() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

function toast(text) {
  if (!toastEl) return;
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

  if (listen) listen.hidden = next !== "listening";
  const heard = $("[data-heard]");
  if (heard) heard.hidden = !(next === "awake" && heardOnce);

  dot.setAttribute("aria-expanded", String(next === "awake"));
  dot.setAttribute(
    "aria-label",
    next === "awake" ? "Talk to IZUKI" : next === "asleep" ? "Wake IZUKI" : "Listening"
  );

  const hint = $("[data-dot-hint]");
  if (hint) {
    hint.textContent =
      next === "awake"
        ? "Talk · Space"
        : next === "asleep"
          ? phone
            ? "Tap me to wake"
            : "Tap me · or press Space"
          : "Listening…";
  }
}

function updateAppsRow() {
  const names = [...connected].map((key) => APP_NAMES[key]).filter(Boolean);
  const namesEl = $("[data-apps-names]");
  if (namesEl) {
    const shown = names.slice(0, 3).join(", ");
    namesEl.textContent = names.length > 3 ? `${shown} +${names.length - 3}` : shown;
  }

  const count = $("[data-apps-count]");
  if (count) count.textContent = `${connected.size} apps ready`;

  const allCount = $("[data-connected-count]");
  if (allCount) allCount.textContent = `${connected.size} connected`;
}

function showScene(name) {
  if (!SCENES[name]) return;
  scene = name;
  $$("[data-scene-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.scenePanel !== name;
  });

  const copy = typeof SCENES[name] === "function" ? SCENES[name]() : SCENES[name];
  $("[data-context]").textContent = copy.context;
  $("[data-headline]").textContent = copy.headline;
  $("[data-sub]").textContent = copy.sub;
  updateAppsRow();
}

function wake() {
  if (state === "listening") return;
  clearTimeout(wakeTimer);
  heardOnce = false;

  pendingScene = SCENES[scene] ? scene : "mail";
  const said = $("[data-said]");
  if (said) said.textContent = WAKE_SAMPLE[pendingScene] || WAKE_SAMPLE.mail;
  const heard = $("[data-heard]");
  if (heard) heard.hidden = true;
  setState("listening");

  wakeTimer = window.setTimeout(
    () => {
      heardOnce = true;
      setState("awake");
      showScene(pendingScene);
    },
    reduced ? 900 : 4200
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
  const row = $(`[data-app-state="${name}"]`);
  if (row) {
    row.textContent = on ? "Connected" : "Not connected";
    row.classList.toggle("is-on", on);
  }

  const action = $(`[data-connect-app="${name}"]`);
  if (action) action.hidden = on;

  updateAppsRow();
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
    status.textContent = "Connected as demo@izuki.local · demo only.";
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

function renderSteps(sent) {
  const steps = $("[data-steps]");
  if (!steps) return;
  steps.innerHTML = sent
    ? '<li class="is-done"><i aria-hidden="true">✓</i>Read the email</li><li class="is-done"><i aria-hidden="true">✓</i>Wrote a reply</li><li class="is-done"><i aria-hidden="true">✓</i>Sent</li>'
    : '<li class="is-done"><i aria-hidden="true">✓</i>Read the email</li><li class="is-done"><i aria-hidden="true">✓</i>Wrote a reply</li><li class="is-now"><i aria-hidden="true"></i>Waiting for you</li>';
}

function sendDraft() {
  if (mailSent) return;

  mailSent = true;
  $("[data-action-card]").hidden = true;
  $("[data-sent]").hidden = false;
  $("[data-edit]").hidden = true;
  renderSteps(true);
  showScene("mail");

  logActivity("Sent the reply to Sarah", "YOU SAID YES");
  toast("Sent to Sarah · local demo");
}

function undoDraft() {
  mailSent = false;
  $("[data-action-card]").hidden = false;
  $("[data-sent]").hidden = true;
  $("[data-action-card]").classList.remove("is-dismissed");
  $("[data-edit]").hidden = true;
  renderSteps(false);
  showScene("mail");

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

  $("[data-headline]").textContent = "Make it sound like you.";
  $("[data-sub]").textContent = "Change anything. Nothing sends until you tap.";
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
  showScene("mail");
  $("[data-headline]").textContent = "Updated. Still yours to send.";
  $("[data-sub]").textContent = "Here’s the updated draft. Nothing sends until you tap.";
  renderSteps(false);
  logActivity("Updated the draft", "AUTO", true);
  toast("Draft updated · nothing sent");
}

function cancelEdit() {
  $("[data-edit]").hidden = true;
  $("[data-action-card]").hidden = false;
  showScene("mail");
}

function dismissDraft() {
  const card = $("[data-action-card]");
  if (!card) return;
  card.classList.add("is-dismissed");
  $("[data-headline]").textContent = "Okay — later.";
  $("[data-sub]").textContent = "The draft is saved in Gmail. Nothing was sent.";
  toast("Not now. The draft stays in Gmail.");
}

function checkAgain() {
  const button = $("[data-action='web-again']");
  if (!button) return;
  button.textContent = "Checked just now";
  toast("Checked 3 sources · local sample");
  window.setTimeout(() => {
    button.textContent = "Check again";
  }, 1600);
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

  const tryButton = event.target.closest("[data-try]");
  if (tryButton) {
    pendingScene = tryButton.dataset.try;
    if (state === "listening") skipWake();
    else showScene(pendingScene);
    return;
  }

  const goto = event.target.closest("[data-goto]");
  if (goto) {
    const target = goto.dataset.goto;
    if (target === "connectors") openConnectors();
    else if (target === "pc") {
      showScene("all");
      toast("This PC: I can see the screen and the apps in front. Permission by permission.");
    } else showScene(target);
    return;
  }

  const connectButton = event.target.closest("[data-connect-app]");
  if (connectButton) {
    openConnect(connectButton.dataset.connectApp);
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
    case "day":
      showScene("day");
      break;
    case "files":
      showScene("files");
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
    case "day-block":
      toast("Calendar is a write. The real app would show the block and ask first.");
      break;
    case "file-attach":
      toast("Attaching changes the email. The real app would show it and ask first.");
      break;
    case "file-open":
      toast("Opening Timeline-v4.pdf in Drive · local sample.");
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

listen.addEventListener("click", (event) => {
  if (event.target.closest("[data-try]")) return;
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
  $("[data-headline]").textContent = "I’ve got it.";
  $("[data-sub]").textContent = "The real app would answer right here. This study has no model.";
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
    (target.matches("input, textarea, select, button, a, [contenteditable='true']") ||
      target.isContentEditable);
  if (typing || $("dialog[open]")) return;

  event.preventDefault();
  if (state === "listening") skipWake();
  else wake();
});

// No surprises on load: the concept opens awake so the panel can be read.
setState("awake");
showScene("mail");
updateAppsRow();
renderSteps(false);
