// IZUKI icons: one family drawn for Izuki, 24-unit grid, 1.6 stroke, round ends,
// open forms with one "spark" accent where it means Izuki is acting.
const P = {
  talk: '<path d="M5 17.5c-1-1.3-1.5-2.9-1.5-4.5 0-4.4 3.8-8 8.5-8s8.5 3.6 8.5 8-3.8 8-8.5 8c-1.3 0-2.6-.3-3.7-.8L4 21l1-3.5z"/><path d="M9 13h.01M12 13h.01M15 13h.01" stroke-width="2.2"/>',
  tasks: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/><path d="M19.5 4.5l-1.2 1.2" />',
  library: '<path d="M5 4.5h4v15H5zM10.5 4.5h4v15h-4z"/><path d="M16.2 5.2l3.4-.9 3 14.4-3.4.8z" transform="translate(-2 0)"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>',
  send: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  attach: '<path d="M15.5 7.5l-6.4 6.4a1.8 1.8 0 0 0 2.5 2.5l6.8-6.8a3.6 3.6 0 0 0-5.1-5.1L6.4 11.4a5.4 5.4 0 0 0 7.6 7.6l5-5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.3 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.3-3.5-8.5s1.1-6.1 3.5-8.5z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  spark: '<path d="M12 3c.4 4.6 2.4 6.6 7 7-4.6.4-6.6 2.4-7 7-.4-4.6-2.4-6.6-7-7 4.6-.4 6.6-2.4 7-7z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  hand: '<path d="M8 12.5V6.8a1.4 1.4 0 0 1 2.8 0V11m0-5.4V4.9a1.4 1.4 0 0 1 2.8 0V11m0-4.8a1.4 1.4 0 0 1 2.8 0V12m0-3.2a1.4 1.4 0 0 1 2.8 0v5.4c0 3.8-2.8 6.3-6.4 6.3-2.4 0-3.8-1-5.3-3l-2.6-3.6a1.5 1.5 0 0 1 2.3-1.9L8 14"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  shield: '<path d="M12 3.5l7 2.6v5.4c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6.1z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
};
export function icon(name, label = "") {
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ${a11y}>${P[name] || ""}</svg>`;
}
/** Fill every [data-icon] in a root. */
export function paintIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((el) => {
    if (!el.querySelector("svg.icon")) el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon, el.dataset.iconLabel || ""));
  });
}
