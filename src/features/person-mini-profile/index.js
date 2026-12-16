import './person-mini-profile.css';
import { peekCachedPersonMiniProfile } from '../../api/person-profile.js';
import {
  FILM_HOVER_CLOSE_MS,
  FILM_HOVER_OPEN_MS,
} from '../../core/constants.js';
import {
  hidePopover as hideFilmPopover,
} from '../film-mini-profile/popover.js';
import {
  hidePopover as hideUserPopover,
} from '../user-mini-profile/popover.js';
import { HOVER_ATTR, PMP_SKIP, TRIGGER_SELECTOR } from './constants.js';
import { ensurePersonFetch } from './enrich.js';
import {
  ensurePopover,
  hidePopover,
  openPopover,
  positionPopover,
  setPopoverEnterHandler,
  setPopoverLeaveHandler,
} from './popover.js';
import { renderCard, renderError } from './render.js';
import { currentSettings, setSettingsRef, state } from './state.js';
import { resolveTrigger } from './targets.js';

function peekCachedProfile(personPath, settings) {
  if (settings.cachePersonMiniProfile === false) return null;
  return peekCachedPersonMiniProfile(personPath, settings.cacheHours);
}

async function paintCard(anchor, ctx, { soft = false } = {}) {
  const el = ensurePopover();
  el.classList.toggle(
    'is-loading',
    Boolean(ctx.loadingProfile && !ctx.profile),
  );
  if (soft) el.classList.remove('is-ready');
  el.innerHTML = renderCard(ctx);
  openPopover(el);
  if (soft) {
    void el.offsetWidth;
    requestAnimationFrame(() => {
      el.classList.add('is-ready');
      positionPopover(anchor);
    });
  } else {
    positionPopover(anchor);
    requestAnimationFrame(() => positionPopover(anchor));
  }
}

function paintError(anchor, hit) {
  const el = ensurePopover();
  el.classList.remove('is-loading', 'is-ready');
  el.innerHTML = renderError({ path: hit.path, nameHint: hit.nameHint });
  openPopover(el);
  void el.offsetWidth;
  requestAnimationFrame(() => {
    el.classList.add('is-ready');
    positionPopover(anchor);
  });
}

async function showForTrigger(trigger, hit) {
  if (currentSettings().showPersonMiniProfile === false) return;
  hideFilmPopover({ immediate: true });
  hideUserPopover({ immediate: true });

  ensurePopover();
  state.activeTrigger = trigger;
  state.activePath = hit.path;
  const seq = ++state.fetchSeq;
  const settings = currentSettings();
  let profile = peekCachedProfile(hit.path, settings);

  const ctx = (extra = {}) => ({
    trigger,
    path: hit.path,
    nameHint: hit.nameHint,
    profile,
    loadingProfile: !profile,
    ...extra,
  });

  await paintCard(trigger, ctx());
  if (seq !== state.fetchSeq || state.activePath !== hit.path) return;

  if (!profile) {
    profile = await ensurePersonFetch(hit.path);
    if (seq !== state.fetchSeq || state.activePath !== hit.path) return;
    if (!profile) {
      paintError(trigger, hit);
      return;
    }
    await paintCard(trigger, ctx({ loadingProfile: false }), { soft: true });
  }
}

function isContextMenuMode() {
  return currentSettings().fmpOpenMode === 'contextmenu';
}

function scheduleOpen(trigger, hit) {
  window.clearTimeout(state.closeTimer);
  window.clearTimeout(state.openTimer);
  if (state.popoverEl?.classList.contains('is-leaving')) {
    state.popoverEl.classList.remove('is-leaving');
  }
  state.openTimer = window.setTimeout(() => {
    void showForTrigger(trigger, hit);
  }, FILM_HOVER_OPEN_MS);
}

function scheduleClose() {
  if (isContextMenuMode()) return;
  window.clearTimeout(state.openTimer);
  window.clearTimeout(state.closeTimer);
  state.closeTimer = window.setTimeout(() => {
    hidePopover();
  }, FILM_HOVER_CLOSE_MS);
}

