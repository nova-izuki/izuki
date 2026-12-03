// Driving the tab the person is actually on: read its controls, click one, type
// into one. Izuki answers about the page it is already reading; when the answer
// carries [PAGE_CLICK: n] or [PAGE_TYPE: n | words], the panel does it here, in
// this tab, on the site the person is signed in to — not in a browser window of
// Izuki's own.
//
// The tag names carry PAGE_ on purpose: Izuki on the PC has its own [CLICK: n]
// and [TYPE: n | words] for its own browser window, and those must never be
// performed here by mistake (or the other way round).
//
// Both kinds of box are numbered: an <input>/<textarea>, and a contenteditable
// or role="textbox" one — Slack, WhatsApp Web, Gmail's compose and most chat
// boxes are the second kind, and a list that skipped them could not type a reply.
//
// pageControls, clickControl and typeControl are injected with
// chrome.scripting.executeScript({ func }), so each one must stand alone: no
// imports, no module scope, nothing but the DOM. The tag parser and the prompt
// are pure so tools/panel-actions-check.mjs can pin them.

/** How many controls are ever numbered, and the most an answer may act on. */
export const MAX_ITEMS = 120;

/**
 * Words on a control that change the world instead of moving around the page:
 * sending, buying, deleting. A page (or a model reading one) must never get
 * these pressed by itself — the person can do it, or ask for exactly that.
 */
const RISKY = /\b(log ?out|sign ?out|delete|remove|unsubscribe|submit|send|post|publish|buy|pay|purchase|order|checkout|confirm|approve|reset|transfer|withdraw|finish|turn ?in|hand ?in|end (?:attempt|exam|test|quiz))\b/i;

/** How far one task may go before it stops and hands back to the person. */
export const MAX_STEPS = 12;
export const MAX_ROUNDS = 5;

/**
 * May it take another look-then-act round? A page that keeps proposing steps
 * would otherwise loop: the budget is what ends it, not the model saying so.
 * `landed` is how many steps the round actually did on the page — a round the
 * page took nothing from is the end of the task, not something to try again.
 */
export function moreRounds(steps, rounds, landed = 1) {
  return landed > 0 && steps < MAX_STEPS && rounds < MAX_ROUNDS;
}

/**
 * What to do after a round: carry on, or stop and say why. `asked` is whether
 * the answer carried any tags at all; `landed` is how many of them the page
 * took ("couldn't press it" is a step that changed nothing).
 */
export function roundVerdict({ asked, landed, steps, rounds, queued = 0 }) {
  if (!asked) return "quiet"; // the answer was only words: nothing left to do
  if (queued) return "queued"; // somebody is waiting with a question of their own
  if (!landed) return "unchanged"; // pressing again would change nothing either
  return moreRounds(steps, rounds, landed) ? "again" : "budget";
}

/**
 * May a question start now? A continuation — the same task carrying on after a
 * step — waits its turn when the panel is busy instead of being dropped. The
 * hand-off to the next round is a moment long, and a question that got the
 * panel first used to end the task with no word about why. A question the
 * person typed while something is running is refused here and queued by the
 * panel, as before.
 */
export function startNow({ busy = false, starting = false, desktopTask = false, continuation = false } = {}) {
  if (!busy && !starting && !desktopTask) return "start";
  return continuation ? "wait" : "refuse";
}

/** Is pressing this control a commitment rather than a click? */
export function riskyControl(label) {
  return RISKY.test(String(label || ""));
}

/**
 * Would doing this make a commitment? A control can commit by its own name
 * ("Send"), and so can a key: Enter in a message box sends the message even
 * though the box itself is only called "Message". Both are the person's.
 */
export function committal(label, enterSends) {
  return riskyControl(label) || !!enterSends;
}


/**
 * The actions an answer asks for, in the order it asked for them.
 *
 * [PAGE_CLICK: 3] presses item 3 and [PAGE_TYPE: 3 | hello ⏎] types into it (⏎
 * presses Enter). A TYPE with no words is not an action, a number that was
 * never numbered is not one either, and anything the page didn't offer is
 * dropped rather than guessed at.
 */
