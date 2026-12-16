import { GM_getValue, GM_setValue } from '$';
import {
  CACHE_HOURS_MAX,
  DEFAULT_SETTINGS,
  SCRIPT_VERSION,
  SETTINGS_UI_KEY,
} from '../../core/constants.js';
import {
  clearPreviewSettings,
  loadStoredSettings,
  previewSettings,
  saveSettings,
} from '../../core/settings.js';
import { t } from '../../i18n/index.js';
import { escapeAttr, escapeHtml } from '../../utils/html.js';
import { applyRuntimeSettings } from '../apply-settings.js';
import { showToast } from '../toast/index.js';
import { panelsHtml } from './content.js';
import {
  DOCK_COMPACT,
  DOCK_DEFAULT,
  DOCK_MAX,
  DOCK_MIN,
  clampDockWidth,
  dockOffset,
  isFullDock,
} from './dock.js';
import {
  clearCache,
  clearCacheByType,
  getCacheStatsByType,
  paintCachePanel,
  setRowDisabled,
  setSwitchOn,
} from './html.js';
import { iconSvg } from './icons.js';
import { samplePreview, updatePreviews } from './previews.js';
import { buildIndex, highlight, searchIndex, tokenize } from './search.js';
import {
  endSpotlight,
  markDraftApplied,
  spotlightSetting,
} from './spotlight.js';
import { TABS, prefersReducedMotion } from './tabs.js';

const ROOT_ID = 'lbp-settings-root';
/** Matches the slide / page padding transitions in settings.css. */
const CLOSE_MS = 280;

const FMP_DEPENDENT_KEYS = Object.freeze([
  'preloadFilmMiniProfile',
  'fmpShowCommunityRating',
  'fmpShowUserStatus',
  'fmpShowCast',
  'fmpShowDirectors',
  'fmpShowGenres',
  'fmpShowTagline',
  'fmpShowRuntime',
  'fmpShowDescription',
  'fmpShowStats',
  'fmpShowLevels',
  'fmpShowExternalScores',
  'fmpShowQuickLinks',
]);

const UMP_DEPENDENT_KEYS = Object.freeze([
  'preloadUserMiniProfile',
  'umpShowBio',
  'umpShowStats',
  'umpShowLocation',
  'umpShowFavorites',
  'umpShowRecent',
  'umpShowLevels',
]);

const PMP_DEPENDENT_KEYS = Object.freeze([
  'pmpShowBio',
  'pmpShowProgress',
  'pmpShowRecent',
  'pmpShowBest',
]);

let state = null;
let closing = null;
let viewportFrame = 0;
let previousFocus = null;
let previewSpotlightKey = '';

function h(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function cloneSettings(settings) {
  return JSON.parse(JSON.stringify(settings));
}

function layoutWidth() {
  return document.documentElement?.clientWidth || window.innerWidth || 0;
}

function setVar(name, value) {
  document.documentElement.style.setProperty(name, value);
}

function clearVars() {
  for (const name of ['--lbp-settings-dock', '--lbp-settings-panel']) {
    document.documentElement.style.removeProperty(name);
  }
}

function loadUiState() {
  try {
    const raw = GM_getValue(SETTINGS_UI_KEY, {});
    if (raw && typeof raw === 'object') {
      const width =
        raw.width === null || raw.width === undefined || raw.width === ''
          ? null
          : Number(raw.width);
      return {
        tab: typeof raw.tab === 'string' ? raw.tab : '',
        width: Number.isFinite(width) ? width : null,
      };
    }
  } catch (error) {
    console.warn('[Letterboxd Plus] Failed to load settings panel state.', error);
  }
  return { tab: '', width: null };
}

function saveUiState(patch) {
  try {
    const current = loadUiState();
    const next = { tab: current.tab, ...(current.width == null ? {} : { width: current.width }), ...patch };
    if (next.width == null) delete next.width;
    GM_setValue(SETTINGS_UI_KEY, next);
  } catch (error) {
    console.warn('[Letterboxd Plus] Failed to save settings panel state.', error);
  }
}

function createDebounce(fn, ms) {
  let timer = 0;
  const wrapped = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      timer = 0;
      fn();
    }, ms);
  };
  wrapped.cancel = () => {
    if (timer) {
      window.clearTimeout(timer);
      timer = 0;
    }
  };
  return wrapped;
}

function translateTabBadge(draft) {
  const pref = draft.translateTargetLocale || 'auto';
  if (pref === 'auto') return 'AUTO';
  return String(pref).split('-')[0].toUpperCase();
}

function tabBadgeText(tabId) {
  if (!state) return '';
  if (tabId === 'translate') return translateTabBadge(state.draft);
  if (tabId === 'cache') return `${state.cachePercent ?? 0}%`;
  return '';
}

function settingsEqual(a, b) {
  return Object.keys(DEFAULT_SETTINGS).every((key) => a[key] === b[key]);
}

function isDirty() {
  return Boolean(state) && !settingsEqual(state.draft, state.baseline);
}

function updateDirty() {
  if (!state) return;
  const dirty = isDirty();
  state.status.hidden = !dirty;
  state.root.classList.toggle('is-dirty', dirty);
}

/* ------------------------------------------------------------------ */
/* Live preview and page spotlight                                     */
/* ------------------------------------------------------------------ */

function clearPreviewSpotlight() {
  previewSpotlightKey = '';
  if (state) samplePreview(state.root, '');
  endSpotlight();
}

