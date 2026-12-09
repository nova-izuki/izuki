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
const show = (url: string) => {
  current = url;
  if (document.activeElement !== address) address.value = url;
  if (!doing.classList.contains("on")) doing.querySelector("span")!.textContent = "Izuki";
};
const bar = (action: string, url?: string) =>
  invoke<string>("browser_bar", { action, url }).then(show, () => {
    // The error is shown for a moment; a read Izuki is doing keeps its "on" state and gets its label back.
    const label = doing.querySelector("span")!;
    const was = label.textContent;
    label.textContent = FAILED;
    if (doing.classList.contains("on")) setTimeout(() => label.textContent === FAILED && (label.textContent = was), 2500);
  });
const FAILED = "Couldn't open that";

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
  doing.classList.toggle("on", !!e.payload);
  doing.querySelector("span")!.textContent = e.payload ? `Izuki · ${e.payload}` : "Izuki";
});
void bar("here");