export function actionTags(text) {
  const out = [];
  const re = /\[PAGE_(CLICK|TYPE)\s*:\s*#?(\d+)(?:\s*\|\s*([^\]]*))?\]/gi;
  let found;
  while ((found = re.exec(String(text || "")))) {
    const n = Number(found[2]);
    if (!Number.isInteger(n) || n < 1 || n > MAX_ITEMS) continue;
    if (found[1].toUpperCase() === "CLICK") {
      out.push({ op: "click", n });
      continue;
    }
    const raw = String(found[3] || "").trim();
    if (!raw) continue;
    const submit = raw.endsWith("\u23ce");
    out.push({ op: "type", n, text: raw.replace(/\u23ce$/, "").trim(), submit });
  }
  return out;
}

/** The same answer without its action tags: what the person reads. */
export function stripActions(text) {
  return String(text || "")
    .replace(/\[PAGE_(?:CLICK|TYPE)\s*:\s*#?\d+(?:\s*\|[^\]]*)?\]/gi, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** What the model is told when a page can be used, with the numbered controls. */
export function actionPrompt(items) {
  const list = (Array.isArray(items) ? items : [])
    .slice(0, 60)
    .map((i) => {
      const choices = i.choices?.length ? ` Options: ${i.choices.map((c) => JSON.stringify(c)).join(", ")}.` : "";
      return `${i.n}. ${i.kind} \u201c${String(i.label || "").replace(/\s+/g, " ").slice(0, 80)}\u201d${choices}`;
    })
    .join("\n");
  return `
[This page is open in the person's browser and you can use it. To act, reply with ONLY the tags, then you will get the page again and can carry on: a task may take up to 12 steps, and you should keep going until it is done. When there is nothing left to press, answer in words for the person.
[PAGE_CLICK: n] \u2014 press item n.
[PAGE_TYPE: n | words] \u2014 type into item n (end the words with \u23ce to press Enter).
For a dropdown, use PAGE_TYPE with the exact visible option label; do not click the dropdown or press Enter. For a checkbox, use PAGE_TYPE with checked or unchecked.
Never type a password or a card number. Never send, post, buy or delete unless the person asked for exactly that, in this conversation \u2014 and Enter in a box that sends is a send, so it is refused.
${list}
]`;
}

// ---- injected into the tab --------------------------------------------------

/** Every visible thing on the page that can be pressed or typed into, numbered. */
export function pageControls() {
  // A graded quiz is the person's own: Izuki says the answer, it never picks one
  // (assess.js is injected first; practice pages stay usable).
  const heading = document.querySelector?.("h1")?.innerText || "";
  if (globalThis.IzukiAssess?.kind(`${document.title || ""} ${heading}`, location.href, document.body?.innerText || "") === "graded")
    return { title: document.title || "", url: location.href, items: [], graded: true };
  const name = (el) =>
    String(el.getAttribute("aria-label") || Array.from(el.labels || [], (label) => label.innerText || label.textContent || "").join(" ") || el.getAttribute("title") || el.getAttribute("placeholder") || el.getAttribute("data-placeholder") || (String(el.tagName).toUpperCase() !== "SELECT" && (el.innerText || el.value)) || el.name || (String(el.tagName).toUpperCase() === "SELECT" ? "Dropdown" : ""))
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 80);
  const shown = (el) => {
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return false;
    const box = el.getBoundingClientRect();
    return box.width >= 8 && box.height >= 8;
  };
  const kind = (el, tag) => {
    // A composer is a div with words you can type in, not a button.
    if (tag !== "INPUT" && tag !== "TEXTAREA" &&
        (el.getAttribute("contenteditable") !== null || String(el.getAttribute("role") || "").toLowerCase() === "textbox")) return "field";
    if (tag === "A") return "link";
    if (tag === "SELECT") return "choice";
    if (tag === "TEXTAREA") return "field";
    if (tag === "INPUT") {
      const type = String(el.type || "text").toLowerCase();
      if (type === "checkbox" || type === "radio") return "check";
      return "field";
    }
    return "button";
  };
  // Last look's numbers are stale now: nothing may point at an old item.
  for (const old of document.querySelectorAll("[data-izuki-n]")) {
    old.removeAttribute("data-izuki-n");
    old.removeAttribute("data-izuki-sends");
  }
  const items = [];
  const all = document.querySelectorAll(
    'a[href], button, [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="checkbox"], [role="radio"], input, textarea, select, summary, [contenteditable], [role="textbox"]'
  );
  // Does Enter here send what is typed? Copied inline, not called from module
  // scope: executeScript serialises this function's own text, and a name outside
  // it would throw in the page and leave the panel with no controls at all.
  const sendsFromHere = (el) => {
    const own = String(el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.getAttribute("data-placeholder") || el.name || el.getAttribute("title") || "").replace(/\s+/g, " ");
    // A composer sends on Enter whatever it is called — "Message #general", "Type
    // a message", or nothing at all. The exceptions are the long-form boxes, whose
    // Enter is a new line and whose send is a separate button: Gmail's
    // "Message Body", an editor, a notes pane.
    const editable = el.getAttribute("contenteditable") !== null ||
      String(el.getAttribute("role") || "").toLowerCase() === "textbox";
    if (editable) return !/\b(body|compose|composer|editor|document|draft|notes?|description|bio|about|article|letter)\b/i.test(own);
    if (/\b(message|reply|comment|post|chat|email|e-mail|mail|feedback|review|tweet|dm)\b/i.test(own)) return true;
    const form = el.form || (typeof el.closest === "function" ? el.closest("form") : null);
    if (form) {
      const action = typeof form.getAttribute === "function" ? String(form.getAttribute("action") || "") : "";
      if (/\b(send|post|message|comment|reply|compose|checkout|order|purchase|delete|submit)\b/i.test(action)) return true;
      const go = typeof form.querySelector === "function"
        ? form.querySelector('button[type="submit"], input[type="submit"], button:not([type="button"])')
        : null;
      const goLabel = go ? String(go.innerText || go.value || go.getAttribute("aria-label") || "") : "";
      if (/\b(send|post|publish|submit|buy|pay|delete|comment|reply|confirm|order)\b/i.test(goLabel)) return true;
    }
    // A composer with no form of its own (most messaging apps): the Send button
    // sits in the same bar as the box.
    let node = el;
    for (let up = 0; up < 4 && node && node.parentElement; up += 1) {
      node = node.parentElement;
      if (typeof node.querySelectorAll !== "function") continue;
      for (const button of node.querySelectorAll('button, [role="button"], input[type="submit"]')) {
        const label = String(button.innerText || button.value || button.getAttribute("aria-label") || "");
        if (/\b(send|post|publish|submit|buy|pay|delete|comment|reply|confirm|order)\b/i.test(label)) return true;
      }
    }
    return false;
  };

  for (const el of all) {
    if (items.length >= 120) break;
    const tag = String(el.tagName || "").toUpperCase();
    if (el.disabled || el.getAttribute("aria-disabled") === "true") continue;
    // contenteditable="false" is a div that merely sits inside an editable one.
    if (String(el.getAttribute("contenteditable") || "").toLowerCase() === "false") continue;
    // A password is never read, never numbered, never typed into.
    if (tag === "INPUT" && /^(password|hidden|file|image)$/i.test(String(el.type || ""))) continue;
    if (!shown(el)) continue;
    const label = name(el);
    if (!label) continue;
    const n = items.length + 1;
    const what = kind(el, tag);
    el.setAttribute("data-izuki-n", String(n));
    // A field whose Enter sends is marked here, once, so the press itself can
    // refuse that Enter without recomputing anything.
    if (what === "field" && sendsFromHere(el)) el.setAttribute("data-izuki-sends", "1");
    const choices = what === "choice" ? Array.from(el.options || [])
      .filter((o) => !o.disabled && !o.hidden && !o.parentElement?.disabled)
      .map((o) => String(o.label || o.text || "").trim().slice(0, 80)).filter(Boolean).slice(0, 12) : undefined;
    items.push({ n, label, kind: what, sends: what === "field" && el.getAttribute("data-izuki-sends") === "1", ...(choices ? { choices } : {}) });
  }
  return { title: document.title || "", url: location.href, items };
}

/** Press item `n` from the last look. */
export function clickControl(n) {
  const el = document.querySelector('[data-izuki-n="' + Number(n) + '"]');
  if (!el) return { ok: false, why: "that item is no longer on the page" };
  if (el.disabled || el.getAttribute("aria-disabled") === "true") return { ok: false, why: "that control is disabled" };
  const label = String(el.innerText || el.getAttribute("aria-label") || el.value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  if (el.scrollIntoView) el.scrollIntoView({ block: "center" });
  el.click();
  return { ok: true, label };
}

/** Type into item `n` from the last look; `submit` presses Enter. */
export function typeControl(n, text, submit) {
  const el = document.querySelector('[data-izuki-n="' + Number(n) + '"]');
  if (!el) return { ok: false, why: "that item is no longer on the page" };
  const tag = String(el.tagName || "").toUpperCase();
  if (el.disabled || el.readOnly || el.getAttribute("aria-disabled") === "true" || el.getAttribute("aria-readonly") === "true") {
    return { ok: false, why: "that control is disabled or read-only" };
  }
  if (tag === "INPUT" && /password/i.test(String(el.type || ""))) return { ok: false, why: "never a password box" };
  const label = String(el.innerText || el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.getAttribute("data-placeholder") || el.value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  if (el.scrollIntoView) el.scrollIntoView({ block: "center" });
  if (el.focus) el.focus();
  if (tag === "INPUT" && /^(checkbox|radio)$/i.test(String(el.type || ""))) {
    const value = String(text).trim().toLowerCase();
    const checked = /^(checked|check|true|yes|on)$/.test(value);
    if (!checked && !/^(unchecked|uncheck|false|no|off)$/.test(value))
      return { ok: false, why: "say checked or unchecked for this control" };
    if (!checked && String(el.type).toLowerCase() === "radio")
      return { ok: false, why: "select a different radio choice instead" };
    const changed = el.checked !== checked;
    if (changed) el.click();
    if (!el.isConnected || el.checked !== checked)
      return { ok: false, why: "the page did not keep the requested state" };
    return { ok: true, label, checked, changed };
  }
  if (tag === "SELECT") {
    if (el.multiple) return { ok: false, why: "this dropdown takes multiple choices" };
    const normalize = (v) => String(v ?? "").replace(/\s+/g, " ").trim().toLowerCase();
    const want = normalize(text);
    if (!want) return { ok: false, why: "no option was provided" };
    const options = Array.from(el.options || []);
    const available = options.filter((o) => !o.disabled && !o.hidden && !o.parentElement?.disabled);
    const labels = available.filter((o) => normalize(o.label || o.text) === want);
    const matches = labels.length ? labels : available.filter((o) => normalize(o.value) === want);
    if (matches.length !== 1) return { ok: false, why: matches.length ? "more than one option has that name" : "that dropdown has no available option with that name" };
    const index = options.indexOf(matches[0]);
    const changed = el.selectedIndex !== index;
    if (changed) {
      el.selectedIndex = index;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
    if (!el.isConnected || el.options[el.selectedIndex] !== matches[0]) return { ok: false, why: "the page did not keep the selection" };
    return { ok: true, label: el.getAttribute("aria-label") || Array.from(el.labels || [], (l) => l.innerText || l.textContent || "").join(" ").trim() || el.name || "Dropdown", selected: String(matches[0].label || matches[0].text || ""), changed };
  }
  if (tag === "INPUT" || tag === "TEXTAREA") {
    // The setter the page's own framework watches, so React sees the words.
    const proto = tag === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    if (setter) setter.call(el, String(text));
    else el.value = String(text);
  } else {
    // A composer (Slack, WhatsApp Web, Gmail) keeps its own model of the words,
    // and only sees what the browser inserts: put the text in through the
    // selection when that is possible, and fall back to the element's text.
    const editable = el.getAttribute("contenteditable") !== null ||
      String(el.getAttribute("role") || "").toLowerCase() === "textbox";
    let inserted = false;
    if (editable) {
      try {
        const selection = document.getSelection ? document.getSelection() : null;
        if (selection && document.createRange && document.execCommand) {
          const range = document.createRange();
          range.selectNodeContents(el);
          selection.removeAllRanges();
          selection.addRange(range);
          inserted = document.execCommand("insertText", false, String(text));
        }
      } catch {
        inserted = false;
      }
    }
    if (!inserted) el.textContent = String(text);
  }
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  // Typing the words is harmless; pressing Enter in a box that sends is the
  // commitment, and that belongs to the person — whatever the page asked for.
  if (submit && el.getAttribute("data-izuki-sends") === "1") {
    return { ok: true, sent: false, label };
  }
  if (submit) {
    const form = el.form;
    if (form && form.requestSubmit) form.requestSubmit();
    else el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", keyCode: 13, which: 13, bubbles: true }));
  }
  return { ok: true, label };
}
