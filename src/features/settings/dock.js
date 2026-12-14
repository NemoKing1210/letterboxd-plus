/**
 * Geometry of the docked settings panel, kept away from the DOM so it stays
 * easy to reason about and test.
 *
 * The panel docks on the right and pushes the page left by its width plus a
 * free gap, so every previewed change can be watched on the live page. Below
 * `DOCK_FULL` a phone-width window has no room to keep a useful page beside
 * the rail, so the rail fills the window instead.
 */

export const DOCK_MIN = 360;
export const DOCK_MAX = 800;
export const DOCK_DEFAULT = 560;
/** Below this width the tab rail drops its labels so controls stay usable. */
export const DOCK_COMPACT = 440;
/** Free strip the page keeps between its content and the panel's left edge. */
export const DOCK_GAP = 16;
/** Letterboxd's desktop content column is 950px wide; keep room for it. */
export const DOCK_PAGE_MIN = 900;
/** Below this window width the page cannot keep its 900px layout beside the rail. */
export const DOCK_FULL = DOCK_PAGE_MIN + DOCK_MIN + DOCK_GAP;

export function clampDockWidth(width, viewport) {
  const windowWidth = Number(viewport) > 0 ? Number(viewport) : 1920;
  const max = Math.max(
    DOCK_MIN,
    Math.min(
      DOCK_MAX,
      Math.round(windowWidth * 0.6),
      Math.max(DOCK_MIN, windowWidth - DOCK_PAGE_MIN - DOCK_GAP),
    ),
  );
  const value =
    width === null || width === undefined || width === '' ? NaN : Number(width);
  const wanted = Number.isFinite(value) ? value : DOCK_DEFAULT;
  return Math.round(Math.min(max, Math.max(DOCK_MIN, wanted)));
}

export function dockOffset(width, viewport) {
  const windowWidth = Number(viewport) > 0 ? Number(viewport) : 0;
  if (windowWidth > 0 && windowWidth < DOCK_FULL) return 0;
  const offset = (Number(width) || 0) + DOCK_GAP;
  return windowWidth > 0 ? Math.min(offset, windowWidth) : offset;
}

export function isFullDock(viewport) {
  return Number(viewport) > 0 && Number(viewport) < DOCK_FULL;
}
