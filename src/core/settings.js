import { GM_getValue, GM_setValue } from '$';
import {
  CACHE_HOURS_MAX,
  DEFAULT_SETTINGS,
  FMP_OPEN_MODES,
  SETTINGS_KEY,
  TOAST_POSITIONS,
  TRANSLATE_DISPLAY_MODES,
} from './constants.js';
import { SUPPORTED_LOCALES } from '../i18n/meta.js';

function normalizeSettings(value) {
  const raw = value && typeof value === 'object' ? value : {};
  const cacheHours = Number(raw.cacheHours);
  const uiLocale =
    raw.uiLocale === 'auto' || SUPPORTED_LOCALES.includes(raw.uiLocale)
      ? raw.uiLocale
      : DEFAULT_SETTINGS.uiLocale;
  const toastPosition = TOAST_POSITIONS.includes(raw.toastPosition)
    ? raw.toastPosition
    : DEFAULT_SETTINGS.toastPosition;
  const fmpOpenMode = FMP_OPEN_MODES.includes(raw.fmpOpenMode)
    ? raw.fmpOpenMode
    : DEFAULT_SETTINGS.fmpOpenMode;
  const translateTargetLocale =
    raw.translateTargetLocale === 'auto' ||
    SUPPORTED_LOCALES.includes(raw.translateTargetLocale)
      ? raw.translateTargetLocale
      : DEFAULT_SETTINGS.translateTargetLocale;
  const translateDisplayMode = TRANSLATE_DISPLAY_MODES.includes(
    raw.translateDisplayMode,
  )
    ? raw.translateDisplayMode
    : DEFAULT_SETTINGS.translateDisplayMode;

  return {
    uiLocale,
    toastPosition,
    showRottenTomatoes: raw.showRottenTomatoes !== false,
    showAudienceScore: raw.showAudienceScore !== false,
    showMetacritic: raw.showMetacritic !== false,
    showMetacriticUserScore: raw.showMetacriticUserScore !== false,
    enhanceCast: raw.enhanceCast !== false,
    enhanceCrew: raw.enhanceCrew !== false,
    showFilmMiniProfile: raw.showFilmMiniProfile !== false,
    fmpOpenMode,
    preloadFilmMiniProfile: raw.preloadFilmMiniProfile === true,
    fmpShowCommunityRating: raw.fmpShowCommunityRating !== false,
    fmpShowUserStatus: raw.fmpShowUserStatus !== false,
    fmpShowCast: raw.fmpShowCast !== false,
    fmpShowDirectors: raw.fmpShowDirectors !== false,
    fmpShowGenres: raw.fmpShowGenres !== false,
    fmpShowTagline: raw.fmpShowTagline !== false,
    fmpShowRuntime: raw.fmpShowRuntime !== false,
    fmpShowDescription: raw.fmpShowDescription !== false,
    fmpShowStats: raw.fmpShowStats !== false,
    fmpShowLevels: raw.fmpShowLevels !== false,
    fmpShowExternalScores: raw.fmpShowExternalScores !== false,
    fmpShowQuickLinks: raw.fmpShowQuickLinks !== false,
    showUserMiniProfile: raw.showUserMiniProfile !== false,
    preloadUserMiniProfile: raw.preloadUserMiniProfile === true,
    showPersonMiniProfile: raw.showPersonMiniProfile !== false,
    pmpShowBio: raw.pmpShowBio !== false,
    pmpShowProgress: raw.pmpShowProgress !== false,
    pmpShowRecent: raw.pmpShowRecent !== false,
    pmpShowBest: raw.pmpShowBest !== false,
    umpShowBio: raw.umpShowBio !== false,
    umpShowStats: raw.umpShowStats !== false,
    umpShowLocation: raw.umpShowLocation !== false,
    umpShowFavorites: raw.umpShowFavorites !== false,
    umpShowRecent: raw.umpShowRecent !== false,
    umpShowLevels: raw.umpShowLevels !== false,
    showTranslate: raw.showTranslate !== false,
    translateTargetLocale,
    translateDisplayMode,
    translateDescription: raw.translateDescription !== false,
    translateReviews: raw.translateReviews !== false,
    translateReviewsAuto: raw.translateReviewsAuto === true,
    translateComments: raw.translateComments !== false,
    cacheHours: Number.isFinite(cacheHours)
      ? Math.max(0, Math.min(CACHE_HOURS_MAX, cacheHours))
      : DEFAULT_SETTINGS.cacheHours,
    cacheFilmMiniProfile: raw.cacheFilmMiniProfile !== false,
    cacheUserMiniProfile: raw.cacheUserMiniProfile !== false,
    cachePersonMiniProfile: raw.cachePersonMiniProfile !== false,
    cacheRottenTomatoes: raw.cacheRottenTomatoes !== false,
    cacheMetacritic: raw.cacheMetacritic !== false,
    cacheTranslations: raw.cacheTranslations !== false,
  };
}

let previewOverride = null;

function readStoredSettings() {
  try {
    return normalizeSettings(GM_getValue(SETTINGS_KEY, DEFAULT_SETTINGS));
  } catch (error) {
    console.warn('[Letterboxd Plus] Failed to load settings.', error);
    return normalizeSettings(DEFAULT_SETTINGS);
  }
}

export function loadStoredSettings() {
  return readStoredSettings();
}

export function loadSettings() {
  if (previewOverride) return { ...previewOverride };
  return readStoredSettings();
}

/**
 * Apply a settings draft to the live page without persisting it.
 * Passing a falsy value clears the preview and returns to stored settings.
 */
export function previewSettings(value) {
  previewOverride = value ? normalizeSettings(value) : null;
  return previewOverride ? { ...previewOverride } : null;
}

export function clearPreviewSettings() {
  previewOverride = null;
}

export function saveSettings(value) {
  previewOverride = null;
  const settings = normalizeSettings(value);
  GM_setValue(SETTINGS_KEY, settings);
  return settings;
}

export function resetSettings() {
  previewOverride = null;
  return saveSettings({ ...DEFAULT_SETTINGS });
}