function previewEntryFor(node, root) {
  if (!node || node.nodeType !== 1 || !root?.contains(node)) return null;
  const row = node.closest('[data-setting-row]');
  if (row && root.contains(row)) {
    const key = row.dataset.settingRow || '';
    return key ? { key, element: row } : null;
  }
  const sample = node.closest(
    '[data-lbp-preview-sample], [data-lbp-preview-toggle]',
  );
  if (!sample || !root.contains(sample) || !sample.closest('.lbp-preview')) {
    return null;
  }
  const raw =
    sample.dataset.lbpPreviewSample || sample.dataset.lbpPreviewToggle || '';
  const key = raw.trim().split(/\s+/)[0] || '';
  return key ? { key, element: sample } : null;
}

function spotlightPreference(key) {
  if (!state) return '';
  if (state.active === 'user-card') return 'users';
  if (state.active === 'film' && key === 'fmpOpenMode') return 'posters';
  return '';
}

function activatePreviewSpotlight(entry) {
  if (!state || !entry?.key) return;
  if (previewSpotlightKey === entry.key) return;
  previewSpotlightKey = entry.key;
  samplePreview(state.root, entry.key);
  spotlightSetting(entry.key, {
    preferPage: spotlightPreference(entry.key),
  });
}

function applyPreview() {
  if (!state || state.saving) return;
  endSpotlight();
  markDraftApplied();
  const applied = previewSettings(state.draft);
  applyRuntimeSettings(applied);
  updateDirty();
}

const schedulePreview = createDebounce(() => applyPreview(), 120);

function flushPreview() {
  schedulePreview.cancel();
  applyPreview();
}

function syncDependentControls(root, draft) {
  const row = (key) => root.querySelector(`[data-setting-row="${key}"]`);
  setRowDisabled(row('showAudienceScore'), !draft.showRottenTomatoes);
  setRowDisabled(row('showMetacriticUserScore'), !draft.showMetacritic);

  const filmCardsOn = draft.showFilmMiniProfile !== false;
  for (const key of FMP_DEPENDENT_KEYS) {
    setRowDisabled(row(key), !filmCardsOn);
  }
  const userCardsOn = draft.showUserMiniProfile !== false;
  for (const key of UMP_DEPENDENT_KEYS) {
    setRowDisabled(row(key), !userCardsOn);
  }
  const personCardsOn = draft.showPersonMiniProfile !== false;
  for (const key of PMP_DEPENDENT_KEYS) {
    setRowDisabled(row(key), !personCardsOn);
  }

  setRowDisabled(
    root.querySelector('#lbp-fmp-open-mode')?.closest('.lbp-field'),
    !filmCardsOn,
  );
  setRowDisabled(
    root.querySelector('#lbp-ump-open-mode')?.closest('.lbp-field'),
    !userCardsOn,
  );

  const translateOn = draft.showTranslate !== false;
  setRowDisabled(
    root.querySelector('#lbp-translate-locale')?.closest('.lbp-field'),
    !translateOn,
  );
  setRowDisabled(
    root.querySelector('#lbp-translate-mode')?.closest('.lbp-field'),
    !translateOn,
  );
  setRowDisabled(row('translateDescription'), !translateOn);
  setRowDisabled(row('translateReviews'), !translateOn);
  setRowDisabled(
    row('translateReviewsAuto'),
    !translateOn || draft.translateReviews === false,
  );
  setRowDisabled(row('translateComments'), !translateOn);
}

function updateHeader() {
  if (!state) return;
  const tab = TABS.find((candidate) => candidate.id === state.active);
  const title = tab ? t(tab.titleKey) : '';
  if (state.tabTitle.textContent !== title) state.tabTitle.textContent = title;
  const badge = tabBadgeText(state.active);
  if (state.tabBadge.textContent !== badge) state.tabBadge.textContent = badge;
  state.tabBadge.hidden = !badge;
}

function updateBadges() {
  if (!state) return;
  for (const tab of TABS) {
    const button = state.strip.querySelector(`[data-tab="${tab.id}"]`);
    if (!button) continue;
    const tabTitle = t(tab.titleKey);
    if (button.title !== tabTitle) button.title = tabTitle;
  }
  updateHeader();
}

function syncAll() {
  if (!state) return;
  updatePreviews(state.root, state.draft);
  syncDependentControls(state.root, state.draft);
  updateBadges();
  updateDirty();
}

function onDraftChange({ preview = true } = {}) {
  if (!state) return;
  // End the peek first (restores the pre-reveal snapshot), then let the
  // pending draft become the truth it must not be restored over.
  endSpotlight();
  markDraftApplied();
  if (preview) schedulePreview();
  else previewSettings(state.draft);
  updatePreviews(state.root, state.draft);
  syncDependentControls(state.root, state.draft);
  updateBadges();
  updateDirty();
}

/* ------------------------------------------------------------------ */
/* Geometry                                                            */
/* ------------------------------------------------------------------ */

function syncGeometry() {
  if (!state) return;
  setVar('--lbp-settings-panel', `${state.width}px`);
  state.resizer.setAttribute('aria-valuenow', String(state.width));
}

