/**
 * Where each setting shows up on the live Letterboxd page, used by the settings
 * spotlight. Hovering or focusing a setting row highlights the real page block
 * it controls. When the setting currently hides that block, `force` is applied
 * through the live-preview pipeline for the duration of the peek and restored
 * when the pointer or focus leaves.
 *
 * Pages: `film` (film detail), `review` (standalone review + comments),
 * `posters` (any page with film posters), `users` (any page with member
 * links), and `any`. Injected nodes come before native fallbacks because
 * disabling a feature removes only our nodes — a native-only selector would
 * always look visible and the reveal branch would never run.
 */

/** Settings that never drive a page-level block of their own. */
export const NO_SPOTLIGHT = Object.freeze([
  'toastPosition',
  'cacheHours',
  'cacheFilmMiniProfile',
  'cacheUserMiniProfile',
  'cachePersonMiniProfile',
  'cacheRottenTomatoes',
  'cacheMetacritic',
  'cacheTranslations',
]);

const FILM = 'film';
const REVIEW = 'review';
const POSTERS = 'posters';
const USERS = 'users';
const ANY = 'any';

const FMP_TARGET = '[data-lbp-fmp="1"]';
const UMP_TARGET = '[data-lbp-ump="1"]';
const PERSON_CARD_TARGETS = [
  'a.lbp-cast-card',
  'a.lbp-crew-card',
  '#tab-panel-cast .lbp-cast-list--enhanced',
  '#tab-panel-crew .lbp-crew-list--enhanced',
];
const PERSON_CARD_FORCE = {
  showPersonMiniProfile: true,
  enhanceCast: true,
  enhanceCrew: true,
};
const TRANSLATE_BUTTONS = '.lbp-translate-btn';
const REVIEW_BUTTON =
  '.lbp-translate-btn[data-lbp-translate-kind="review"]';
const REVIEW_TARGETS = [
  REVIEW_BUTTON,
  '.lbp-translate-review-slot',
  'article.production-viewing',
  '.review-tile',
  'section.review.js-review',
];
const REVIEW_FORCE = {
  showTranslate: true,
  translateReviews: true,
  translateReviewsAuto: false,
};

