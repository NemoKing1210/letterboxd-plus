import { REQUEST_TIMEOUT_MS } from '../core/constants.js';

const MAX_CONCURRENT_REQUESTS = 3;
const ALLOWED_IMAGE_HOSTS = new Set(['a.ltrbxd.com', 'image.tmdb.org']);
const BIO_MAX = 180;
const BASE_CACHE_LIMIT = 40;
const POSTER_REQUEST_TIMEOUT_MS = 6_000;
const FILM_SLUG_RE = /^[a-z0-9-]+$/i;

/**
 * First path segments that are never Letterboxd person credit pages
 * (`/actor/{slug}/`, `/director/{slug}/`, `/writer/{slug}/`, …).
 * Do not reuse member-username reserved roots here: those intentionally
 * include credit types like `actor` / `writer` / `crew`.
 */
const NON_PERSON_ROOTS = new Set([
  'about',
  'activity',
  'api',
  'apps',
  'film',
  'films',
  'genre',
  'genres',
  'invite',
  'journal',
  'list',
  'lists',
  'members',
  'news',
  'pro',
  'reviews',
  'search',
  'settings',
  'sign-in',
  'sign-up',
  'stories',
  'studio',
  'studios',
  'tag',
  'tags',
  'theme',
  'themes',
  'user',
  'users',
  'welcome',
  'year',
  'years',
]);

const baseSummaryCache = new Map();
const inFlightRequests = new Map();
const requestQueue = [];
let activeRequestCount = 0;

function drainQueue() {
  while (
    activeRequestCount < MAX_CONCURRENT_REQUESTS &&
    requestQueue.length > 0
  ) {
    const { task, resolve, reject } = requestQueue.shift();
    activeRequestCount += 1;
    Promise.resolve()
      .then(task)
      .then(resolve, reject)
      .finally(() => {
        activeRequestCount -= 1;
        drainQueue();
      });
  }
}

function enqueue(task) {
  return new Promise((resolve, reject) => {
    requestQueue.push({ task, resolve, reject });
    drainQueue();
  });
}

export function parsePersonPath(value) {
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts.length !== 2) return null;
    const role = parts[0];
    const slug = parts[1];
    if (
      NON_PERSON_ROOTS.has(role.toLowerCase()) ||
      !/^[a-z0-9-]+$/i.test(role) ||
      !/^[a-z0-9-]+$/i.test(slug)
    ) {
      return null;
    }
    return { path: `/${role}/${slug}/`, role, slug };
  } catch {
    return null;
  }
}

function parseLoadablePath(value) {
  const raw = String(value || '').trim();
  if (raw.endsWith('by/rating/')) {
    const base = raw.slice(0, -'by/rating/'.length);
    const parsed = parsePersonPath(base);
    if (!parsed) return null;
    return { ...parsed, path: `${parsed.path}by/rating/` };
  }
  return parsePersonPath(raw);
}

