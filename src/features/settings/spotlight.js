/**
 * Settings spotlight: while a setting row is hovered or focused in the rail,
 * highlight the live Letterboxd page block it controls. When that block is
 * currently hidden by the setting, force the setting on through the existing
 * live-preview pipeline, wait for the block to render, then restore the exact
 * draft state on leave.
 *
 * The spotlight never mutates the draft or persists anything; it only moves the
 * live preview override, and only restores when no draft apply has happened
 * since (the generation guard).
 */

import { loadSettings, previewSettings } from '../../core/settings.js';
import { applyRuntimeSettings } from '../apply-settings.js';
import {
  forceFor,
  isSpotlightSetting,
  targetsFor,
} from './spotlight-targets.js';

export const SPOTLIGHT_TARGET_CAP = 6;

const SPOTLIGHT_CLASS = 'lbp-spotlight';
const SPOTLIGHT_ATTR = 'data-lbp-spotlight';
const REVEAL_DELAY_MS = 250;
const RETRY_DELAYS = [150, 400, 900];
const GIVE_UP_DELAY_MS = 350;

/** Our own injected UI must never be spotlighted as a page block. */
const EXCLUDED_UI =
  '.lbp-settings-dock, #lbp-film-mini-profile, .lbp-fmp, #lbp-user-mini-profile, .lbp-ump';

const FILM_ROOTS =
  '#film-page-wrapper, #js-poster-col, section.production-masthead, #tab-panel-cast, #tab-panel-crew';
const POSTER_SELECTOR =
  '.react-component[data-component-class="LazyPoster"][data-item-slug], .film-poster';
const POSTER_SKIP =
  '#js-poster-col, .modal-dialog, .lbp-settings-dock, #lbp-film-mini-profile, .lbp-fmp, #lbp-user-mini-profile, .lbp-ump';
const USER_TARGET_SELECTOR =
  'a.avatar[href], ul.avatar-list a[href].avatar, .displayname, .owner, a.name, [data-person], [data-owner], [data-username]';
const USER_SKIP =
  '#header, .main-nav, .modal-dialog, .lbp-settings-dock, #lbp-film-mini-profile, .lbp-fmp, #lbp-user-mini-profile, .lbp-ump';

let active = null;
let draftGeneration = 0;
let spotlightSeq = 0;

/** Unique value per peek; useful for debugging and rendered-overlay roots. */
function beginSpotlightRoot() {
  spotlightSeq += 1;
  document.documentElement.setAttribute(SPOTLIGHT_ATTR, String(spotlightSeq));
}

/** Any draft edit supersedes an in-flight reveal: never restore over it. */
export function markDraftApplied() {
  draftGeneration += 1;
}

function clearTimers(spot) {
  for (const id of spot.timers) window.clearTimeout(id);
  spot.timers.length = 0;
}

function isFullDockActive() {
  return document.documentElement.classList.contains('lbp-settings-full');
}

export function isVisible(el) {
  if (!el?.isConnected) return false;
  if (el.closest?.(EXCLUDED_UI)) return false;
  if (el.closest?.('[hidden]')) return false;
  const rect = el.getBoundingClientRect();
  if (!rect || !rect.width || !rect.height) return false;
  const style = getComputedStyle(el);
  if (!style) return false;
  return (
    style.display !== 'none' &&
    style.visibility !== 'hidden' &&
    style.opacity !== '0'
  );
}

function hasVisiblePoster() {
  for (const el of document.querySelectorAll(POSTER_SELECTOR)) {
    if (el.closest(POSTER_SKIP)) continue;
    if (isVisible(el)) return true;
  }
  return false;
}

function hasVisibleUserTarget() {
  for (const el of document.querySelectorAll(USER_TARGET_SELECTOR)) {
    if (el.closest(USER_SKIP)) continue;
    if (isVisible(el)) return true;
  }
  return false;
}

/** Page contexts present in the current DOM, used to scope the target registry. */
export function spotlightPages() {
  const pages = new Set();
  const bodyType = String(document.body?.dataset?.type || '').toLowerCase();

  if (bodyType === 'film' || document.querySelector(FILM_ROOTS)) {
    pages.add('film');
  }

  const standaloneReview = [
    ...document.querySelectorAll('section.review.js-review'),
  ].some(
    (node) =>
      !node.closest('article.production-viewing') &&
      !node.closest('.review-tile'),
  );
  if (
    standaloneReview ||
    document.querySelector('#comments ul.comment-list li.comment, #comments ul.comment-list')
  ) {
    pages.add('review');
  }

  if (hasVisiblePoster()) pages.add('posters');
  if (hasVisibleUserTarget()) pages.add('users');

  return pages;
}