export const SPOTLIGHT_TARGETS = Object.freeze({
  // General
  uiLocale: [
    {
      page: ANY,
      selectors: ['#lbp-nav-settings', '.site-header'],
    },
  ],

  // Film page: external ratings
  showRottenTomatoes: [
    {
      page: FILM,
      selectors: ['#lbp-rotten-tomatoes'],
      force: { showRottenTomatoes: true },
    },
  ],
  showAudienceScore: [
    {
      page: FILM,
      selectors: ['#lbp-rotten-tomatoes .lbp-rating__score--audience'],
      force: { showRottenTomatoes: true, showAudienceScore: true },
    },
  ],
  showMetacritic: [
    {
      page: FILM,
      selectors: ['#lbp-metacritic'],
      force: { showMetacritic: true },
    },
  ],
  showMetacriticUserScore: [
    {
      page: FILM,
      selectors: ['#lbp-metacritic .lbp-rating__score--user-score'],
      force: { showMetacritic: true, showMetacriticUserScore: true },
    },
  ],

  // Film page: cast and crew
  enhanceCast: [
    {
      page: FILM,
      selectors: [
        '#tab-panel-cast .cast-list.lbp-cast-list--enhanced',
        '#tab-cast',
      ],
      force: { enhanceCast: true },
    },
  ],
  enhanceCrew: [
    {
      page: FILM,
      selectors: [
        '#tab-panel-crew .text-sluglist.lbp-crew-list--enhanced',
        '#tab-crew',
      ],
      force: { enhanceCrew: true },
    },
  ],

  // Cast & crew mini-cards (person page)
  showPersonMiniProfile: [
    {
      page: FILM,
      selectors: PERSON_CARD_TARGETS,
      force: PERSON_CARD_FORCE,
    },
  ],
  pmpShowBio: [
    {
      page: FILM,
      selectors: PERSON_CARD_TARGETS,
      force: PERSON_CARD_FORCE,
    },
  ],
  pmpShowProgress: [
    {
      page: FILM,
      selectors: PERSON_CARD_TARGETS,
      force: PERSON_CARD_FORCE,
    },
  ],
  pmpShowRecent: [
    {
      page: FILM,
      selectors: PERSON_CARD_TARGETS,
      force: PERSON_CARD_FORCE,
    },
  ],
  pmpShowBest: [
    {
      page: FILM,
      selectors: PERSON_CARD_TARGETS,
      force: PERSON_CARD_FORCE,
    },
  ],

  // Film mini-profile / posters
  showFilmMiniProfile: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
  ],
  preloadFilmMiniProfile: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
  ],
  fmpOpenMode: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
    {
      page: USERS,
      selectors: [UMP_TARGET],
      force: { showUserMiniProfile: true },
    },
    {
      page: FILM,
      selectors: PERSON_CARD_TARGETS,
      force: PERSON_CARD_FORCE,
    },
  ],
  fmpShowCommunityRating: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
  ],
  fmpShowUserStatus: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
  ],
  fmpShowCast: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
  ],
  fmpShowDirectors: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
  ],
  fmpShowGenres: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
  ],
  fmpShowTagline: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
  ],
  fmpShowRuntime: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
  ],
  fmpShowDescription: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
  ],
  fmpShowStats: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
  ],
  fmpShowLevels: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
  ],
  fmpShowExternalScores: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
  ],
  fmpShowQuickLinks: [
    {
      page: POSTERS,
      selectors: [FMP_TARGET],
      force: { showFilmMiniProfile: true },
    },
  ],

  // User mini-profile / member links
  showUserMiniProfile: [
    {
      page: USERS,
      selectors: [UMP_TARGET],
      force: { showUserMiniProfile: true },
    },
  ],
  preloadUserMiniProfile: [
    {
      page: USERS,
      selectors: [UMP_TARGET],
      force: { showUserMiniProfile: true },
    },
  ],
  umpShowBio: [
    {
      page: USERS,
      selectors: [UMP_TARGET],
      force: { showUserMiniProfile: true },
    },
  ],
  umpShowStats: [
    {
      page: USERS,
      selectors: [UMP_TARGET],
      force: { showUserMiniProfile: true },
    },
  ],
  umpShowLocation: [
    {
      page: USERS,
      selectors: [UMP_TARGET],
      force: { showUserMiniProfile: true },
    },
  ],
  umpShowFavorites: [
    {
      page: USERS,
      selectors: [UMP_TARGET],
      force: { showUserMiniProfile: true },
    },
  ],
  umpShowRecent: [
    {
      page: USERS,
      selectors: [UMP_TARGET],
      force: { showUserMiniProfile: true },
    },
  ],
  umpShowLevels: [
    {
      page: USERS,
      selectors: [UMP_TARGET],
      force: { showUserMiniProfile: true },
    },
  ],

  // Translation controls
  showTranslate: [
    {
      page: ANY,
      selectors: [
        TRANSLATE_BUTTONS,
        '.lbp-translate-result',
        '.lbp-translate-desc-slot',
        '.lbp-translate-review-slot',
        '.lbp-translate-comment-slot',
      ],
      force: {
        showTranslate: true,
        translateReviewsAuto: false,
      },
    },
  ],
  translateDescription: [
    {
      page: ANY,
      selectors: [
        '.lbp-translate-btn[data-lbp-translate-kind="desc"]',
        '.lbp-translate-desc-slot',
      ],
      force: {
        showTranslate: true,
        translateDescription: true,
        translateReviewsAuto: false,
      },
    },
  ],
  translateReviews: [
    {
      page: ANY,
      selectors: REVIEW_TARGETS,
      force: REVIEW_FORCE,
    },
  ],
  translateReviewsAuto: [
    {
      page: ANY,
      selectors: REVIEW_TARGETS,
      force: REVIEW_FORCE,
    },
  ],
  translateComments: [
    {
      page: REVIEW,
      selectors: [
        '.lbp-translate-btn[data-lbp-translate-kind="comment"]',
        '.lbp-translate-comment-slot',
        '#comments ul.comment-list li.comment',
      ],
      force: {
        showTranslate: true,
        translateComments: true,
        translateReviewsAuto: false,
      },
    },
  ],
  translateTargetLocale: [
    {
      page: ANY,
      selectors: [
        '.lbp-translate-result',
        TRANSLATE_BUTTONS,
        '.lbp-translate-desc-slot',
        '.lbp-translate-review-slot',
        '.lbp-translate-comment-slot',
      ],
      force: {
        showTranslate: true,
        translateReviewsAuto: false,
      },
    },
  ],
  translateDisplayMode: [
    {
      page: ANY,
      selectors: [
        '.lbp-translate-result',
        TRANSLATE_BUTTONS,
        '.lbp-translate-desc-slot',
        '.lbp-translate-review-slot',
        '.lbp-translate-comment-slot',
      ],
      force: {
        showTranslate: true,
        translateReviewsAuto: false,
      },
    },
  ],
});

function matchesPage(setPage, pages) {
  if (setPage === ANY) return true;
  if (Array.isArray(pages)) return pages.includes(setPage);
  if (pages instanceof Set) return pages.has(setPage);
  return setPage === pages;
}

function matchingSets(key, pages, preferPage) {
  const sets = SPOTLIGHT_TARGETS[key];
  if (!Array.isArray(sets)) return [];
  const matching = sets.filter((set) => matchesPage(set.page, pages));
  if (!preferPage) return matching;
  // A shared key (e.g. open mode) can drive different blocks per tab. When the
  // caller knows which context the row belongs to, keep only that context.
  const preferred = matching.filter((set) => set.page === preferPage);
  return preferred.length ? preferred : matching;
}

/** Unique selector list for a key on the current page context(s), in priority order. */
export function targetsFor(key, pages, preferPage = '') {
  const out = [];
  for (const set of matchingSets(key, pages, preferPage)) {
    for (const selector of set.selectors || []) {
      if (!out.includes(selector)) out.push(selector);
    }
  }
  return out;
}

/** Merged reveal override for a key on the current page context(s), or null. */
export function forceFor(key, pages, preferPage = '') {
  const out = {};
  let any = false;
  for (const set of matchingSets(key, pages, preferPage)) {
    for (const [name, value] of Object.entries(set.force || {})) {
      out[name] = value;
      any = true;
    }
  }
  return any ? out : null;
}

/** Whether hovering this key can spotlight anything on the current page. */
export function isSpotlightSetting(key, pages, preferPage = '') {
  return targetsFor(key, pages, preferPage).length > 0;
}
