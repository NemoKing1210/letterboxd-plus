import {
  CACHE_HOURS_MAX,
  FMP_OPEN_MODES,
  TOAST_POSITIONS,
  TRANSLATE_DISPLAY_MODES,
} from '../../core/constants.js';
import {
  LOCALE_FLAGS,
  LOCALE_NATIVE_NAMES,
  SUPPORTED_LOCALES,
  t,
} from '../../i18n/index.js';
import {
  aboutHtml,
  cacheEntitiesHtml,
  cacheMeterHtml,
  fieldHtml,
  groupHtml,
  listHtml,
  sectionHtml,
  stackListHtml,
  switchHtml,
} from './html.js';
import {
  FMP_OPEN_MODE_I18N,
  TOAST_POSITION_I18N,
  previewFilmCardHtml,
  previewFilmPageHtml,
  previewGeneralHtml,
  previewPersonCardHtml,
  previewTranslateHtml,
  previewUserCardHtml,
} from './previews.js';
import { TABS } from './tabs.js';

export const TRANSLATE_MODE_I18N = Object.freeze({
  replace: 'translateModeReplace',
  below: 'translateModeBelow',
});

function optionsHtml(items, selected) {
  return items
    .map(
      ([value, label]) =>
        `<option value="${value}"${selected === value ? ' selected' : ''}>${label}</option>`,
    )
    .join('');
}

function localeOptionsHtml(selected) {
  return SUPPORTED_LOCALES.map(
    (locale) =>
      `<option value="${locale}"${selected === locale ? ' selected' : ''}>${LOCALE_FLAGS[locale]} ${LOCALE_NATIVE_NAMES[locale]}</option>`,
  ).join('');
}

function panel(id, content) {
  return `
    <section
      class="lbp-settings__panel"
      id="lbp-panel-${id}"
      data-panel="${id}"
      role="region"
      aria-labelledby="lbp-tab-${id}"
      tabindex="-1"
      hidden
    >
      ${content}
    </section>
  `;
}

function generalPanel(draft) {
  return panel(
    'general',
    `${previewGeneralHtml(draft)}
    ${groupHtml(
      'generalGroupLanguage',
      'generalGroupLanguageHint',
      listHtml(
        fieldHtml(
          'lbp-ui-locale',
          t('uiLanguage'),
          t('uiLanguageHint'),
          `<select id="lbp-ui-locale">
            <option value="auto"${draft.uiLocale === 'auto' ? ' selected' : ''}>🌐 ${t('uiLanguageAuto')}</option>
            ${localeOptionsHtml(draft.uiLocale)}
          </select>`,
          'uiLocale',
        ),
      ),
    )}
    ${groupHtml(
      'generalGroupNotifications',
      'generalGroupNotificationsHint',
      listHtml(
        fieldHtml(
          'lbp-toast-position',
          t('toastPosition'),
          t('toastPositionHint'),
          `<select id="lbp-toast-position">${optionsHtml(
            TOAST_POSITIONS.map((position) => [
              position,
              t(TOAST_POSITION_I18N[position]),
            ]),
            draft.toastPosition,
          )}</select>`,
          'toastPosition',
        ),
      ),
    )}`,
  );
}

