import { readCache, writeCache } from '../core/cache.js';
import {
  loadFilmPosterUrl,
  loadPersonBaseSummary,
  loadPersonPageHtml,
  parsePersonFilms,
  parsePersonPath,
} from './letterboxd-person.js';

const RECENT_LIMIT = 4;
const TOP_RATED_LIMIT = 4;

const inFlight = new Map();

export function personMiniCacheKey(personPath) {
  const parsed = parsePersonPath(personPath);
  const key = parsed
    ? `${parsed.role.toLowerCase()}:${parsed.slug.toLowerCase()}`
    : String(personPath || '')
        .trim()
        .toLowerCase();
  return `person:mini:v2:${key}`;
}

export function peekCachedPersonMiniProfile(personPath, cacheHours) {
  const parsed = parsePersonPath(personPath);
  if (!parsed) return null;
  const cached = readCache(
    personMiniCacheKey(parsed.path),
    Math.max(0, Number(cacheHours) || 0) * 60 * 60 * 1000,
  );
  if (!cached || typeof cached !== 'object') return null;
  if (!cached.path || !Array.isArray(cached.recent)) return null;
  return cached;
}

function dedupeFilms(films) {
  const out = [];
  const seen = new Set();
  for (const film of Array.isArray(films) ? films : []) {
    const slug = String(film?.slug || '')
      .trim()
      .toLowerCase();
    if (!slug || seen.has(slug)) continue;
    const year = Number(film.year);
    seen.add(slug);
    out.push({
      ...film,
      slug,
      year: Number.isFinite(year) && year > 0 ? Math.floor(year) : null,
    });
  }
  return out;
}

function byYearDesc(a, b) {
  const ay = a.film.year == null ? -Infinity : a.film.year;
  const by = b.film.year == null ? -Infinity : b.film.year;
  if (ay !== by) return by - ay;
  return a.index - b.index;
}

export function deriveRecentFilms(
  films,
  currentYear = new Date().getFullYear(),
  limit = RECENT_LIMIT,
) {
  const unique = dedupeFilms(films);
  const indexed = unique.map((film, index) => ({ film, index }));
  const released = indexed.filter(
    ({ film }) => film.year != null && film.year <= currentYear,
  );
  const withYear = indexed.filter(({ film }) => film.year != null);
  const pool = released.length ? released : withYear.length ? withYear : indexed;
  return pool
    .slice()
    .sort(byYearDesc)
    .slice(0, limit)
    .map(({ film }) => film);
}

async function resolveFilmPosters(films) {
  const bySlug = new Map();
  for (const film of films) {
    if (!film?.slug) continue;
    const existing = bySlug.get(film.slug);
    if (!existing) {
      bySlug.set(film.slug, {
        posterUrl: film.posterUrl || '',
        posterKey: film.posterKey || '',
      });
    } else {
      if (!existing.posterUrl && film.posterUrl) {
        existing.posterUrl = film.posterUrl;
      }
      if (!existing.posterKey && film.posterKey) {
        existing.posterKey = film.posterKey;
      }
    }
  }
  const entries = [...bySlug.entries()];
  await Promise.all(
    entries.map(async ([slug, entry]) => {
      if (!entry.posterUrl) {
        entry.posterUrl = await loadFilmPosterUrl(slug, entry.posterKey);
      }
    }),
  );
  const resolved = new Map(entries.map(([slug, entry]) => [slug, entry.posterUrl]));
  for (const film of films) {
    if (!film) continue;
    const url = resolved.get(film.slug);
    if (url) film.posterUrl = url;
    delete film.posterKey;
  }
}

function parseRatingPageFilms(html) {
  const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
  if (
    !doc.querySelector(
      'h1.contextual-title, .poster-grid, section.progress-panel, .contributor-image',
    )
  ) {
    throw new Error('Unexpected Letterboxd person rating page.');
  }
  return parsePersonFilms(doc, TOP_RATED_LIMIT);
}

export async function fetchPersonMiniProfile(
  personPath,
  cacheHours,
  { persistCache = true } = {},
) {
  const parsed = parsePersonPath(personPath);
  if (!parsed) return null;
  const path = parsed.path;

  if (persistCache) {
    const cached = peekCachedPersonMiniProfile(path, cacheHours);
    if (cached) return cached;
  }
  if (inFlight.has(path)) return inFlight.get(path);

  const task = (async () => {
    const base = await loadPersonBaseSummary(path);
    if (!base) return null;

    const recent = deriveRecentFilms(base.films);
    let topRated = null;
    try {
      const html = await loadPersonPageHtml(`${path}by/rating/`);
      topRated = parseRatingPageFilms(html);
    } catch (error) {
      console.warn('[Letterboxd Plus] Failed to load person rating order.', {
        person: path,
        error,
      });
      topRated = null;
    }

    await resolveFilmPosters([
      ...recent,
      ...(Array.isArray(topRated) ? topRated : []),
    ]);

    const profile = {
      path: base.path,
      role: base.role,
      slug: base.slug,
      name: base.name,
      portraitUrl: base.portraitUrl,
      bio: base.bio,
      watched: base.watched,
      totalFilms: base.totalFilms,
      recent,
      topRated,
    };
    if (persistCache && topRated !== null) {
      writeCache(personMiniCacheKey(path), profile);
    }
    return profile;
  })()
    .catch((error) => {
      console.warn('[Letterboxd Plus] Failed to load person mini-profile.', {
        person: path,
        error,
      });
      return null;
    })
    .finally(() => {
      inFlight.delete(path);
    });

  inFlight.set(path, task);
  return task;
}
