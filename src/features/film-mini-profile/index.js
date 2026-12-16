import './film-mini-profile.css';
import {
  peekCachedFilmMiniProfile,
  peekCachedUserState,
} from '../../api/film-profile.js';
import {
  FILM_HOVER_CLOSE_MS,
  FILM_HOVER_OPEN_MS,
} from '../../core/constants.js';
import { debounce } from '../../utils/debounce.js';
import {
  FMP_SKIP,
  HOVER_ATTR,
  PMP_POPOVER_SELECTOR,
  POSTER_SELECTOR,
  UMP_POPOVER_SELECTOR,
} from './constants.js';
import {
  ensureProfileFetch,
  ensureScoreEnrich,
  ensureUserStateFetch,
} from './enrich.js';
import {
  ensurePopover,
  hidePopover,
  openPopover,
  positionPopover,
  setPopoverEnterHandler,
  setPopoverLeaveHandler,
} from './popover.js';
import {
  clearAllPosterMarks,
  isEligiblePoster,
  markPoster,
  pmpPosterRoot,
  umpPosterRoot,
} from './posters.js';
import { scheduleFilmPreload, stopFilmPreload } from './preload.js';
import { renderCard, renderError } from './render.js';
import { currentSettings, setSettingsRef, state } from './state.js';
import { syncFilmMiniProfileTranslate } from '../translate/index.js';
import {
  cancelCloseTimer as cancelUserCloseTimer,
  hidePopover as hideUserPopover,
  requestCloseIfIdle as requestUserCloseIfIdle,
} from '../user-mini-profile/popover.js';
import {
  cancelCloseTimer as cancelPersonCloseTimer,
  hidePopover as hidePersonPopover,
  requestCloseIfIdle as requestPersonCloseIfIdle,
} from '../person-mini-profile/popover.js';

function decoratePosters(root = document) {
  if (currentSettings().showFilmMiniProfile === false) {
    clearAllPosterMarks();
    stopFilmPreload();
    return;
  }
  const scope = root.querySelectorAll ? root : document;
  scope.querySelectorAll(POSTER_SELECTOR).forEach((poster) => {
    markPoster(poster);
  });
  scheduleFilmPreload();
}

const decoratePostersSoon = debounce(() => decoratePosters(), 120);

function mergeBool(fetched, hint) {
  // Prefer any definitive true; otherwise first non-null (fetched wins ties).
  if (fetched === true || hint === true) return true;
  if (fetched != null) return fetched;
  if (hint != null) return hint;
  return null;
}

function mergeUser(hint, fetched) {
  if (!fetched && !hint) return null;
  return {
    watched: mergeBool(fetched?.watched, hint?.watched),
    liked: mergeBool(fetched?.liked, hint?.liked),
    inWatchlist: mergeBool(fetched?.inWatchlist, hint?.inWatchlist),
    rating: fetched?.rating ?? hint?.rating ?? null,
    activityUrl: fetched?.activityUrl || '',
    username: fetched?.username || '',
    logUrl: fetched?.logUrl || '',
  };
}

function hasUsefulUserHint(hint) {
  return Boolean(
    hint &&
      (hint.watched != null ||
        hint.liked != null ||
        hint.inWatchlist != null ||
        hint.rating != null),
  );
}

async function paintCard(poster, ctx, { soft = false } = {}) {
  const el = ensurePopover();
  el.classList.toggle('is-loading', Boolean(ctx.loadingProfile && !ctx.profile));
  if (soft) el.classList.remove('is-ready');
  el.innerHTML = renderCard(ctx);
  syncFilmMiniProfileTranslate(el, currentSettings());
  openPopover(el);
  if (soft) {
    void el.offsetWidth;
    requestAnimationFrame(() => {
      el.classList.add('is-ready');
      positionPopover(poster);
    });
  } else {
    positionPopover(poster);
    requestAnimationFrame(() => positionPopover(poster));
  }
}