function filmPanel(draft) {
  const openModeOptions = optionsHtml(
    FMP_OPEN_MODES.map((mode) => [mode, t(FMP_OPEN_MODE_I18N[mode])]),
    draft.fmpOpenMode,
  );
  return panel(
    'film',
    `${sectionHtml(
      'filmSectionPage',
      previewFilmPageHtml(draft),
      groupHtml(
        'filmGroupScores',
        'filmGroupScoresHint',
        listHtml(
          switchHtml(
            'showRottenTomatoes',
            draft.showRottenTomatoes,
            t('rottenTomatoes'),
            t('rottenTomatoesHint'),
          ),
          switchHtml(
            'showAudienceScore',
            draft.showAudienceScore,
            t('popcornmeter'),
            t('popcornmeterHint'),
          ),
          switchHtml(
            'showMetacritic',
            draft.showMetacritic,
            t('metacritic'),
            t('metacriticHint'),
          ),
          switchHtml(
            'showMetacriticUserScore',
            draft.showMetacriticUserScore,
            t('metacriticUserScore'),
            t('metacriticUserScoreHint'),
          ),
        ),
      ),
      groupHtml(
        'filmGroupCast',
        'filmGroupCastHint',
        listHtml(
          switchHtml(
            'enhanceCast',
            draft.enhanceCast,
            t('enhancedCast'),
            t('enhancedCastHint'),
          ),
          switchHtml(
            'enhanceCrew',
            draft.enhanceCrew,
            t('enhancedCrew'),
            t('enhancedCrewHint'),
          ),
        ),
      ),
    )}
    ${sectionHtml(
      'filmSectionCard',
      previewFilmCardHtml(draft),
      groupHtml(
        'cardGroupBehavior',
        'cardGroupBehaviorHint',
        listHtml(
          switchHtml(
            'showFilmMiniProfile',
            draft.showFilmMiniProfile,
            t('showFilmMiniProfile'),
            t('showFilmMiniProfileHint'),
          ),
          fieldHtml(
            'lbp-fmp-open-mode',
            t('fmpOpenMode'),
            t('fmpOpenModeHint'),
            `<select id="lbp-fmp-open-mode" class="lbp-mini-card-open-mode">${openModeOptions}</select>`,
            'fmpOpenMode',
          ),
          switchHtml(
            'preloadFilmMiniProfile',
            draft.preloadFilmMiniProfile,
            t('preloadFilmMiniProfile'),
            t('preloadFilmMiniProfileHint'),
          ),
        ),
      ),
      groupHtml(
        'cardGroupContent',
        'cardGroupContentHint',
        listHtml(
          switchHtml(
            'fmpShowCommunityRating',
            draft.fmpShowCommunityRating,
            t('fmpShowCommunityRating'),
            t('fmpShowCommunityRatingHint'),
          ),
          switchHtml(
            'fmpShowUserStatus',
            draft.fmpShowUserStatus,
            t('fmpShowUserStatus'),
            t('fmpShowUserStatusHint'),
          ),
          switchHtml(
            'fmpShowCast',
            draft.fmpShowCast,
            t('fmpShowCast'),
            t('fmpShowCastHint'),
          ),
          switchHtml(
            'fmpShowDirectors',
            draft.fmpShowDirectors,
            t('fmpShowDirectors'),
            t('fmpShowDirectorsHint'),
          ),
          switchHtml(
            'fmpShowGenres',
            draft.fmpShowGenres,
            t('fmpShowGenres'),
            t('fmpShowGenresHint'),
          ),
          switchHtml(
            'fmpShowTagline',
            draft.fmpShowTagline,
            t('fmpShowTagline'),
            t('fmpShowTaglineHint'),
          ),
          switchHtml(
            'fmpShowRuntime',
            draft.fmpShowRuntime,
            t('fmpShowRuntime'),
            t('fmpShowRuntimeHint'),
          ),
          switchHtml(
            'fmpShowDescription',
            draft.fmpShowDescription,
            t('fmpShowDescription'),
            t('fmpShowDescriptionHint'),
          ),
          switchHtml(
            'fmpShowStats',
            draft.fmpShowStats,
            t('fmpShowStats'),
            t('fmpShowStatsHint'),
          ),
          switchHtml(
            'fmpShowLevels',
            draft.fmpShowLevels,
            t('fmpShowLevels'),
            t('fmpShowLevelsHint'),
          ),
        ),
      ),
      groupHtml(
        'cardGroupExtras',
        'cardGroupExtrasHint',
        listHtml(
          switchHtml(
            'fmpShowExternalScores',
            draft.fmpShowExternalScores,
            t('fmpShowExternalScores'),
            t('fmpShowExternalScoresHint'),
          ),
          switchHtml(
            'fmpShowQuickLinks',
            draft.fmpShowQuickLinks,
            t('fmpShowQuickLinks'),
            t('fmpShowQuickLinksHint'),
          ),
        ),
      ),
    )}
    ${sectionHtml(
      'filmSectionPersonCard',
      previewPersonCardHtml(draft),
      groupHtml(
        'personCardGroupBehavior',
        'personCardGroupBehaviorHint',
        listHtml(
          switchHtml(
            'showPersonMiniProfile',
            draft.showPersonMiniProfile,
            t('showPersonMiniProfile'),
            t('showPersonMiniProfileHint'),
          ),
        ),
      ),
      groupHtml(
        'personCardGroupContent',
        'personCardGroupContentHint',
        listHtml(
          switchHtml(
            'pmpShowBio',
            draft.pmpShowBio,
            t('pmpShowBio'),
            t('pmpShowBioHint'),
          ),
          switchHtml(
            'pmpShowProgress',
            draft.pmpShowProgress,
            t('pmpShowProgress'),
            t('pmpShowProgressHint'),
          ),
          switchHtml(
            'pmpShowRecent',
            draft.pmpShowRecent,
            t('pmpShowRecent'),
            t('pmpShowRecentHint'),
          ),
          switchHtml(
            'pmpShowBest',
            draft.pmpShowBest,
            t('pmpShowBest'),
            t('pmpShowBestHint'),
          ),
        ),
      ),
    )}`,
  );
}

