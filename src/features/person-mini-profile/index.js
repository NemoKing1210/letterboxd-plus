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

function capturePopoverFocus(el) {
  const active = document.activeElement;
  if (!active || !el.contains(active)) return '';
  return active.getAttribute?.('data-lbp-pmp-focus') || 'open';
}

function restorePopoverFocus(el, key) {
  if (!key) return;
  const target =
    el.querySelector(`[data-lbp-pmp-focus="${key}"]`) ||
    el.querySelector('[data-lbp-pmp-focus]');
  target?.focus({ preventScroll: true });
}

function replacePopoverContent(el, html) {
  const focusKey = capturePopoverFocus(el);
  if (focusKey) state.repainting = true;
  el.innerHTML = html;
  if (focusKey) {
    restorePopoverFocus(el, focusKey);
    requestAnimationFrame(() => {
      state.repainting = false;
    });
  }
}

async function paintCard(anchor, ctx, { soft = false } = {}) {
  const el = ensurePopover();
  el.classList.toggle(
    'is-loading',
    Boolean(ctx.loadingProfile && !ctx.profile),
  );
  if (soft) el.classList.remove('is-ready');
  replacePopoverContent(el, renderCard(ctx));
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
  replacePopoverContent(
    el,
    renderError({ path: hit.path, nameHint: hit.nameHint }),
  );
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
    state.openedByKeyboard = false;
    void showForTrigger(trigger, hit);
  }, FILM_HOVER_OPEN_MS);
}

function scheduleClose() {
  if (isContextMenuMode()) return;
  if (
    state.openedByKeyboard &&
    (state.activeTrigger?.contains?.(document.activeElement) ||
      state.popoverEl?.contains(document.activeElement))
  ) {
    return;
  }
  window.clearTimeout(state.openTimer);
  window.clearTimeout(state.closeTimer);
  state.closeTimer = window.setTimeout(() => {
    hidePopover();
  }, FILM_HOVER_CLOSE_MS);
}

function scheduleFocusClose() {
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
  state.openedByKeyboard = false;
  void showForTrigger(hit.trigger, hit);
}

function onDocumentPointerDown(event) {
  const insidePopover = Boolean(state.popoverEl?.contains(event.target));
  state.pointerDownInsidePopover = insidePopover;
  if (!isContextMenuMode()) return;
  if (!state.popoverEl?.classList.contains('is-open')) return;
  if (insidePopover) return;
  if (event.button === 2 && resolveTrigger(event.target)) return;
  hidePopover();
}

function clearPointerDownInsidePopover() {
  window.setTimeout(() => {
    state.pointerDownInsidePopover = false;
  }, 0);
}

function onFocusIn(event) {
  if (currentSettings().showPersonMiniProfile === false) return;
  const target = event.target;
  if (!target || target.nodeType !== 1) return;
  if (state.popoverEl?.contains(target)) {
    window.clearTimeout(state.closeTimer);
    state.openedByKeyboard = true;
    return;
  }
  if (target.closest?.(PMP_SKIP)) return;
  const hit = resolveTrigger(target);
  if (!hit) return;
  if (state.suppressFocusOpenFor === hit.trigger) {
    state.suppressFocusOpenFor = null;
    return;
  }
  if (
    hit.trigger === state.activeTrigger &&
    state.popoverEl?.classList.contains('is-open')
  ) {
    window.clearTimeout(state.closeTimer);
    return;
  }
  window.clearTimeout(state.closeTimer);
  window.clearTimeout(state.openTimer);
  state.openedByKeyboard = true;
  void showForTrigger(hit.trigger, hit);
}