async function showForPoster(
  poster,
  { slug, title, year, posterHint, userHint },
) {
  const nestedInUserCard = Boolean(poster.closest?.(UMP_POPOVER_SELECTOR));
  const nestedInPersonCard = Boolean(poster.closest?.(PMP_POPOVER_SELECTOR));
  if (nestedInUserCard) {
    cancelUserCloseTimer();
    hidePersonPopover({ immediate: true });
  } else if (nestedInPersonCard) {
    cancelPersonCloseTimer();
    hideUserPopover({ immediate: true });
  } else {
    hideUserPopover({ immediate: true });
    hidePersonPopover({ immediate: true });
  }
  const el = ensurePopover();
  el.classList.toggle('lbp-fmp--nested', nestedInUserCard || nestedInPersonCard);
  state.activePoster = poster;
  state.activeSlug = slug;
  const seq = ++state.fetchSeq;
  const settings = currentSettings();
  const wantsUser = settings.fmpShowUserStatus !== false;

  let profile = peekCachedFilmMiniProfile(slug, settings.cacheHours);
  let user = wantsUser
    ? mergeUser(userHint, peekCachedUserState(slug))
    : null;
  let enrichState = { rt: null, mc: null };
  let scoresDone = false;
  // Poster metadata can paint status immediately; still refresh in background.
  let userDone =
    !wantsUser ||
    Boolean(peekCachedUserState(slug)) ||
    hasUsefulUserHint(userHint);

  const ctx = (extra = {}) => ({
    slug,
    titleHint: title,
    yearHint: year,
    posterHint,
    profile,
    user,
    loadingProfile: !profile,
    loadingUser: wantsUser && !userDone,
    loadingScores: !scoresDone,
    ...enrichState,
    ...extra,
  });

  await paintCard(poster, ctx());

  const profilePromise = ensureProfileFetch(slug);
  const userPromise = wantsUser
    ? profilePromise.then(() => ensureUserStateFetch(slug))
    : Promise.resolve(null);
  const enrichPromise = profilePromise.then((loaded) =>
    ensureScoreEnrich({
      slug,
      title: loaded?.title || title,
      year: loaded?.year ? Number(loaded.year) : year,
      tmdbId: loaded?.tmdbId || null,
    }),
  );

  const maybeRepaint = async () => {
    if (seq !== state.fetchSeq || state.activeSlug !== slug) return;
    await paintCard(poster, ctx({ loadingProfile: !profile }), { soft: true });
  };

  enrichPromise.then(async (result) => {
    if (seq !== state.fetchSeq || state.activeSlug !== slug) return;
    enrichState = result;
    scoresDone = true;
    await maybeRepaint();
  });

  userPromise.then(async (fetchedUser) => {
    if (seq !== state.fetchSeq || state.activeSlug !== slug) return;
    userDone = true;
    user = mergeUser(userHint, fetchedUser);
    await maybeRepaint();
  });

  profile = await profilePromise;
  if (seq !== state.fetchSeq || state.activeSlug !== slug) return;

  el.classList.remove('is-loading');
  if (!profile) {
    el.classList.remove('is-ready');
    el.innerHTML = renderError(slug, title);
    void el.offsetWidth;
    requestAnimationFrame(() => {
      el.classList.add('is-ready');
      positionPopover(poster);
    });
    const result = await enrichPromise;
    if (seq !== state.fetchSeq || state.activeSlug !== slug) return;
    enrichState = result;
    scoresDone = true;
    if (result?.rt || result?.mc) {
      await paintCard(
        poster,
        {
          slug,
          titleHint: title,
          yearHint: year,
          posterHint,
          profile: null,
          user,
          loadingProfile: false,
          loadingUser: false,
          loadingScores: false,
          ...enrichState,
        },
        { soft: true },
      );
    }
    return;
  }

  // Fresh profile fetch may have populated user memory already.
  if (wantsUser && !peekCachedUserState(slug)) {
    /* userPromise still in flight */
  } else if (wantsUser) {
    user = mergeUser(userHint, peekCachedUserState(slug));
    userDone = true;
  }

  await maybeRepaint();
}

function isContextMenuMode() {
  return currentSettings().fmpOpenMode === 'contextmenu';
}

function scheduleOpen(poster, hit) {
  window.clearTimeout(state.closeTimer);
  window.clearTimeout(state.openTimer);
  if (state.popoverEl?.classList.contains('is-leaving')) {
    state.popoverEl.classList.remove('is-leaving');
  }
  state.openTimer = window.setTimeout(() => {
    showForPoster(poster, hit);
  }, FILM_HOVER_OPEN_MS);
}

function nestedParentOf(poster) {
  if (!poster) return '';
  if (poster.closest?.(UMP_POPOVER_SELECTOR)) return 'user';
  if (poster.closest?.(PMP_POPOVER_SELECTOR)) return 'person';
  return '';
}

function scheduleClose() {
  if (isContextMenuMode()) return;
  window.clearTimeout(state.openTimer);
  window.clearTimeout(state.closeTimer);
  const nestedParent = nestedParentOf(state.activePoster);
  state.closeTimer = window.setTimeout(() => {
    hidePopover();
    if (nestedParent === 'user') requestUserCloseIfIdle();
    else if (nestedParent === 'person') requestPersonCloseIfIdle();
  }, FILM_HOVER_CLOSE_MS);
}

