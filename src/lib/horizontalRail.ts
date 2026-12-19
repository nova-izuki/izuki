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

/**
 * Hold the mouse button on a horizontal rail and pull it sideways, like a
 * touch swipe. A press that does not move stays an ordinary click on the
 * button under the mouse; a real drag keeps that click from firing. The moves
 * and the release are watched on the whole window, so letting go outside the
 * rail (or with no button down any more) always ends the drag.
 */
export function dragRailOnMouse(rail: HTMLElement): () => void {
  let id = -1;
  let startX = 0;
  let startLeft = 0;
  let moved = false;
  const stop = () => {
    if (id < 0) return;
    const pointer = id;
    id = -1;
    rail.removeAttribute("data-dragging");
    try {
      rail.releasePointerCapture(pointer);
    } catch {
      /* the pointer already went away */
    }
  };
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    if (rail.scrollWidth <= rail.clientWidth + 2) return;
    id = e.pointerId;
    startX = e.clientX;
    startLeft = rail.scrollLeft;
    moved = false;
  };
  const onMove = (e: PointerEvent) => {
    if (id < 0 || e.pointerId !== id) return;
    if ((e.buttons & 1) === 0) {
      stop();
      return;
    }
    const dx = e.clientX - startX;
    if (!moved) {
      if (Math.abs(dx) < 5) return;
      moved = true;
      rail.setAttribute("data-dragging", "true");
      try {
        rail.setPointerCapture(e.pointerId);
      } catch {
        /* capture only helps when the pointer leaves the rail */
      }
    }
    e.preventDefault();
    rail.scrollLeft = startLeft - dx;
  };
  const onUp = (e: PointerEvent) => {
    if (id < 0 || e.pointerId !== id) return;
    const dragged = moved;
    stop();
    if (!dragged) return;
    // The mouse came up after a real drag: do not also press the tab or chip.
    const swallow = (ev: Event) => {
      ev.preventDefault();
      ev.stopPropagation();
    };
    rail.addEventListener("click", swallow, { capture: true, once: true });
    window.setTimeout(() => rail.removeEventListener("click", swallow, true), 0);
  };
  const onCancel = (e: PointerEvent) => {
    if (e.pointerId === id) stop();
  };
  rail.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onCancel);
  return () => {
    stop();
    rail.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onCancel);
  };
}
