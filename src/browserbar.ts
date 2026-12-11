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
};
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
  if (!address.value.trim()) return;
  void bar("go", addressTarget(address.value));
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