setPopoverLeaveHandler(scheduleClose);
setPopoverEnterHandler(() => {
  window.clearTimeout(state.closeTimer);
});

function onPointerOver(event) {
  if (currentSettings().showPersonMiniProfile === false) return;
  if (event.target?.closest?.(PMP_SKIP)) return;
  const hit = resolveTrigger(event.target);
  if (!hit) return;
  if (isContextMenuMode()) return;
  if (
    hit.trigger === state.activeTrigger &&
    state.popoverEl?.classList.contains('is-open')
  ) {
    window.clearTimeout(state.closeTimer);
    return;
  }
  hit.trigger.setAttribute(HOVER_ATTR, '1');
  scheduleOpen(hit.trigger, hit);
}

function onPointerOut(event) {
  if (isContextMenuMode()) return;
  const hit = resolveTrigger(event.target);
  if (!hit) return;
  const related = event.relatedTarget;
  if (
    related &&
    (hit.trigger.contains(related) ||
      hit.trigger === related ||
      state.popoverEl?.contains(related))
  ) {
    return;
  }
  hit.trigger.removeAttribute(HOVER_ATTR);
  scheduleClose();
}

function onContextMenu(event) {
  if (currentSettings().showPersonMiniProfile === false) return;
  if (!isContextMenuMode()) return;
  const hit = resolveTrigger(event.target);
  if (!hit) return;
  event.preventDefault();
  event.stopPropagation();
  window.clearTimeout(state.openTimer);
  window.clearTimeout(state.closeTimer);
  if (state.popoverEl?.classList.contains('is-leaving')) {
    state.popoverEl.classList.remove('is-leaving');
  }
  if (state.activeTrigger && state.activeTrigger !== hit.trigger) {
    state.activeTrigger.removeAttribute(HOVER_ATTR);
  }
  hit.trigger.setAttribute(HOVER_ATTR, '1');
  if (
    hit.trigger === state.activeTrigger &&
    state.popoverEl?.classList.contains('is-open')
  ) {
    return;
  }
  void showForTrigger(hit.trigger, hit);
}

function onDocumentPointerDown(event) {
  if (!isContextMenuMode()) return;
  if (!state.popoverEl?.classList.contains('is-open')) return;
  if (state.popoverEl.contains(event.target)) return;
  if (event.button === 2 && resolveTrigger(event.target)) return;
  hidePopover();
}

function onDocumentKeydown(event) {
  if (!isContextMenuMode()) return;
  if (event.key !== 'Escape') return;
  if (!state.popoverEl?.classList.contains('is-open')) return;
  event.preventDefault();
  hidePopover();
}

function onScrollOrResize() {
  if (!state.popoverEl?.classList.contains('is-open') || !state.activeTrigger) {
    return;
  }
  if (!document.contains(state.activeTrigger)) {
    hidePopover({ immediate: true });
    return;
  }
  positionPopover(state.activeTrigger);
}

function bindPersonMiniProfiles() {
  if (currentSettings().showPersonMiniProfile === false) {
    window.clearTimeout(state.openTimer);
    window.clearTimeout(state.closeTimer);
    hidePopover({ immediate: true });
    return;
  }
  if (state.bound) return;
  state.bound = true;
  document.addEventListener('pointerover', onPointerOver, true);
  document.addEventListener('pointerout', onPointerOut, true);
  document.addEventListener('contextmenu', onContextMenu, true);
  document.addEventListener('pointerdown', onDocumentPointerDown, true);
  document.addEventListener('keydown', onDocumentKeydown, true);
  window.addEventListener('scroll', onScrollOrResize, true);
  window.addEventListener('resize', onScrollOrResize);
}

export function schedulePersonMiniProfiles(settings) {
  setSettingsRef(settings || currentSettings());
  if (
    state.popoverEl?.classList.contains('is-open') &&
    state.activeTrigger &&
    !state.activeTrigger.matches?.(TRIGGER_SELECTOR)
  ) {
    hidePopover({ immediate: true });
  }
  bindPersonMiniProfiles();
}
