/**
 * Let a plain mouse wheel move a horizontal rail sideways while it can still
 * move that way. At either end the event falls through, so the page keeps
 * scrolling instead of being trapped by the rail.
 */
export function scrollRailOnWheel(rail: HTMLElement, e: WheelEvent) {
  if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  const max = rail.scrollWidth - rail.clientWidth;
  if (max <= 2) return;
  const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
  const next = Math.max(0, Math.min(max, rail.scrollLeft + delta));
  if (Math.abs(next - rail.scrollLeft) < 0.5) return;
  e.preventDefault();
  rail.scrollLeft = next;
}