function syncDockMode() {
  if (!state) return;
  const wasFull = state.full;
  const full = isFullDock(layoutWidth());
  const compact = full || state.width < DOCK_COMPACT;
  state.compact = compact;
  state.full = full;
  state.root.classList.toggle('is-compact', compact);
  state.root.classList.toggle('is-full', full);
  document.documentElement.classList.add('lbp-settings-docked');
  document.documentElement.classList.toggle('lbp-settings-full', full);
  setVar('--lbp-settings-dock', `${dockOffset(state.width, layoutWidth())}px`);
  if (full && !wasFull) clearPreviewSpotlight();
  moveInk({ force: true });
}

function applyWidth(width, { persist = false } = {}) {
  if (!state) return;
  state.wanted = Number.isFinite(Number(width)) ? Number(width) : state.wanted;
  state.width = clampDockWidth(state.wanted, layoutWidth());
  syncGeometry();
  syncDockMode();
  if (persist) saveUiState({ width: Math.round(state.wanted) });
}

/* ------------------------------------------------------------------ */
/* Tabs                                                                */
/* ------------------------------------------------------------------ */

function moveInk({ force = false, active = null } = {}) {
  if (!state?.ink) return;
  const key = `${state.active}|${state.compact ? 'compact' : 'wide'}`;
  if (!force && state.inkKey === key) return;
  const button =
    active || state.strip.querySelector('.lbp-settings__tab.is-active');
  if (!button) return;
  state.inkKey = key;
  state.ink.style.height = `${button.offsetHeight}px`;
  state.ink.style.transform = `translateY(${button.offsetTop}px)`;
}

function showActivePanel() {
  if (!state) return;
  const animate = !state.entered.has(state.active);
  if (animate) state.entered.add(state.active);
  for (const panel of state.panels.querySelectorAll('.lbp-settings__panel')) {
    const on = panel.dataset.panel === state.active;
    panel.hidden = !on;
    panel.classList.remove('is-entering');
    if (on && animate && !prefersReducedMotion()) {
      panel.classList.add('is-entering');
      panel.addEventListener('animationend', (event) => {
        if (event.target === panel) panel.classList.remove('is-entering');
      });
    }
  }
}

