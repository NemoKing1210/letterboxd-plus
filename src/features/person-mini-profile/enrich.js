import { parsePersonPath } from '../../api/letterboxd-person.js';
import {
  fetchPersonMiniProfile,
  peekCachedPersonMiniProfile,
} from '../../api/person-profile.js';
import { currentSettings, state } from './state.js';

export function ensurePersonFetch(personPath) {
  const parsed = parsePersonPath(personPath);
  if (!parsed) return Promise.resolve(null);
  const key = parsed.path;
  const settings = currentSettings();
  const persistCache = settings.cachePersonMiniProfile !== false;

  if (persistCache) {
    const cached = peekCachedPersonMiniProfile(key, settings.cacheHours);
    if (cached) return Promise.resolve(cached);
  }

  let pending = state.personFetches.get(key);
  if (pending) return pending;
  pending = fetchPersonMiniProfile(key, settings.cacheHours, {
    persistCache,
  }).finally(() => {
    state.personFetches.delete(key);
  });
  state.personFetches.set(key, pending);
  return pending;
}