function userCardPanel(draft) {
  const openModeOptions = optionsHtml(
    FMP_OPEN_MODES.map((mode) => [mode, t(FMP_OPEN_MODE_I18N[mode])]),
    draft.fmpOpenMode,
  );
  return panel(
    'user-card',
    `${previewUserCardHtml(draft)}
    ${groupHtml(
      'userCardGroupBehavior',
      'userCardGroupBehaviorHint',
      listHtml(
        switchHtml(
          'showUserMiniProfile',
          draft.showUserMiniProfile,
          t('showUserMiniProfile'),
          t('showUserMiniProfileHint'),
        ),
        fieldHtml(
          'lbp-ump-open-mode',
          t('fmpOpenMode'),
          t('fmpOpenModeHint'),
          `<select id="lbp-ump-open-mode" class="lbp-mini-card-open-mode">${openModeOptions}</select>`,
          'fmpOpenMode',
        ),
        switchHtml(
          'preloadUserMiniProfile',
          draft.preloadUserMiniProfile,
          t('preloadUserMiniProfile'),
          t('preloadUserMiniProfileHint'),
        ),
      ),
    )}
    ${groupHtml(
      'userCardGroupContent',
      'userCardGroupContentHint',
      listHtml(
        switchHtml(
          'umpShowBio',
          draft.umpShowBio,
          t('umpShowBio'),
          t('umpShowBioHint'),
        ),
        switchHtml(
          'umpShowStats',
          draft.umpShowStats,
          t('umpShowStats'),
          t('umpShowStatsHint'),
        ),
        switchHtml(
          'umpShowLevels',
          draft.umpShowLevels,
          t('umpShowLevels'),
          t('umpShowLevelsHint'),
        ),
        switchHtml(
          'umpShowLocation',
          draft.umpShowLocation,
          t('umpShowLocation'),
          t('umpShowLocationHint'),
        ),
        switchHtml(
          'umpShowFavorites',
          draft.umpShowFavorites,
          t('umpShowFavorites'),
          t('umpShowFavoritesHint'),
        ),
        switchHtml(
          'umpShowRecent',
          draft.umpShowRecent,
          t('umpShowRecent'),
          t('umpShowRecentHint'),
        ),
      ),
    )}`,
  );
}