function activateTab(tabId) {
  if (!state) return;
  const tab = TABS.find((candidate) => candidate.id === tabId);
  if (!tab) return;
  clearPreviewSpotlight();
  if (state.active !== tabId) {
    state.active = tabId;
    saveUiState({ tab: tabId });
  }
  const target = state.strip.querySelector(`[data-tab="${tabId}"]`);
  moveInk({ force: true, active: target });
  state.strip.querySelectorAll('[data-tab]').forEach((button) => {
    const on = button.dataset.tab === tabId;
    button.classList.toggle('is-active', on);
    if (on) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
    button.tabIndex = on ? 0 : -1;
  });
  target?.scrollIntoView({
    block: 'nearest',
    inline: 'nearest',
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
  showActivePanel();
  state.body.scrollTop = 0;
  updateHeader();
}

function renderPanels() {
  if (!state) return;
  clearPreviewSpotlight();
  const cacheTyped = getCacheStatsByType(state.draft.cacheHours);
  state.cachePercent = cacheTyped.fillPercent;
  state.panels.innerHTML = panelsHtml(state.draft, cacheTyped);
  state.search.index = null;
}

function rerenderAll(focusSelector = '') {
  if (!state) return;
  let selector = focusSelector;
  if (!selector) {
    const activeEl = document.activeElement;
    if (activeEl?.id && state.root.contains(activeEl)) {
      selector = `#${CSS.escape(activeEl.id)}`;
    }
  }
  state.inkKey = null;
  renderPanels();
  state.entered.delete(state.active);
  syncAll();
  activateTab(state.active);
  if (selector) {
    const next = state.root.querySelector(selector);
    if (next) next.focus({ preventScroll: true });
  }
  if (state.search.input.value) renderResults();
}

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

function setSearchExpanded(open) {
  if (!state) return;
  state.search.input.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (!open) state.search.input.removeAttribute('aria-activedescendant');
}

function setActiveResult(index, scroll = true) {
  if (!state) return;
  const { search } = state;
  const items = [...search.results.querySelectorAll('.lbp-hit')];
  search.active = items.length
    ? Math.max(0, Math.min(items.length - 1, index))
    : -1;
  items.forEach((item, i) => {
    const on = i === search.active;
    item.classList.toggle('is-active', on);
    item.setAttribute('aria-selected', on ? 'true' : 'false');
    if (on) {
      search.input.setAttribute('aria-activedescendant', item.id);
      if (scroll) item.scrollIntoView({ block: 'nearest' });
    }
  });
}

function renderResults() {
  if (!state) return;
  const { search } = state;
  const query = search.input.value;
  const tokens = tokenize(query);
  const searching = tokens.length > 0;
  search.clear.hidden = !query;
  search.empty.hidden = true;
  search.results.replaceChildren();
  state.root.classList.toggle('is-searching', searching);
  state.body.scrollTop = 0;
  search.found = [];
  search.active = -1;
  if (!searching) {
    search.results.hidden = true;
    setSearchExpanded(false);
    return;
  }
  search.index ??= buildIndex(state.panels);
  search.found = searchIndex(search.index, query);
  if (!search.found.length) {
    search.empty.hidden = false;
    search.results.hidden = true;
    setSearchExpanded(false);
    return;
  }
  search.results.hidden = false;
  setSearchExpanded(true);
  search.found.forEach((entry, i) => {
    const item = h('button', 'lbp-hit');
    item.type = 'button';
    item.id = `lbp-hit-${i}`;
    item.setAttribute('role', 'option');
    item.tabIndex = -1;
    const title = h('span', 'lbp-hit__title');
    title.append(highlight(entry.label, tokens));
    item.append(title);
    const crumbText =
      entry.kind === 'tab'
        ? ''
        : [entry.tabTitle, entry.crumb].filter(Boolean).join(' › ');
    if (crumbText) item.append(h('span', 'lbp-hit__crumb', crumbText));
    if (entry.hint) {
      const hint = h('span', 'lbp-hit__hint');
      hint.append(highlight(entry.hint, tokens));
      item.append(hint);
    }
    item.addEventListener('mousemove', () => {
      if (state?.search.active !== i) setActiveResult(i, false);
    });
    item.addEventListener('click', () => jumpTo(entry));
    search.results.append(item);
  });
  setActiveResult(0, false);
}

function clearSearch() {
  if (!state) return;
  if (!state.search.input.value) return;
  state.search.input.value = '';
  renderResults();
}

function jumpTo(entry) {
  if (!state) return;
  clearSearch();
  activateTab(entry.tabId);
  const panel = state.panels.querySelector(`[data-panel="${entry.tabId}"]`);
  if (!panel) return;
  if (entry.kind === 'tab' || !entry.target?.isConnected || !panel.contains(entry.target)) {
    const first = panel.querySelector(
      'select, input, [data-setting], button, a[href], [tabindex]:not([tabindex="-1"])',
    );
    (first || panel).focus({ preventScroll: true });
    return;
  }
  const target = entry.target;
  const focusable = target.matches(
    'input, select, button, a[href], [tabindex]:not([tabindex="-1"])',
  )
    ? target
    : target.querySelector(
        'select, input, [data-setting], button, a[href], [tabindex]:not([tabindex="-1"])',
      );
  focusable?.focus({ preventScroll: true });
  target.scrollIntoView({
    block: 'center',
    behavior: prefersReducedMotion() ? 'instant' : 'smooth',
  });
  target.classList.remove('is-found');
  void target.offsetWidth;
  target.classList.add('is-found');
  window.setTimeout(() => target.classList.remove('is-found'), 1400);
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

function openConfirm() {
  if (!state || state.confirmOpen) return;
  state.confirmOpen = true;
  state.confirm.hidden = false;
  state.confirmCancel.focus();
}

function closeConfirm({ restoreFocus = true } = {}) {
  if (!state || !state.confirmOpen) return;
  state.confirmOpen = false;
  state.confirm.hidden = true;
  if (restoreFocus) state.reset.focus({ preventScroll: true });
}

function resetToDefaults() {
  if (!state) return;
  clearPreviewSpotlight();
  state.draft = { ...DEFAULT_SETTINGS };
  schedulePreview.cancel();
  const applied = previewSettings(state.draft);
  applyRuntimeSettings(applied);
  relabelChrome();
  rerenderAll();
  state.reset.focus({ preventScroll: true });
}

function save() {
  if (!state) return;
  endSpotlight();
  markDraftApplied();
  flushPreview();
  if (!state) return;
  state.saving = true;
  const settings = saveSettings(state.draft);
  applyRuntimeSettings(settings);
  finish({ restore: false });
  showToast({
    title: t('settingsSavedTitle'),
    message: t('settingsSavedMessage'),
  });
}

function finish({ restore }) {
  if (!state) return;
  clearPreviewSpotlight();
  const snapshot = state;
  state = null;
  document.removeEventListener('keydown', onKeyDown, true);
  window.removeEventListener('resize', onViewportResize);
  if (viewportFrame) {
    cancelAnimationFrame(viewportFrame);
    viewportFrame = 0;
  }
  document.documentElement.classList.remove('lbp-settings-resizing');
  schedulePreview.cancel();
  if (restore) {
    clearPreviewSettings();
    applyRuntimeSettings(loadStoredSettings());
  }
  const wasOpen = snapshot.root.classList.contains('is-open');
  snapshot.root.classList.remove('is-open');
  snapshot.root.classList.add('is-closing');
  setVar('--lbp-settings-dock', '0px');
  const reduced = prefersReducedMotion() || !wasOpen;
  const root = snapshot.root;
  const timer = window.setTimeout(
    () => {
      root.remove();
      if (!state) {
        clearVars();
        document.documentElement.classList.remove(
          'lbp-settings-docked',
          'lbp-settings-full',
        );
      }
      if (closing?.root === root) closing = null;
    },
    reduced ? 0 : CLOSE_MS,
  );
  closing = { root, timer };
  if (previousFocus?.isConnected) previousFocus.focus?.({ preventScroll: true });
  previousFocus = null;
}

function cancelClosing() {
  if (!closing) return;
  window.clearTimeout(closing.timer);
  closing.root.remove();
  closing = null;
}

/* ------------------------------------------------------------------ */
/* Chrome labels                                                       */
/* ------------------------------------------------------------------ */

function relabelChrome() {
  if (!state) return;
  for (const button of state.strip.querySelectorAll('[data-tab]')) {
    const tab = TABS.find((candidate) => candidate.id === button.dataset.tab);
    if (!tab) continue;
    const label = button.querySelector('.lbp-settings__tab-label');
    if (label) label.textContent = t(tab.titleKey);
  }
  const { input, clear, results, empty, emptyAction } = state.search;
  input.placeholder = t('searchSettings');
  input.setAttribute('aria-label', t('searchSettings'));
  clear.setAttribute('aria-label', t('searchClear'));
  clear.title = t('searchClear');
  results.setAttribute('aria-label', t('searchSettings'));
  const emptyTitle = empty.querySelector('.lbp-hits__empty-title');
  const emptyHint = empty.querySelector('.lbp-hits__empty-hint');
  if (emptyTitle) emptyTitle.textContent = t('searchEmptyTitle');
  if (emptyHint) emptyHint.textContent = t('searchEmptyHint');
  if (emptyAction) emptyAction.textContent = t('searchClear');
  state.close.setAttribute('aria-label', t('closeSettings'));
  state.close.title = t('closeSettings');
  state.status.title = t('previewStatusHint');
  state.statusText.textContent = t('previewStatus');
  state.reset.textContent = t('resetDefaults');
  state.cancel.textContent = t('cancel');
  state.save.textContent = t('saveReload');
  state.resizer.setAttribute('aria-label', t('resizeSettings'));
  state.resizer.title = t('resizeSettings');
  state.confirmTitle.textContent = t('resetConfirmTitle');
  state.confirmDesc.textContent = t('resetConfirmMessage');
  state.confirmCancel.textContent = t('cancel');
  state.confirmOk.textContent = t('resetConfirmAction');
  updateBadges();
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

function repaintCache() {
  if (!state) return null;
  const typed = paintCachePanel(
    state.root,
    Number(state.draft.cacheHours) || 0,
    state.draft,
  );
  state.cachePercent = typed.fillPercent;
  state.search.index = null;
  updateBadges();
  return typed;
}

function clearCacheStatus(removed) {
  const status = removed
    ? t('cacheCleared', { count: removed })
    : t('cacheAlreadyEmpty');
  const node = state.root.querySelector('[data-cache-status]');
  if (node) node.textContent = status;
  showToast({
    title: t('cacheClearedTitle'),
    message: status,
  });
}

function onRootClick(event) {
  if (!state) return;
  if (event.target.closest('[data-close]')) {
    event.preventDefault();
    finish({ restore: true });
    return;
  }
  if (event.target.closest('[data-save]')) {
    event.preventDefault();
    save();
    return;
  }
  if (event.target.closest('[data-reset]')) {
    event.preventDefault();
    openConfirm();
    return;
  }

  const clearTypeBtn = event.target.closest('[data-clear-cache-type]');
  if (clearTypeBtn && state.root.contains(clearTypeBtn)) {
    const removed = clearCacheByType(clearTypeBtn.dataset.clearCacheType);
    repaintCache();
    clearCacheStatus(removed);
    return;
  }
  const clearAllBtn = event.target.closest('[data-clear-cache]');
  if (clearAllBtn && state.root.contains(clearAllBtn)) {
    const removed = clearCache();
    repaintCache();
    clearCacheStatus(removed);
    return;
  }
  const toggleBtn = event.target.closest('[data-cache-entity-toggle]');
  if (toggleBtn && state.root.contains(toggleBtn)) {
    const entity = toggleBtn.closest('[data-cache-entity]');
    if (!entity) return;
    const expanded = entity.classList.toggle('is-collapsed') === false;
    toggleBtn.setAttribute('aria-expanded', String(expanded));
    const count = entity.querySelectorAll('.lbp-cache-entry').length;
    const label = toggleBtn.querySelector('.lbp-cache-entity__toggle-label');
    if (label) {
      label.textContent = expanded
        ? t('cacheEntriesHide')
        : t('cacheEntriesShow', { count });
    }
    return;
  }

  const row = event.target.closest('[data-setting-row]');
  if (
    row &&
    state.root.contains(row) &&
    !row.classList.contains('is-disabled') &&
    !event.target.closest('.lbp-switch, select, input, a, button')
  ) {
    const switchBtn = row.querySelector('[data-setting]');
    if (switchBtn && !switchBtn.disabled) {
      switchBtn.click();
      return;
    }
  }

  const switchBtn = event.target.closest('[data-setting]');
  if (switchBtn && state.root.contains(switchBtn) && !switchBtn.disabled) {
    const key = switchBtn.dataset.setting;
    state.draft[key] = !state.draft[key];
    setSwitchOn(switchBtn, state.draft[key]);
    onDraftChange();
  }
}

function onRootInput(event) {
  if (!state) return;
  const target = event.target;
  if (target === state.search.input) {
    renderResults();
    return;
  }
  if (target.id === 'lbp-cache-hours') {
    const raw = Number(target.value);
    state.draft.cacheHours = Number.isFinite(raw) ? raw : 0;
    repaintCache();
    previewSettings(state.draft);
    updateDirty();
  }
}

function onRootChange(event) {
  if (!state) return;
  const target = event.target;
  if (target.id === 'lbp-ui-locale') {
    state.draft.uiLocale = target.value;
    flushPreview();
    relabelChrome();
    rerenderAll('#lbp-ui-locale');
    return;
  }
  if (target.id === 'lbp-toast-position') {
    state.draft.toastPosition = target.value;
    onDraftChange();
    return;
  }
  if (target.matches?.('.lbp-mini-card-open-mode')) {
    state.draft.fmpOpenMode = target.value;
    state.root
      .querySelectorAll('.lbp-mini-card-open-mode')
      .forEach((other) => {
        if (other !== target) other.value = target.value;
      });
    onDraftChange();
    return;
  }
  if (target.id === 'lbp-translate-locale') {
    state.draft.translateTargetLocale = target.value;
    onDraftChange();
    return;
  }
  if (target.id === 'lbp-translate-mode') {
    state.draft.translateDisplayMode = target.value;
    onDraftChange();
    return;
  }
  if (target.id === 'lbp-cache-hours') {
    const parsed = Number(target.value);
    const value = Number.isFinite(parsed)
      ? Math.max(0, Math.min(CACHE_HOURS_MAX, parsed))
      : 0;
    target.value = String(value);
    state.draft.cacheHours = value;
    repaintCache();
    previewSettings(state.draft);
    updateDirty();
  }
}

function bindResizer(resizer) {
  let drag = null;

  const widthAt = (clientX) =>
    clampDockWidth(layoutWidth() - clientX, layoutWidth());

  resizer.addEventListener('pointerdown', (event) => {
    if (!state || event.button !== 0) return;
    event.preventDefault();
    drag = { id: event.pointerId, frame: 0, pending: 0 };
    resizer.setPointerCapture(event.pointerId);
    resizer.classList.add('is-active');
    document.documentElement.classList.add('lbp-settings-resizing');
  });

  resizer.addEventListener('pointermove', (event) => {
    if (!drag || !state) return;
    drag.pending = widthAt(event.clientX);
    if (drag.frame) return;
    drag.frame = requestAnimationFrame(() => {
      if (!drag || !state) return;
      drag.frame = 0;
      state.width = drag.pending;
      syncGeometry();
      syncDockMode();
    });
  });

  const end = () => {
    if (!drag) return;
    if (drag.frame) cancelAnimationFrame(drag.frame);
    drag = null;
    resizer.classList.remove('is-active');
    document.documentElement.classList.remove('lbp-settings-resizing');
    if (state) applyWidth(state.width, { persist: true });
  };
  resizer.addEventListener('pointerup', end);
  resizer.addEventListener('pointercancel', end);
  resizer.addEventListener('lostpointercapture', end);

  resizer.addEventListener('keydown', (event) => {
    if (!state) return;
    const step = event.shiftKey ? 48 : 16;
    let width = state.width;
    if (event.key === 'ArrowLeft') width += step;
    else if (event.key === 'ArrowRight') width -= step;
    else if (event.key === 'Home') width = DOCK_MIN;
    else if (event.key === 'End') width = DOCK_MAX;
    else return;
    event.preventDefault();
    applyWidth(width, { persist: true });
  });
}

function onKeyDown(event) {
  if (!state) return;
  if (state.confirmOpen) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeConfirm();
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const next =
        document.activeElement === state.confirmCancel
          ? state.confirmOk
          : state.confirmCancel;
      next.focus();
    }
    return;
  }

  const target = event.target;
  const typing =
    target instanceof Element &&
    Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
  const modifier = event.ctrlKey || event.metaKey;
  const shortcut =
    (event.key === '/' && !typing && !modifier && !event.altKey) ||
    (modifier && !event.altKey && event.key.toLowerCase() === 'k');
  if (shortcut) {
    event.preventDefault();
    event.stopPropagation();
    state.search.input.focus();
    state.search.input.select();
    return;
  }

  if (event.key !== 'Escape') return;
  event.preventDefault();
  event.stopPropagation();
  if (state.search.input.value) {
    clearSearch();
    state.search.input.focus();
  } else {
    finish({ restore: true });
  }
}

function onViewportResize() {
  if (viewportFrame) return;
  viewportFrame = requestAnimationFrame(() => {
    viewportFrame = 0;
    if (!state) return;
    applyWidth(state.wanted);
  });
}

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */

function buildUi(active) {
  const root = h('div', 'lbp-settings-dock');
  root.id = ROOT_ID;

  const rail = h('div', 'lbp-settings');
  rail.setAttribute('role', 'complementary');
  rail.setAttribute('aria-labelledby', 'lbp-settings-title');
  rail.tabIndex = -1;

  const tabsHtml = TABS.map((tab) => {
    const on = tab.id === active;
    return `
      <button
        type="button"
        class="lbp-settings__tab${on ? ' is-active' : ''}"
        id="lbp-tab-${tab.id}"
        data-tab="${tab.id}"
        aria-controls="lbp-panel-${tab.id}"
        ${on ? 'aria-current="true"' : ''}
        tabindex="${on ? '0' : '-1'}"
      >
        <span class="lbp-settings__tab-icon" aria-hidden="true">${iconSvg(tab.icon, 20)}</span>
        <span class="lbp-settings__tab-label">${escapeHtml(t(tab.titleKey))}</span>
      </button>
    `;
  }).join('');

  rail.innerHTML = `
    <header class="lbp-settings__header">
      <div class="lbp-settings__heading">
        <h2 class="lbp-settings__title" id="lbp-settings-title">Letterboxd Plus</h2>
        <span class="lbp-settings__ver">v${escapeHtml(SCRIPT_VERSION)}</span>
      </div>
      <div class="lbp-settings__search">
        <div class="lbp-search">
          <span class="lbp-search__icon" aria-hidden="true">${iconSvg('search', 18)}</span>
          <input
            class="lbp-search__input"
            id="lbp-settings-search"
            type="text"
            autocomplete="off"
            spellcheck="false"
            placeholder="${escapeAttr(t('searchSettings'))}"
            role="combobox"
            aria-label="${escapeAttr(t('searchSettings'))}"
            aria-autocomplete="list"
            aria-expanded="false"
            aria-keyshortcuts="/ Control+k Meta+k"
            aria-controls="lbp-settings-results"
          >
          <button
            class="lbp-search__clear"
            type="button"
            hidden
            aria-label="${escapeAttr(t('searchClear'))}"
            title="${escapeAttr(t('searchClear'))}"
          >${iconSvg('close', 16)}</button>
        </div>
      </div>
      <button
        class="lbp-settings__close"
        data-close
        type="button"
        aria-label="${escapeAttr(t('closeSettings'))}"
        title="${escapeAttr(t('closeSettings'))}"
      >${iconSvg('close', 20)}</button>
    </header>
    <div class="lbp-settings__main">
      <div class="lbp-settings__tabs" role="navigation" aria-label="${escapeAttr(t('settingsSections'))}">
        <div class="lbp-settings__tab-ink" aria-hidden="true"></div>
        ${tabsHtml}
      </div>
      <div class="lbp-settings__content">
        <div class="lbp-settings__content-head">
          <h3 class="lbp-settings__tab-title" id="lbp-settings-tab-title"></h3>
          <span class="lbp-settings__tab-badge" data-head-badge hidden></span>
        </div>
        <div class="lbp-settings__body">
          <div class="lbp-hits" id="lbp-settings-results" role="listbox" aria-label="${escapeAttr(t('searchSettings'))}" hidden></div>
          <div class="lbp-hits__empty" hidden>
            <span class="lbp-hits__empty-icon" aria-hidden="true">${iconSvg('search', 26)}</span>
            <p class="lbp-hits__empty-title" role="status">${escapeHtml(t('searchEmptyTitle'))}</p>
            <p class="lbp-hits__empty-hint">${escapeHtml(t('searchEmptyHint'))}</p>
            <button type="button" class="lbp-btn lbp-btn--tonal lbp-hits__empty-action" data-search-clear>${escapeHtml(t('searchClear'))}</button>
          </div>
          <div class="lbp-settings__panels" data-panels></div>
        </div>
        <div class="lbp-settings__actions">
          <div class="lbp-settings__status" data-status hidden title="${escapeAttr(t('previewStatusHint'))}">
            <span class="lbp-settings__status-dot" aria-hidden="true"></span>
            <span class="lbp-settings__status-text" data-status-text>${escapeHtml(t('previewStatus'))}</span>
          </div>
          <div class="lbp-settings__actions-row">
            <button type="button" class="lbp-btn lbp-btn--ghost" data-reset>${escapeHtml(t('resetDefaults'))}</button>
            <span class="lbp-settings__spacer"></span>
            <button type="button" class="lbp-btn lbp-btn--tonal" data-close>${escapeHtml(t('cancel'))}</button>
            <button type="button" class="lbp-btn lbp-btn--primary" data-save>${escapeHtml(t('saveReload'))}</button>
          </div>
        </div>
      </div>
    </div>
    <div class="lbp-confirm" data-confirm hidden>
      <div
        class="lbp-confirm__card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="lbp-confirm-title"
        aria-describedby="lbp-confirm-desc"
      >
        <h3 id="lbp-confirm-title">${escapeHtml(t('resetConfirmTitle'))}</h3>
        <p id="lbp-confirm-desc">${escapeHtml(t('resetConfirmMessage'))}</p>
        <div class="lbp-confirm__actions">
          <button type="button" class="lbp-btn lbp-btn--tonal" data-confirm-cancel>${escapeHtml(t('cancel'))}</button>
          <button type="button" class="lbp-btn lbp-btn--danger" data-confirm-ok>${escapeHtml(t('resetConfirmAction'))}</button>
        </div>
      </div>
    </div>
  `;

  const resizer = h('div', 'lbp-settings__resizer');
  resizer.tabIndex = 0;
  resizer.setAttribute('role', 'separator');
  resizer.setAttribute('aria-orientation', 'vertical');
  resizer.setAttribute('aria-label', t('resizeSettings'));
  resizer.title = t('resizeSettings');
  resizer.setAttribute('aria-valuemin', String(DOCK_MIN));
  resizer.setAttribute('aria-valuemax', String(DOCK_MAX));

  root.append(rail, resizer);

  const searchInput = rail.querySelector('.lbp-search__input');
  const search = {
    input: searchInput,
    clear: rail.querySelector('.lbp-search__clear'),
    results: rail.querySelector('#lbp-settings-results'),
    empty: rail.querySelector('.lbp-hits__empty'),
    emptyAction: rail.querySelector('[data-search-clear]'),
    index: null,
    found: [],
    active: -1,
  };
  const ink = rail.querySelector('.lbp-settings__tab-ink');
  ink.style.transition = 'none';

  return {
    root,
    rail,
    strip: rail.querySelector('.lbp-settings__tabs'),
    ink,
    body: rail.querySelector('.lbp-settings__body'),
    panels: rail.querySelector('[data-panels]'),
    tabTitle: rail.querySelector('.lbp-settings__tab-title'),
    tabBadge: rail.querySelector('[data-head-badge]'),
    status: rail.querySelector('[data-status]'),
    statusText: rail.querySelector('[data-status-text]'),
    reset: rail.querySelector('[data-reset]'),
    cancel: rail.querySelector('.lbp-settings__actions [data-close]'),
    save: rail.querySelector('[data-save]'),
    close: rail.querySelector('.lbp-settings__close'),
    resizer,
    confirm: rail.querySelector('[data-confirm]'),
    confirmTitle: rail.querySelector('#lbp-confirm-title'),
    confirmDesc: rail.querySelector('#lbp-confirm-desc'),
    confirmCancel: rail.querySelector('[data-confirm-cancel]'),
    confirmOk: rail.querySelector('[data-confirm-ok]'),
    search,
  };
}

function bindPanelEvents(ui) {
  const { root, strip, resizer, confirm, search } = ui;

  root.addEventListener('click', onRootClick);
  root.addEventListener('input', onRootInput);
  root.addEventListener('change', onRootChange);

  root.addEventListener('pointerover', (event) => {
    if (!state) return;
    const entry = previewEntryFor(event.target, root);
    if (entry) activatePreviewSpotlight(entry);
  });
  root.addEventListener('pointerout', (event) => {
    if (!state) return;
    if (previewEntryFor(event.relatedTarget, root)) return;
    clearPreviewSpotlight();
  });
  root.addEventListener('focusin', (event) => {
    if (!state) return;
    const entry = previewEntryFor(event.target, root);
    if (entry) activatePreviewSpotlight(entry);
  });
  root.addEventListener('focusout', (event) => {
    if (!state) return;
    if (previewEntryFor(event.relatedTarget, root)) return;
    if (previewSpotlightKey) clearPreviewSpotlight();
    else endSpotlight();
  });

  strip.addEventListener('click', (event) => {
    if (!state) return;
    const button = event.target.closest('[data-tab]');
    if (!button) return;
    clearSearch();
    activateTab(button.dataset.tab);
  });
  strip.addEventListener('keydown', (event) => {
    if (!state) return;
    const buttons = [...strip.querySelectorAll('[data-tab]')];
    const current = event.target.closest('[data-tab]');
    const index = buttons.indexOf(current);
    if (index < 0) return;
    let next = index;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      next = (index + 1) % buttons.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      next = (index - 1 + buttons.length) % buttons.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = buttons.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    clearSearch();
    activateTab(buttons[next].dataset.tab);
    buttons[next].focus({ preventScroll: true });
  });

  search.input.addEventListener('keydown', (event) => {
    if (!state) return;
    if (event.key === 'ArrowDown') {
      if (!state.search.found.length) return;
      setActiveResult(state.search.active + 1);
      event.preventDefault();
    } else if (event.key === 'ArrowUp') {
      if (!state.search.found.length) return;
      setActiveResult(state.search.active - 1);
      event.preventDefault();
    } else if (event.key === 'Enter') {
      const entry = state.search.found[state.search.active];
      if (entry) {
        event.preventDefault();
        jumpTo(entry);
      }
    }
  });
  search.clear.addEventListener('click', () => {
    clearSearch();
    search.input.focus();
  });
  search.emptyAction.addEventListener('click', () => {
    clearSearch();
    search.input.focus();
  });

  confirm.addEventListener('click', (event) => {
    event.stopPropagation();
    if (!state) return;
    if (event.target === confirm) closeConfirm();
  });
  ui.confirmCancel.addEventListener('click', (event) => {
    event.stopPropagation();
    closeConfirm();
  });
  ui.confirmOk.addEventListener('click', (event) => {
    event.stopPropagation();
    closeConfirm({ restoreFocus: false });
    resetToDefaults();
  });

  bindResizer(resizer);
}

/* ------------------------------------------------------------------ */
/* Open                                                                */
/* ------------------------------------------------------------------ */

export function isSettingsOpen() {
  return Boolean(state);
}

export function closeSettings() {
  finish({ restore: true });
}

export function openSettings(tabId) {
  const wantedTab = typeof tabId === 'string' ? tabId : '';
  if (state) {
    if (TABS.some((tab) => tab.id === wantedTab)) {
      clearSearch();
      activateTab(wantedTab);
      state.strip.querySelector(`[data-tab="${wantedTab}"]`)?.focus();
    }
    return;
  }
  cancelClosing();

  const stored = loadUiState();
  const active = TABS.some((tab) => tab.id === wantedTab)
    ? wantedTab
    : TABS.some((tab) => tab.id === stored.tab)
      ? stored.tab
      : TABS[0].id;
  saveUiState({ tab: active });

  clearPreviewSettings();
  const baseline = loadStoredSettings();
  const draft = cloneSettings(baseline);
  const cacheTyped = getCacheStatsByType(draft.cacheHours);
  const wantedWidth = stored.width ?? DOCK_DEFAULT;
  const width = clampDockWidth(wantedWidth, layoutWidth());

  previousFocus = document.activeElement;
  const ui = buildUi(active);
  state = {
    ...ui,
    draft,
    baseline,
    saving: false,
    active,
    wanted: wantedWidth,
    width,
    compact: false,
    full: false,
    inkKey: null,
    entered: new Set(),
    cachePercent: cacheTyped.fillPercent,
    confirmOpen: false,
  };

  bindPanelEvents(ui);
  renderPanels();
  syncAll();

  document.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('resize', onViewportResize);
  (document.body || document.documentElement).appendChild(ui.root);

  syncGeometry();
  syncDockMode();
  // Paint the page unshifted first, then let the padding transition run.
  setVar('--lbp-settings-dock', '0px');
  activateTab(active);
  updateBadges();
  updateDirty();

  requestAnimationFrame(() => {
    if (!state) return;
    state.root.classList.add('is-open');
    setVar('--lbp-settings-dock', `${dockOffset(state.width, layoutWidth())}px`);
    state.ink.style.transition = '';
  });
  ui.rail.focus({ preventScroll: true });
}