/** Visible targets for the key on this page, in priority order. */
function resolveTargets(key, pages, preferPage) {
  const selectors = targetsFor(key, pages, preferPage);
  for (const selector of selectors) {
    let found = [];
    try {
      found = [...document.querySelectorAll(selector)];
    } catch {
      continue;
    }
    const visible = [];
    for (const el of found) {
      if (!isVisible(el)) continue;
      visible.push(el);
      if (visible.length >= SPOTLIGHT_TARGET_CAP) break;
    }
    if (visible.length) return visible;
  }
  return [];
}

function scrollToTarget(node) {
  const rect = node.getBoundingClientRect();
  if (rect.top >= 0 && rect.bottom <= window.innerHeight) return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  node.scrollIntoView({
    block: 'nearest',
    behavior: reduce ? 'auto' : 'smooth',
  });
}

function showTargets(spot, nodes) {
  for (const node of spot.nodes) node.classList.remove(SPOTLIGHT_CLASS);
  for (const node of nodes) node.classList.add(SPOTLIGHT_CLASS);
  spot.nodes = nodes;
  if (nodes[0]) scrollToTarget(nodes[0]);
}

/**
 * Highlight the block controlled by `key`. A visible target highlights
 * immediately; a hidden one is forced on after a short hover intent and
 * retried while the page renders it.
 */
export function spotlightSetting(key, { preferPage = '' } = {}) {
  if (!key) {
    endSpotlight();
    return;
  }
  if (isFullDockActive()) {
    endSpotlight();
    return;
  }

  const pages = spotlightPages();
  const preference = preferPage || '';
  if (!isSpotlightSetting(key, pages, preference)) {
    endSpotlight();
    return;
  }
  if (active && active.key === key && active.preferPage === preference) return;

  endSpotlight();

  const visible = resolveTargets(key, pages, preference);
  if (visible.length) {
    beginSpotlightRoot();
    active = {
      key,
      pages,
      preferPage: preference,
      nodes: [],
      forced: false,
      restore: null,
      generation: draftGeneration,
      timers: [],
    };
    showTargets(active, visible);
    return;
  }

  const snapshot = loadSettings();
  const force = forceFor(key, pages, preference);
  if (!force) return;

  const spot = {
    key,
    pages,
    preferPage: preference,
    nodes: [],
    forced: true,
    restore: snapshot,
    generation: draftGeneration,
    timers: [],
  };
  active = spot;

  spot.timers.push(
    window.setTimeout(() => {
      if (active !== spot) return;
      beginSpotlightRoot();
      const before = loadSettings();
      const forced = previewSettings({ ...before, ...force });
      applyRuntimeSettings(forced);
      spot.applied = true;

      const retry = () => {
        if (active !== spot) return false;
        const found = resolveTargets(key, pages, preference);
        if (found.length) {
          showTargets(spot, found);
          clearTimers(spot);
          return true;
        }
        return false;
      };

      if (retry()) return;
      for (const delay of RETRY_DELAYS) {
        spot.timers.push(
          window.setTimeout(() => {
            if (active !== spot || spot.nodes.length) return;
            retry();
          }, delay),
        );
      }
      // If the block never appears, release the forced preview even if the
      // pointer stays parked on the row.
      spot.timers.push(
        window.setTimeout(() => {
          if (active !== spot || spot.nodes.length) return;
          endSpotlight();
        }, RETRY_DELAYS[RETRY_DELAYS.length - 1] + GIVE_UP_DELAY_MS),
      );
    }, REVEAL_DELAY_MS),
  );
}

/** Remove the highlight, and restore the pre-reveal settings if still current. */
export function endSpotlight() {
  const spot = active;
  if (!spot) return;
  active = null;
  clearTimers(spot);
  for (const node of spot.nodes) node.classList.remove(SPOTLIGHT_CLASS);
  document.documentElement.removeAttribute(SPOTLIGHT_ATTR);
  if (spot.forced && spot.applied && spot.restore && spot.generation === draftGeneration) {
    const restored = previewSettings(spot.restore);
    applyRuntimeSettings(restored || loadSettings());
  }
}

/** Test/debug hook: the key currently spotlighted, if any. */
export function activeSpotlight() {
  return active
    ? {
        key: active.key,
        pages: [...active.pages],
        preferPage: active.preferPage,
        forced: active.forced,
        nodes: active.nodes.length,
      }
    : null;
}