function onFocusOut(event) {
  if (currentSettings().showPersonMiniProfile === false) return;
  if (state.repainting) return;
  if (!state.popoverEl?.classList.contains('is-open')) return;
  const trigger = state.activeTrigger;
  const target = event.target;
  const focusWasInCard = Boolean(
    (trigger && (trigger === target || trigger.contains?.(target))) ||
      state.popoverEl?.contains(target),
  );
  if (!focusWasInCard) return;
  const pointerWasInside = state.pointerDownInsidePopover;
  state.pointerDownInsidePopover = false;
  if (pointerWasInside) return;
  const related = event.relatedTarget;
  if (
    related &&
    (trigger?.contains?.(related) ||
      trigger === related ||
      state.popoverEl?.contains(related))
  ) {
    return;
  }
  scheduleFocusClose();
}

function focusablesInPopover() {
  if (!state.popoverEl) return [];
  return [
    ...state.popoverEl.querySelectorAll(
      'a[href], button, input, select, textarea, [tabindex]',
    ),
  ].filter(
    (el) =>
      !el.disabled &&
      el.tabIndex >= 0 &&
      el.getClientRects().length > 0,
  );
}

function moveFocusOutsideTrigger(trigger, direction) {
  if (!trigger?.isConnected) return;
  const selector =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const items = [...document.querySelectorAll(selector)].filter(
    (el) =>
      el.tabIndex >= 0 &&
      el.getClientRects().length > 0 &&
      !state.popoverEl?.contains(el),
  );
  const index = items.indexOf(trigger);
  if (index < 0) return;
  const next = items[index + direction];
  next?.focus({ preventScroll: true });
}

function onDocumentKeydown(event) {
  if (currentSettings().showPersonMiniProfile === false) return;
  if (!state.popoverEl?.classList.contains('is-open')) return;
  const key = event.key;
  if (key === 'Escape') {
    event.preventDefault();
    const trigger = state.activeTrigger;
    const shouldRestore =
      state.openedByKeyboard ||
      Boolean(state.popoverEl.contains(document.activeElement));
    hidePopover({ immediate: true });
    if (shouldRestore && trigger?.isConnected) {
      const needsFocus = document.activeElement !== trigger;
      if (needsFocus) state.suppressFocusOpenFor = trigger;
      trigger.focus({ preventScroll: true });
    }
    return;
  }
  if (key !== 'Tab') return;
  const trigger = state.activeTrigger;
  if (!trigger) return;
  const active = document.activeElement;
  const insidePopover = state.popoverEl.contains(active);
  if (active === trigger || trigger.contains(active)) {
    if (event.shiftKey) {
      hidePopover({ immediate: true });
      return;
    }
    const links = focusablesInPopover();
    if (links.length) {
      event.preventDefault();
      links[0].focus({ preventScroll: true });
    }
    return;
  }
  if (!insidePopover) return;
  const links = focusablesInPopover();
  const index = links.indexOf(active);
  if (index < 0) return;
  if (event.shiftKey && index === 0) {
    event.preventDefault();
    const triggerEl = trigger;
    hidePopover({ immediate: true });
    moveFocusOutsideTrigger(triggerEl, -1);
    return;
  }
  if (!event.shiftKey && index === links.length - 1) {
    event.preventDefault();
    hidePopover({ immediate: true });
    moveFocusOutsideTrigger(trigger, 1);
  }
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
  document.addEventListener('pointerup', clearPointerDownInsidePopover, true);
  document.addEventListener(
    'pointercancel',
    clearPointerDownInsidePopover,
    true,
  );
  document.addEventListener('focusin', onFocusIn, true);
  document.addEventListener('focusout', onFocusOut, true);
  document.addEventListener('keydown', onDocumentKeydown, true);
  window.addEventListener('scroll', onScrollOrResize, true);
  window.addEventListener('resize', onScrollOrResize);
}

export function schedulePersonMiniProfiles(settings) {
  setSettingsRef(settings || currentSettings());
  if (
    state.activeTrigger &&
    (!state.activeTrigger.isConnected ||
      !state.activeTrigger.matches?.(TRIGGER_SELECTOR))
  ) {
    hidePopover({ immediate: true });
  }
  bindPersonMiniProfiles();
}