async function requestSameOriginText(
  path,
  accept = 'text/html,application/xhtml+xml',
  timeoutMs = REQUEST_TIMEOUT_MS,
) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(new URL(path, window.location.origin).href, {
      cache: 'default',
      credentials: 'same-origin',
      headers: { Accept: accept },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Letterboxd returned HTTP ${response.status}.`);
    }
    return await response.text();
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function loadPersonPageHtml(path) {
  const parsed = parseLoadablePath(path);
  if (!parsed) {
    return Promise.reject(new Error('Invalid Letterboxd person URL.'));
  }
  return enqueue(() =>
    requestSameOriginText(parsed.path, 'text/html,application/xhtml+xml'),
  );
}

/**
 * Resolve a film poster URL from Letterboxd's lazy-poster JSON endpoint.
 * Raw person HTML only carries the empty-poster placeholder; the browser
 * hydrates real CDN URLs from this endpoint after boot.
 */
export function loadFilmPosterUrl(slug, posterKey = '') {
  const cleanSlug = String(slug || '')
    .trim()
    .toLowerCase();
  if (!FILM_SLUG_RE.test(cleanSlug)) return Promise.resolve('');
  const key = String(posterKey || '').trim();
  const query = key ? `?k=${encodeURIComponent(key)}` : '';
  const path = `/film/${encodeURIComponent(cleanSlug)}/poster/std/150/${query}`;
  return enqueue(() =>
    requestSameOriginText(path, 'application/json', POSTER_REQUEST_TIMEOUT_MS),
  )
    .then((text) => {
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        return '';
      }
      return allowedPosterUrl(data?.url) || allowedPosterUrl(data?.url2x) || '';
    })
    .catch(() => '');
}

function textOf(el) {
  return (el?.textContent || '').replace(/\s+/g, ' ').trim();
}

function truncateText(value, max) {
  const text = String(value || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return '';
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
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

function parsePortraitUrl(doc) {
  const rawUrl =
    doc.querySelector('.js-tmdb-person[data-image]')?.getAttribute('data-image') ||
    '';
  if (!rawUrl) return '';
  try {
    const url = new URL(rawUrl, window.location.origin);
    if (
      url.protocol !== 'https:' ||
      !ALLOWED_IMAGE_HOSTS.has(url.hostname.toLowerCase())
    ) {
      return '';
    }
    return url.href;
  } catch {
    return '';
  }
}

function parseName(doc, parsed, nameHint) {
  const heading = textOf(doc.querySelector('h1.contextual-title .name'));
  if (heading) return heading;
  const contributor = String(
    doc.querySelector('[data-contributor-name]')?.getAttribute('data-contributor-name') ||
      '',
  ).trim();
  if (contributor) return contributor;
  const hint = String(nameHint || '').trim();
  if (hint) return hint;
  return parsed.slug.replace(/-/g, ' ');
}

function parseBio(doc) {
  const root =
    doc.querySelector(
      '.sidebar .js-tmdb-bio:not(.condensed), .sidebar .js-tmdb-bio.condenseable',
    ) ||
    doc.querySelector('.sidebar .js-tmdb-bio') ||
    doc.querySelector('.bio');
  if (!root) return '';
  const paras = root.querySelectorAll('p');
  const chunks = [];
  if (paras.length) {
    for (const para of paras) {
      const clone = para.cloneNode(true);
      clone.querySelectorAll('.condense_control').forEach((el) => el.remove());
      const text = textOf(clone);
      if (text) chunks.push(text);
    }
  } else {
    const clone = root.cloneNode(true);
    clone.querySelectorAll('.condense_control').forEach((el) => el.remove());
    const text = textOf(clone);
    if (text) chunks.push(text);
  }
  return truncateText(chunks.join(' '), BIO_MAX);
}

function parseWatched(doc) {
  const panel = doc.querySelector(
    'section.progress-panel[data-count][data-total]',
  );
  if (!panel) return null;
  const count = Number(panel.getAttribute('data-count'));
  const total = Number(panel.getAttribute('data-total'));
  if (
    !Number.isFinite(count) ||
    !Number.isFinite(total) ||
    total <= 0 ||
    count < 0
  ) {
    return null;
  }
  const totalInt = Math.floor(total);
  return {
    count: Math.min(Math.floor(count), totalInt),
    total: totalInt,
  };
}

function isUsablePosterSrc(raw) {
  const value = String(raw || '').trim();
  if (!value || value.startsWith('data:')) return false;
  if (/empty-poster/i.test(value)) return false;
  return true;
}

function allowedPosterUrl(raw) {
  if (!isUsablePosterSrc(raw)) return '';
  try {
    const url = new URL(raw, window.location.origin);
    if (url.protocol !== 'https:') return '';
    if (!ALLOWED_IMAGE_HOSTS.has(url.hostname.toLowerCase())) return '';
    return url.href;
  } catch {
    return '';
  }
}

function parseFilmPosterUrl(root) {
  const img = root.querySelector('img.image') || root.querySelector('img');
  if (!img) return '';
  const candidates = [
    img.getAttribute('src'),
    pickFromSrcset(img.getAttribute('srcset')),
    img.getAttribute('data-src'),
    pickFromSrcset(img.getAttribute('data-srcset')),
  ];
  for (const candidate of candidates) {
    const url = allowedPosterUrl(candidate);
    if (url) return url;
  }
  return '';
}

function parseFilmPosterKey(root) {
  const rawPath = root.getAttribute('data-resolvable-poster-path') || '';
  if (rawPath) {
    try {
      const data = JSON.parse(rawPath);
      const key = String(data?.cacheBustingKey || '').trim();
      if (key) return key;
    } catch {
      /* ignore malformed poster metadata */
    }
  }
  return String(root.getAttribute('data-cache-busting-key') || '').trim();
}

function parseFilmLink(raw, slug) {
  const fallback = `/film/${encodeURIComponent(slug)}/`;
  try {
    const url = new URL(raw || fallback, window.location.origin);
    if (
      url.origin === window.location.origin &&
      /^\/film\/[^/]+\/?$/.test(url.pathname)
    ) {
      return url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
    }
  } catch {
    /* fall through */
  }
  return fallback;
}

export function parsePersonFilms(doc, limit = Infinity) {
  if (!doc) return [];
  const out = [];
  const seen = new Set();
  for (const item of doc.querySelectorAll('li.griditem')) {
    if (out.length >= limit) break;
    const root =
      item.querySelector(
        '.react-component[data-component-class="LazyPoster"][data-item-slug], [data-component-class="LazyPoster"][data-item-slug], [data-item-slug]',
      ) || null;
    if (!root) continue;
    const slug = String(root.getAttribute('data-item-slug') || '')
      .trim()
      .toLowerCase();
    if (!slug || seen.has(slug)) continue;
    const rawName =
      root.getAttribute('data-item-full-display-name') ||
      root.getAttribute('data-item-name') ||
      textOf(item.querySelector('.frame-title')) ||
      '';
    const yearMatch = rawName.match(/\((\d{4})\)\s*$/);
    const year = yearMatch ? Number(yearMatch[1]) : null;
    const title =
      String(rawName)
        .replace(/\s*\(\d{4}\)\s*$/, '')
        .replace(/\s+/g, ' ')
        .trim() || slug.replace(/-/g, ' ');
    const posterUrl = parseFilmPosterUrl(root);
    const link = parseFilmLink(
      root.getAttribute('data-item-link') ||
        root.getAttribute('data-target-link') ||
        '',
      slug,
    );
    seen.add(slug);
    out.push({
      slug,
      title,
      year,
      posterUrl,
      link,
      posterKey: parseFilmPosterKey(root),
    });
  }
  return out;
}

export function parsePersonBaseDoc(doc, personPath, nameHint = '') {
  if (!doc?.querySelector) return null;
  const parsed = parsePersonPath(personPath);
  if (!parsed) return null;
  if (
    !doc.querySelector(
      'h1.contextual-title, .poster-grid, .contributor-image, section.progress-panel, .sidebar .js-tmdb-bio',
    )
  ) {
    return null;
  }
  const films = parsePersonFilms(doc);
  const watched = parseWatched(doc);
  return {
    path: parsed.path,
    role: parsed.role,
    slug: parsed.slug,
    name: parseName(doc, parsed, nameHint),
    portraitUrl: parsePortraitUrl(doc),
    bio: parseBio(doc),
    watched,
    totalFilms: Math.max(watched?.total || 0, films.length),
    films,
  };
}

function rememberBaseSummary(path, summary) {
  if (baseSummaryCache.has(path)) baseSummaryCache.delete(path);
  baseSummaryCache.set(path, summary);
  while (baseSummaryCache.size > BASE_CACHE_LIMIT) {
    const oldest = baseSummaryCache.keys().next().value;
    baseSummaryCache.delete(oldest);
  }
}

export function peekPersonBaseSummary(personPath) {
  const parsed = parsePersonPath(personPath);
  if (!parsed) return null;
  return baseSummaryCache.get(parsed.path) || null;
}

export function loadPersonBaseSummary(value) {
  const parsed = parsePersonPath(value);
  if (!parsed) return Promise.resolve(null);
  const cached = baseSummaryCache.get(parsed.path);
  if (cached) {
    rememberBaseSummary(parsed.path, cached);
    return Promise.resolve(cached);
  }
  if (inFlightRequests.has(parsed.path)) {
    return inFlightRequests.get(parsed.path);
  }
  const task = (async () => {
    const html = await loadPersonPageHtml(parsed.path);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const summary = parsePersonBaseDoc(doc, parsed.path);
    if (!summary) return null;
    rememberBaseSummary(parsed.path, summary);
    return summary;
  })()
    .catch((error) => {
      console.warn('[Letterboxd Plus] Failed to load person page.', {
        person: parsed.path,
        error,
      });
      return null;
    })
    .finally(() => {
      inFlightRequests.delete(parsed.path);
    });
  inFlightRequests.set(parsed.path, task);
  return task;
}

export function getLetterboxdPersonPortrait(value) {
  const parsed = parsePersonPath(value);
  if (!parsed) {
    console.warn(
      '[Letterboxd Plus] Invalid person portrait request.',
      new Error('Invalid Letterboxd person URL.'),
    );
    return Promise.resolve(null);
  }
  return loadPersonBaseSummary(parsed.path).then(
    (summary) => summary?.portraitUrl || null,
  );
}