function translatePanel(draft) {
  return panel(
    'translate',
    `${previewTranslateHtml(draft)}
    ${groupHtml(
      'translateGroupMain',
      'translateGroupMainHint',
      listHtml(
        switchHtml(
          'showTranslate',
          draft.showTranslate,
          t('showTranslate'),
          t('showTranslateHint'),
        ),
        fieldHtml(
          'lbp-translate-locale',
          t('translateTargetLocale'),
          t('translateTargetLocaleHint'),
          `<select id="lbp-translate-locale">
            <option value="auto"${draft.translateTargetLocale === 'auto' ? ' selected' : ''}>🌐 ${t('translateAsUi')}</option>
            ${localeOptionsHtml(draft.translateTargetLocale)}
          </select>`,
          'translateTargetLocale',
        ),
        fieldHtml(
          'lbp-translate-mode',
          t('translateDisplayMode'),
          t('translateDisplayModeHint'),
          `<select id="lbp-translate-mode">${optionsHtml(
            TRANSLATE_DISPLAY_MODES.map((mode) => [
              mode,
              t(TRANSLATE_MODE_I18N[mode]),
            ]),
            draft.translateDisplayMode,
          )}</select>`,
          'translateDisplayMode',
        ),
      ),
    )}
    ${groupHtml(
      'translateGroupTargets',
      'translateGroupTargetsHint',
      listHtml(
        switchHtml(
          'translateDescription',
          draft.translateDescription,
          t('translateDescription'),
          t('translateDescriptionHint'),
        ),
        switchHtml(
          'translateReviews',
          draft.translateReviews,
          t('translateReviews'),
          t('translateReviewsHint'),
        ),
        switchHtml(
          'translateReviewsAuto',
          draft.translateReviewsAuto,
          t('translateReviewsAuto'),
          t('translateReviewsAutoHint'),
        ),
        switchHtml(
          'translateComments',
          draft.translateComments,
          t('translateComments'),
          t('translateCommentsHint'),
        ),
      ),
    )}`,
  );
}

function cachePanel(draft, cacheTyped) {
  return panel(
    'cache',
    `${groupHtml(
      'cacheGroupUsage',
      'cacheDescription',
      stackListHtml(cacheMeterHtml(cacheTyped)),
    )}
    ${groupHtml(
      'cacheGroupDuration',
      null,
      listHtml(
        fieldHtml(
          'lbp-cache-hours',
          t('cacheDuration'),
          t('cacheHint'),
          `<span class="lbp-field__input">
            <input id="lbp-cache-hours" type="number" min="0" max="${CACHE_HOURS_MAX}" value="${draft.cacheHours}">
            <span>${t('hours')}</span>
          </span>`,
          'cacheHours',
        ),
      ),
    )}
    ${groupHtml(
      'cacheGroupSources',
      'cacheGroupSourcesHint',
      cacheEntitiesHtml(draft, cacheTyped),
    )}
    ${groupHtml(
      'cacheGroupClear',
      null,
      stackListHtml(`
        <div class="lbp-cache-actions">
          <button type="button" class="lbp-cache-actions__clear" data-clear-cache>${t('clearCache')}</button>
          <span>${t('cacheClearHint')}</span>
        </div>
        <p class="lbp-cache-status" data-cache-status aria-live="polite"></p>
      `),
    )}`,
  );
}

function aboutPanel() {
  return panel('about', aboutHtml());
}

/**
 * Render all settings panels as HTML. Callers rebuild this after a locale
 * switch or a reset so localized labels and controls reflect the draft.
 */
export function panelsHtml(draft, cacheTyped) {
  const renderers = {
    general: () => generalPanel(draft),
    film: () => filmPanel(draft),
    'user-card': () => userCardPanel(draft),
    translate: () => translatePanel(draft),
    cache: () => cachePanel(draft, cacheTyped),
    about: () => aboutPanel(),
  };
  return TABS.map((tab) => renderers[tab.id]()).join('');
}