setPopoverLeaveHandler(scheduleClose);
setPopoverEnterHandler(() => {
  cancelUserCloseTimer();
  cancelPersonCloseTimer();
});

function resolvePoster(target) {
  if (!target || target.nodeType !== 1) return null;
  // Prefer explicit mini-card thumbs even when nested under parent cards.
  const pmpPoster = pmpPosterRoot(target);
  if (pmpPoster) {
    if (!isEligiblePoster(pmpPoster)) return null;
    return markPoster(pmpPoster);
  }
  const umpPoster = umpPosterRoot(target);
  if (umpPoster) {
    if (!isEligiblePoster(umpPoster)) return null;
    return markPoster(umpPoster);
  }
  if (target.closest?.(FMP_SKIP)) return null;
  if (target.closest?.(UMP_POPOVER_SELECTOR)) return null;
  if (target.closest?.(PMP_POPOVER_SELECTOR)) return null;
  const poster = target.closest?.(POSTER_SELECTOR);
  if (!poster || !isEligiblePoster(poster)) return null;
  return markPoster(poster);
}

function warmPoster(hit) {
  if (!peekCachedFilmMiniProfile(hit.slug, currentSettings().cacheHours)) {
    ensureProfileFetch(hit.slug);
  }
}

function onPointerOver(event) {
  if (currentSettings().showFilmMiniProfile === false) return;
  const hit = resolvePoster(event.target);
  if (!hit) return;
  if (hit.poster.closest?.(UMP_POPOVER_SELECTOR)) {
    cancelUserCloseTimer();
  }
  if (hit.poster.closest?.(PMP_POPOVER_SELECTOR)) {
    cancelPersonCloseTimer();
  }
  warmPoster(hit);
  if (isContextMenuMode()) return;
  if (
    hit.poster === state.activePoster &&
    state.popoverEl?.classList.contains('is-open')
  ) {
    window.clearTimeout(state.closeTimer);
    return;
  }
  hit.poster.setAttribute(HOVER_ATTR, '1');
  scheduleOpen(hit.poster, hit);
}

function onPointerOut(event) {
  if (isContextMenuMode()) return;
  const hit = resolvePoster(event.target);
  if (!hit) return;
  const related = event.relatedTarget;
  if (
    related &&
    (hit.poster.contains(related) || state.popoverEl?.contains(related))
  ) {
    return;
  }
  hit.poster.removeAttribute(HOVER_ATTR);
  scheduleClose();
}

function onContextMenu(event) {
  if (currentSettings().showFilmMiniProfile === false) return;
  if (!isContextMenuMode()) return;
  const hit = resolvePoster(event.target);
  if (!hit) return;
  event.preventDefault();
  event.stopPropagation();
  warmPoster(hit);
  window.clearTimeout(state.openTimer);
  window.clearTimeout(state.closeTimer);
  if (state.popoverEl?.classList.contains('is-leaving')) {
    state.popoverEl.classList.remove('is-leaving');
  }
  if (state.activePoster && state.activePoster !== hit.poster) {
    state.activePoster.removeAttribute(HOVER_ATTR);
  }
  hit.poster.setAttribute(HOVER_ATTR, '1');
  if (
    hit.poster === state.activePoster &&
    state.popoverEl?.classList.contains('is-open')
  ) {
    return;
  }
  showForPoster(hit.poster, hit);
}

function onDocumentPointerDown(event) {
  if (!isContextMenuMode()) return;
  if (!state.popoverEl?.classList.contains('is-open')) return;
  if (state.popoverEl.contains(event.target)) return;
  // Right-click on another eligible poster: let contextmenu swap the card.
  if (event.button === 2 && resolvePoster(event.target)) return;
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
  if (!state.popoverEl?.classList.contains('is-open') || !state.activePoster) {
    return;
  }
  if (!document.contains(state.activePoster)) {
    hidePopover({ immediate: true });
    return;
  }
  positionPopover(state.activePoster);
}

function bindFilmMiniProfiles() {
  if (currentSettings().showFilmMiniProfile === false) {
    hidePopover({ immediate: true });
    clearAllPosterMarks();
    stopFilmPreload();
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

export function scheduleFilmMiniProfiles(settings) {
  setSettingsRef(settings || currentSettings());
  bindFilmMiniProfiles();
  decoratePostersSoon();
}
