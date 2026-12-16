import {
  FILM_POSTER_SKIP_ANCESTOR,
} from '../../core/constants.js';
import {
  FMP_SKIP,
  HOVER_ATTR,
  MARK_ATTR,
  PMP_POSTER_SELECTOR,
  POSTER_SELECTOR,
  PRELOAD_ATTR,
  UMP_POSTER_SELECTOR,
} from './constants.js';
import { state } from './state.js';

export function isUmpPoster(el) {
  return Boolean(el?.matches?.(UMP_POSTER_SELECTOR) || el?.closest?.(UMP_POSTER_SELECTOR));
}

export function umpPosterRoot(el) {
  if (!el) return null;
  if (el.matches?.(UMP_POSTER_SELECTOR)) return el;
  return el.closest?.(UMP_POSTER_SELECTOR) || null;
}

export function pmpPosterRoot(el) {
  if (!el) return null;
  if (el.matches?.(PMP_POSTER_SELECTOR)) return el;
  return el.closest?.(PMP_POSTER_SELECTOR) || null;
}

export function parsePosterSlug(poster) {
  const roots = [
    poster,
    poster.closest?.('.react-component[data-component-class="LazyPoster"]'),
    poster.closest?.('[data-item-slug], [data-film-slug], [data-item-link]'),
    poster.querySelector?.('[data-item-slug], [data-film-slug], [data-item-link]'),
    umpPosterRoot(poster),
    pmpPosterRoot(poster),
  ].filter(Boolean);

  for (const root of roots) {
    const slug =
      root.getAttribute?.('data-item-slug') ||
      root.getAttribute?.('data-film-slug') ||
      '';
    if (slug) return slug.trim().toLowerCase();

    const link =
      root.getAttribute?.('data-item-link') ||
      root.getAttribute?.('data-target-link') ||
      '';
    const fromLink = link.match(/\/film\/([^/?#]+)/i);
    if (fromLink) return fromLink[1].toLowerCase();
  }

  const anchor =
    poster.closest?.('a[href*="/film/"]') ||
    poster.querySelector?.('a[href*="/film/"]');
  const href = anchor?.getAttribute?.('href') || '';
  const match = href.match(/\/film\/([^/?#]+)/i);
  return match ? match[1].toLowerCase() : '';
}

export function parsePosterTitle(poster, slug) {
  const roots = [
    poster,
    poster.closest?.('.react-component[data-component-class="LazyPoster"]'),
    poster.querySelector?.('[data-item-name], [data-item-full-display-name]'),
    umpPosterRoot(poster),
    pmpPosterRoot(poster),
  ].filter(Boolean);

  for (const root of roots) {
    const name =
      root.getAttribute?.('data-item-full-display-name') ||
      root.getAttribute?.('data-item-name') ||
      root.getAttribute?.('title') ||
      '';
    if (name) return name.replace(/\s+\(\d{4}\)\s*$/, '').trim() || name.trim();
  }

  const img = poster.querySelector?.('img[alt]');
  if (img?.alt) {
    return img.alt.replace(/\s+\(\d{4}\)\s*$/, '').trim() || img.alt.trim();
  }
  return slug ? slug.replace(/-/g, ' ') : '';
}

export function parsePosterYear(poster) {
  const roots = [
    poster,
    poster.closest?.('.react-component[data-component-class="LazyPoster"]'),
    poster.querySelector?.('[data-item-name], [data-item-full-display-name]'),
    umpPosterRoot(poster),
    pmpPosterRoot(poster),
  ].filter(Boolean);
  for (const root of roots) {
    const name =
      root.getAttribute?.('data-item-full-display-name') ||
      root.getAttribute?.('data-item-name') ||
      root.getAttribute?.('title') ||
      '';
    const match = name.match(/\((\d{4})\)\s*$/);
    if (match) return Number(match[1]);
  }
  return null;
}

function pickFromSrcset(srcset) {
  const raw = String(srcset || '').trim();
  if (!raw) return '';
  let best = '';
  let bestW = -1;
  for (const part of raw.split(',')) {
    const bits = part.trim().split(/\s+/);
    const url = bits[0] || '';
    if (!url) continue;
    const descriptor = bits[1] || '';
    const widthMatch = descriptor.match(/^(\d+)w$/i);
    const width = widthMatch ? Number(widthMatch[1]) : 0;
    if (width >= bestW) {
      bestW = width;
      best = url;
    } else if (!best) {
      best = url;
    }
  }
  return best;
}

function isUsablePosterSrc(src) {
  const value = String(src || '').trim();
  if (!value) return false;
  if (/empty-poster/i.test(value)) return false;
  return true;
}

export function posterImgUrl(poster) {
  const roots = posterRoots(poster);
  for (const root of roots) {
    const img =
      root.querySelector?.('img.image') || root.querySelector?.('img');
    if (!img) continue;

    const candidates = [
      img.currentSrc,
      img.getAttribute?.('src'),
      img.getAttribute?.('data-src'),
      pickFromSrcset(img.getAttribute?.('srcset')),
      pickFromSrcset(img.getAttribute?.('data-srcset')),
    ];
    for (const candidate of candidates) {
      if (isUsablePosterSrc(candidate)) return String(candidate).trim();
    }
  }
  return '';
}

function readBoolAttr(el, name) {
  if (!el?.getAttribute) return null;
  const raw = el.getAttribute(name);
  if (raw == null) return null;
  const value = String(raw).trim().toLowerCase();
  if (value === 'true' || value === '1') return true;
  if (value === 'false' || value === '0') return false;
  return null;
}

function posterRoots(poster) {
  const lazy = poster.closest?.(
    '.react-component[data-component-class="LazyPoster"]',
  );
  const filmPoster =
    poster.matches?.('.poster.film-poster, .film-poster')
      ? poster
      : poster.querySelector?.('.poster.film-poster, .film-poster') ||
        poster.closest?.('.poster.film-poster, .film-poster');
  const ump = umpPosterRoot(poster);
  const pmp = pmpPosterRoot(poster);
  return [...new Set([poster, lazy, filmPoster, ump, pmp].filter(Boolean))];
}

function parsePosterLiked(root) {
  const likedAttr =
    readBoolAttr(root, 'data-liked') ?? readBoolAttr(root, 'data-is-liked');
  if (likedAttr != null) return likedAttr;

  if (
    root.querySelector?.(
      '.icon-liked, .like-link.icon-liked, .like-link.-on, .has-icon.icon-liked',
    )
  ) {
    return true;
  }

  // Only treat bare icon-like as "not liked" once member metadata is present.
  const metadataLoaded = Boolean(
    root.hasAttribute?.('data-watched') ||
      root.hasAttribute?.('data-in-watchlist') ||
      root.querySelector?.('[data-watched], [data-in-watchlist]'),
  );
  if (
    metadataLoaded &&
    root.querySelector?.(
      '.like-link.icon-like, .has-icon.icon-like, .like-link-target .like-link',
    )
  ) {
    return false;
  }
  return null;
}

function parsePosterWatched(root) {
  const watchedAttr = readBoolAttr(root, 'data-watched');
  if (watchedAttr != null) return watchedAttr;

  if (
    root.querySelector?.(
      '.icon-watched, .watch-link .icon-watched, .has-icon.icon-watched',
    )
  ) {
    return true;
  }
  return null;
}

function parsePosterWatchlist(root) {
  const attr = readBoolAttr(root, 'data-in-watchlist');
  if (attr != null) return attr;
  if (
    root.querySelector?.(
      '.icon-watchlist.-on, .watchlist-link.-on, .has-icon.icon-watchlist.-on',
    )
  ) {
    return true;
  }
  return null;
}

function parsePosterRating(root) {
  const rated = root.querySelector?.(
    '.rating[class*="rated-"], .poster-viewingdata .rating[class*="rated-"], [class*="rated-"]',
  );
  const className = rated?.className || '';
  const match = String(className).match(/\brated-(\d+)\b/);
  if (!match) return null;
  const half = Number(match[1]);
  if (!Number.isFinite(half) || half <= 0) return null;
  // Letterboxd poster ratings use 1–10 half-star steps → 0.5–5 stars.
  return Math.max(0.5, Math.min(5, half / 2));
}

/**
 * Instant user relationship hints from a list/grid poster card.
 * Used to paint mini-card status before / without a film-page fetch.
 */
export function parsePosterUserHints(poster) {
  const roots = posterRoots(poster);
  let watched = null;
  let liked = null;
  let inWatchlist = null;
  let rating = null;

  for (const root of roots) {
    if (watched == null) watched = parsePosterWatched(root);
    if (liked == null) liked = parsePosterLiked(root);
    if (inWatchlist == null) inWatchlist = parsePosterWatchlist(root);
    if (rating == null) rating = parsePosterRating(root);
  }

  if (
    watched == null &&
    liked == null &&
    inWatchlist == null &&
    rating == null
  ) {
    return null;
  }

  return { watched, liked, inWatchlist, rating };
}

export function clearPosterMark(poster) {
  if (!poster?.removeAttribute) return;
  poster.removeAttribute(MARK_ATTR);
  poster.removeAttribute(HOVER_ATTR);
  poster.removeAttribute(PRELOAD_ATTR);
}

export function isEligiblePoster(poster) {
  if (!poster || poster.nodeType !== 1) return false;
  const pmp = pmpPosterRoot(poster);
  if (poster.closest(FMP_SKIP) && !pmp) return false;
  const ump = umpPosterRoot(poster);
  // UMP/PMP thumbs live inside mini-cards; skip the page-poster ancestor list.
  if (!ump && !pmp && poster.closest(FILM_POSTER_SKIP_ANCESTOR)) return false;
  if (
    !poster.matches?.(POSTER_SELECTOR) &&
    !poster.classList?.contains('film-poster')
  ) {
    return false;
  }
  return Boolean(parsePosterSlug(poster));
}

export function markPoster(poster) {
  if (!isEligiblePoster(poster)) {
    clearPosterMark(poster);
    return null;
  }
  const slug = parsePosterSlug(poster);
  if (!slug) {
    clearPosterMark(poster);
    return null;
  }
  poster.setAttribute(MARK_ATTR, '1');
  return {
    poster,
    slug,
    title: parsePosterTitle(poster, slug),
    year: parsePosterYear(poster),
    posterHint: posterImgUrl(poster),
    userHint: parsePosterUserHints(poster),
  };
}

export function clearAllPosterMarks() {
  state.profileFetches.clear();
  state.userStateFetches.clear();
  document
    .querySelectorAll(`[${MARK_ATTR}], [${HOVER_ATTR}], [${PRELOAD_ATTR}]`)
    .forEach((el) => clearPosterMark(el));
}
