// Izuki's own bar above the Izuki browser's page. Only this view can talk to
// Izuki (capabilities/browser-bar.json); the website under it can't.
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import "./browserbar.css";
import { addressTarget } from "./lib/addressTarget";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const address = $<HTMLInputElement>("address");
const doing = $<HTMLDivElement>("doing");

// The page open now, kept even while the person types, so Escape puts it back.
let current = "";
// What Izuki is doing in this browser (izuki://browser-doing); the pill always comes back to it.
let activity = "";
let restore = 0;
const label = doing.querySelector("span")!;
const showActivity = () => {
  window.clearTimeout(restore);
  label.textContent = activity ? `Izuki · ${activity}` : "Izuki";
};
const show = (url: string) => {
  current = url;
  if (document.activeElement !== address) address.value = url;
  showActivity();
  starNow();
};

// Bookmarks: a strip under the address bar, kept by Izuki on this PC (bookmarks.rs).
type Mark = { title: string; url: string; folder: string };
type Marks = { list: Mark[]; saved?: boolean; added?: number; profiles?: number };
let marks: Mark[] = [];
const star = $<HTMLButtonElement>("star");
const strip = $<HTMLElement>("marks");
const importBtn = $<HTMLButtonElement>("import");
const datalist = $<HTMLDataListElement>("marks-list");
const starNow = () => {
  const on = marks.some((m) => m.url === current);
  star.setAttribute("aria-pressed", String(on));
  star.title = on ? "Remove this bookmark" : "Bookmark this page";
};
const note = (text: string) => {
  const n = document.createElement("span");
  n.className = "note";
  n.textContent = text;
  strip.append(n);
};
const drawMarks = (got: Marks) => {
  marks = got.list;
  strip.replaceChildren();
  // The strip holds what fits a glance; the address box suggests every one.
  for (const m of marks.slice(0, 80)) {
    const b = document.createElement("button");
    b.textContent = m.title;
    b.title = `${m.title}\n${m.url}\nRight-click to remove`;
    b.addEventListener("click", () => void bar("go", m.url));
    b.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      if (confirm(`Remove the bookmark "${m.title}"?`)) void marksDo("remove", m.url);
    });
    strip.append(b);
  }
  importBtn.textContent = marks.length ? "Bring more from Chrome & Edge" : "Bring my bookmarks from Chrome & Edge";
  strip.append(importBtn);
  if (got.added !== undefined) {
    note(got.profiles ? (got.added ? `Added ${got.added}.` : "Nothing new to add.") : "No Chrome, Edge or Brave bookmarks on this PC.");
  }
  datalist.replaceChildren(
    ...marks.map((m) => {
      const o = document.createElement("option");
      o.value = m.url;
      o.label = m.title;
      return o;
    }),
  );
  starNow();
};
const marksDo = (action: string, url?: string, title?: string) =>
  invoke<Marks>("browser_bookmarks", { action, url, title }).then(drawMarks, () => note("Couldn't save that."));
// shortcut: the page's own title can't reach this bar (only its address does), so a new bookmark is named by its site.
const siteName = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};
star.addEventListener("click", () => current && void marksDo("toggle", current, siteName(current)));
importBtn.addEventListener("click", () => void marksDo("import"));
const bar = (action: string, url?: string) =>
  invoke<string>("browser_bar", { action, url }).then(show, () => {
    // Shown for a moment, without touching the "on" state of a read Izuki is doing.
    window.clearTimeout(restore);
    label.textContent = "Couldn't open that";
    restore = window.setTimeout(showActivity, 2500);
  });

for (const id of ["back", "forward", "reload", "hide"]) $(id).addEventListener("click", () => void bar(id));
$<HTMLFormElement>("go").addEventListener("submit", (e) => {
  e.preventDefault();
  const typed = address.value.trim();
  if (!typed) return;
  // A bookmark's name opens it; anything else is an address or a search.
  const mark = marks.find((m) => m.title.toLowerCase() === typed.toLowerCase());
  void bar("go", mark ? mark.url : addressTarget(typed));
  address.blur();
});
address.addEventListener("focus", () => address.select());
address.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    address.value = current;
    address.blur();
  }
});
window.addEventListener("keydown", (e) => {
  if (e.altKey && e.key === "ArrowLeft") void bar("back");
  else if (e.altKey && e.key === "ArrowRight") void bar("forward");
  else if (e.key === "F5") void bar("reload");
  else return;
  e.preventDefault();
});

void listen<string>("izuki://browser-url", (e) => show(e.payload));
void listen<string>("izuki://browser-doing", (e) => {
  activity = e.payload ?? "";
  doing.classList.toggle("on", !!activity);
  showActivity();
});
void bar("here");
void marksDo("list");
