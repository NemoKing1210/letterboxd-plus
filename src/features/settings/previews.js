import './previews.css';
import {
  formatNumber,
  getActiveLocale,
  LOCALE_FLAGS,
  LOCALE_NATIVE_NAMES,
  SUPPORTED_LOCALES,
  t,
} from '../../i18n/index.js';
import { escapeAttr, escapeHtml } from '../../utils/html.js';

export const TOAST_POSITION_I18N = Object.freeze({
  'top-right': 'toastPositionTopRight',
  'top-left': 'toastPositionTopLeft',
  'top-center': 'toastPositionTopCenter',
  'bottom-right': 'toastPositionBottomRight',
  'bottom-left': 'toastPositionBottomLeft',
  'bottom-center': 'toastPositionBottomCenter',
});

export const FMP_OPEN_MODE_I18N = Object.freeze({
  hover: 'fmpOpenModeHover',
  contextmenu: 'fmpOpenModeContextMenu',
});

const SAMPLE_ORIGINAL =
  'A legendary concierge at a famous European hotel between the wars and his most trusted lobby boy become embroiled in the theft of a priceless painting and the battle for an enormous family fortune.';

const SAMPLE_REVIEW =
  "Wes Anderson's most charming puzzle box: a caper, a caprice and a quiet elegy for a vanished world.";

const SAMPLE_COMMENT = 'A delightful watch — every frame looks like a storybook plate.';

const SAMPLE_TRANSLATIONS = Object.freeze({
  en: SAMPLE_ORIGINAL,
  ru: 'Легендарный консьерж знаменитого европейского отеля межвоенных лет и его самый доверенный посыльный оказываются втянуты в кражу бесценной картины и борьбу за огромное семейное состояние.',
  es: 'Un legendario conserje de un famoso hotel europeo de entreguerras y su botones más fiel se ven envueltos en el robo de una pintura invaluable y en la batalla por una enorme fortuna familiar.',
  'pt-BR':
    'Um lendário concierge de um famoso hotel europeu do período entre guerras e seu mensageiro mais fiel se veem envolvidos no roubo de uma pintura inestimável e na disputa por uma enorme fortuna familiar.',
  de: 'Ein legendärer Concierge in einem berühmten europäischen Hotel der Zwischenkriegszeit und sein treuester Laufjunge werden in den Diebstahl eines unbezahlbaren Gemäldes und den Kampf um ein riesiges Familienvermögen verwickelt.',
  fr: 'Un concierge légendaire d’un célèbre hôtel européen de l’entre-deux-guerres et son groom le plus fidèle se retrouvent mêlés au vol d’un tableau inestimable et à la lutte pour une immense fortune familiale.',
  'zh-CN':
    '两次世界大战之间，一家著名欧洲酒店的传奇礼宾员和他最信任的门童卷入了一幅无价画作的失窃案，以及一场争夺巨额家族财富的斗争。',
});

function resolveUiLocale(draft) {
  if (draft.uiLocale && draft.uiLocale !== 'auto') {
    return SUPPORTED_LOCALES.includes(draft.uiLocale)
      ? draft.uiLocale
      : 'en';
  }
  return getActiveLocale();
}

function resolveTranslateTarget(draft) {
  const pref = draft.translateTargetLocale || 'auto';
  if (pref !== 'auto' && SUPPORTED_LOCALES.includes(pref)) return pref;
  return resolveUiLocale(draft);
}

function localeLabel(locale) {
  const flag = LOCALE_FLAGS[locale] || '';
  const name = LOCALE_NATIVE_NAMES[locale] || locale;
  return `${flag} ${name}`.trim();
}

function previewHead(metaHtml = '') {
  return `
    <header class="lbp-preview__head">
      <span class="lbp-preview__eyebrow">
        <span class="lbp-preview__live-dot" aria-hidden="true"></span>${escapeHtml(t('previewLive'))}
      </span>
      <span class="lbp-preview__meta">${metaHtml}</span>
    </header>
  `;
}

function offOverlay(settingKey) {
  return `<div class="lbp-preview__off" data-lbp-preview-off-when="${escapeAttr(settingKey)}"><span>${escapeHtml(t('previewHidden'))}</span></div>`;
}

function previewSpotHint() {
  return `<p class="lbp-preview__spot-hint">${escapeHtml(t('previewSpotlightHint'))}</p>`;
}

export function previewGeneralHtml(draft) {
  const position = draft.toastPosition || 'top-right';
  const positionLabel = t(TOAST_POSITION_I18N[position] || 'toastPositionTopRight');
  const localeLabelText = localeLabel(resolveUiLocale(draft));
  return `
    <section class="lbp-preview lbp-preview--general" data-lbp-preview="general" aria-label="${escapeAttr(t('previewLive'))}">
      ${previewHead(
        `<span data-lbp-preview-locale data-lbp-preview-sample="uiLocale">${escapeHtml(localeLabelText)}</span> · <span data-lbp-preview-toast-label>${escapeHtml(positionLabel)}</span>`,
      )}
      <div class="lbp-preview__stage lbp-preview__stage--toast" aria-hidden="true">
        <div class="lbp-preview__mini-page">
          <span class="lbp-preview__mini-brand"><i></i><i></i><i></i></span>
          <span class="lbp-preview__mini-line" style="width: 58%"></span>
          <span class="lbp-preview__mini-line" style="width: 82%"></span>
          <span class="lbp-preview__mini-line" style="width: 44%"></span>
          <span class="lbp-preview__mini-poster"></span>
        </div>
        <div class="lbp-preview__toast" data-lbp-preview-toast data-lbp-preview-sample="toastPosition" data-pos="${escapeAttr(position)}">
          <span class="lbp-preview__toast-dot" aria-hidden="true"></span>
          <span class="lbp-preview__toast-copy">
            <strong>${escapeHtml(t('settingsSavedTitle'))}</strong>
            <small>${escapeHtml(t('settingsSavedMessage'))}</small>
          </span>
        </div>
      </div>
      <p class="lbp-preview__note">${escapeHtml(t('previewLiveHint'))}</p>
      ${previewSpotHint()}
    </section>
  `;
}

export function previewFilmPageHtml() {
  return `
    <section class="lbp-preview lbp-preview--film-page" data-lbp-preview="film-page" aria-label="${escapeAttr(t('previewFilmPageTitle'))}">
      ${previewHead(`<span>${escapeHtml(t('previewFilmPageTitle'))}</span>`)}
      <div class="lbp-preview__stage lbp-preview__stage--film-page" aria-hidden="true">
        <div class="lbp-preview__side">
          <div class="lbp-preview__rating-block" data-lbp-preview-toggle="showRottenTomatoes">
            <div class="lbp-preview__source"><i class="is-rt"></i><span>${escapeHtml(t('rottenTomatoes'))}</span></div>
            <div class="lbp-preview__score-row is-critics">
              <strong>92%</strong>
              <span><b>${escapeHtml(t('tomatometer'))}</b><small>${escapeHtml(t('certifiedFresh'))}</small></span>
            </div>
            <div class="lbp-preview__score-row is-audience" data-lbp-preview-toggle="showAudienceScore" data-lbp-preview-requires="showRottenTomatoes">
              <strong>88%</strong>
              <span><b>${escapeHtml(t('popcornmeter'))}</b><small>${escapeHtml(t('audienceRatings', { count: formatNumber(25000) }))}</small></span>
            </div>
          </div>
          <div class="lbp-preview__rating-block" data-lbp-preview-toggle="showMetacritic">
            <div class="lbp-preview__source"><i class="is-mc"></i><span>${escapeHtml(t('metacritic'))}</span></div>
            <div class="lbp-preview__score-row is-metascore">
              <strong>84</strong>
              <span><b>${escapeHtml(t('metascore'))}</b><small>${escapeHtml(t('criticReviews', { count: formatNumber(48) }))}</small></span>
            </div>
            <div class="lbp-preview__score-row is-user" data-lbp-preview-toggle="showMetacriticUserScore" data-lbp-preview-requires="showMetacritic">
              <strong>8.1</strong>
              <span><b>${escapeHtml(t('metacriticUserScore'))}</b><small>${escapeHtml(t('userRatings', { count: formatNumber(1200) }))}</small></span>
            </div>
          </div>
          <p class="lbp-preview__empty" data-lbp-preview-empty-when-hidden="showRottenTomatoes showMetacritic">${escapeHtml(t('previewEmpty'))}</p>
        </div>
        <div class="lbp-preview__film-main">
          <div class="lbp-preview__cast" data-lbp-preview-toggle="enhanceCast">
            <span class="lbp-preview__mini-label">${escapeHtml(t('enhancedCast'))}</span>
            <div class="lbp-preview__faces">
              <span class="lbp-preview__face"><i>RF</i><small>Ralph Fiennes</small></span>
              <span class="lbp-preview__face"><i>TR</i><small>Tony Revolori</small></span>
              <span class="lbp-preview__face"><i>SA</i><small>Saoirse Ronan</small></span>
            </div>
          </div>
          <div class="lbp-preview__cast" data-lbp-preview-toggle="enhanceCrew">
            <span class="lbp-preview__mini-label">${escapeHtml(t('enhancedCrew'))}</span>
            <div class="lbp-preview__faces lbp-preview__faces--crew">
              <span class="lbp-preview__face"><i>WA</i><small>Wes Anderson</small></span>
              <span class="lbp-preview__face"><i>AG</i><small>Alexandre Desplat</small></span>
            </div>
          </div>
          <p class="lbp-preview__empty" data-lbp-preview-empty-when-hidden="enhanceCast enhanceCrew">${escapeHtml(t('previewEmpty'))}</p>
        </div>
      </div>
      ${previewSpotHint()}
    </section>
  `;
}

function filmExternalBadgesHtml() {
  return `
    <div class="lbp-fmp-demo__ext-scores" data-lbp-preview-toggle="fmpShowExternalScores">
      <span class="lbp-fmp-demo__ext is-rt" data-lbp-preview-toggle="showRottenTomatoes">
        <i class="is-rt"></i>92%<b data-lbp-preview-toggle="showAudienceScore" data-lbp-preview-requires="showRottenTomatoes">88%</b>
      </span>
      <span class="lbp-fmp-demo__ext is-mc" data-lbp-preview-toggle="showMetacritic">
        <i class="is-mc"></i>84<b data-lbp-preview-toggle="showMetacriticUserScore" data-lbp-preview-requires="showMetacritic">8.1</b>
      </span>
    </div>
  `;
}

export function previewFilmCardHtml(draft) {
  return `
    <section class="lbp-preview lbp-preview--film-card" data-lbp-preview="film-card" aria-label="${escapeAttr(t('previewFilmCardTitle'))}">
      ${previewHead(`<span>${escapeHtml(t('previewFilmCardTitle'))}</span>`)}
      <div class="lbp-preview__stage lbp-preview__stage--card">
        <div class="lbp-fmp-demo" data-lbp-preview-dim-when-off="showFilmMiniProfile" data-lbp-preview-sample="showFilmMiniProfile preloadFilmMiniProfile" aria-hidden="true">
          <div class="lbp-fmp-demo__top">
            <div class="lbp-fmp-demo__poster"><span>GBH</span></div>
            <div class="lbp-fmp-demo__head">
              <div class="lbp-fmp-demo__title-row">
                <strong class="lbp-fmp-demo__title">The Grand Budapest Hotel</strong>
              </div>
              <div class="lbp-fmp-demo__meta">
                <span>2014</span>
                <span data-lbp-preview-toggle="fmpShowRuntime">${escapeHtml(t('miniFilmRuntimeFull', { hours: 1, mins: 39 }))}</span>
              </div>
              <div class="lbp-fmp-demo__rating" data-lbp-preview-toggle="fmpShowCommunityRating">
                <b>4.3★</b>
                <small>${escapeHtml(t('miniFilmRating'))} · ${escapeHtml(t('miniFilmRatingCount', { count: formatNumber(125000) }))}</small>
              </div>
              ${filmExternalBadgesHtml()}
            </div>
          </div>
          <div class="lbp-fmp-demo__status" data-lbp-preview-toggle="fmpShowUserStatus">
            <span>${escapeHtml(t('miniFilmWatched'))}</span>
            <span>${escapeHtml(t('miniFilmLiked'))}</span>
            <span>${escapeHtml(t('miniFilmInWatchlist'))}</span>
            <b>4.5★</b>
          </div>
          <div class="lbp-fmp-demo__level" data-lbp-preview-toggle="fmpShowLevels">
            <span class="lbp-fmp-demo__level-badge">${escapeHtml(t('fmpLevelLabel', { level: formatNumber(12) }))}</span>
            <b>${escapeHtml(t('fmpLevelSilver'))}</b>
            <span class="lbp-fmp-demo__level-bar"><i style="width: 68%"></i></span>
          </div>
          <p class="lbp-fmp-demo__tagline" data-lbp-preview-toggle="fmpShowTagline">“A murder case of Madam D. With enormous care.”</p>
          <div class="lbp-fmp-demo__genres" data-lbp-preview-toggle="fmpShowGenres">
            <span>Adventure</span><span>Comedy</span><span>Crime</span>
          </div>
          <p class="lbp-fmp-demo__desc" data-lbp-preview-toggle="fmpShowDescription">A legendary concierge at a famous European hotel between the wars and his most trusted lobby boy become embroiled in the theft of a priceless painting.</p>
          <dl class="lbp-fmp-demo__facts">
            <div data-lbp-preview-toggle="fmpShowDirectors">
              <dt>${escapeHtml(t('fmpShowDirectors'))}</dt>
              <dd>Wes Anderson</dd>
            </div>
            <div data-lbp-preview-toggle="fmpShowCast">
              <dt>${escapeHtml(t('miniFilmCast'))}</dt>
              <dd>Ralph Fiennes, Tony Revolori, Saoirse Ronan</dd>
            </div>
          </dl>
          <div class="lbp-fmp-demo__stats" data-lbp-preview-toggle="fmpShowStats">
            <span>${escapeHtml(t('miniFilmWatchesCount', { count: formatNumber(125000) }))}</span>
            <span>${escapeHtml(t('miniFilmListsCount', { count: formatNumber(42000) }))}</span>
            <span>${escapeHtml(t('miniFilmLikesCount', { count: formatNumber(86000) }))}</span>
          </div>
          <div class="lbp-fmp-demo__foot" data-lbp-preview-toggle="fmpShowQuickLinks">
            <span>${escapeHtml(t('miniFilmQuickOpen'))}</span>
            <span>${escapeHtml(t('miniFilmQuickActivity'))}</span>
          </div>
        </div>
        ${offOverlay('showFilmMiniProfile')}
      </div>
      <p class="lbp-preview__note">
        <span>${escapeHtml(t('fmpOpenMode'))}:</span>
        <b data-lbp-preview-open-mode="film" data-lbp-preview-sample="fmpOpenMode">${escapeHtml(
          t(
            FMP_OPEN_MODE_I18N[draft.fmpOpenMode === 'contextmenu' ? 'contextmenu' : 'hover'],
          ),
        )}</b>
      </p>
      ${previewSpotHint()}
    </section>
  `;
}

export function previewPersonCardHtml(draft) {
  const openMode = t(
    FMP_OPEN_MODE_I18N[
      draft.fmpOpenMode === 'contextmenu' ? 'contextmenu' : 'hover'
    ],
  );
  const posterCells = ['is-a', 'is-b', 'is-c', 'is-d']
    .map((cls) => `<span class="${cls}"></span>`)
    .join('');
  return `
    <section class="lbp-preview lbp-preview--person-card" data-lbp-preview="person-card" aria-label="${escapeAttr(t('previewPersonCardTitle'))}">
      ${previewHead(`<span>${escapeHtml(t('previewPersonCardTitle'))}</span>`)}
      <div class="lbp-preview__stage lbp-preview__stage--card">
        <div class="lbp-pmp-demo" data-lbp-preview-dim-when-off="showPersonMiniProfile" data-lbp-preview-sample="showPersonMiniProfile" aria-hidden="true">
          <div class="lbp-pmp-demo__hero">
            <span class="lbp-pmp-demo__portrait">TH</span>
            <div class="lbp-pmp-demo__identity">
              <strong>Tom Hanks</strong>
              <small>Actor · Filmmaker</small>
            </div>
          </div>
          <p class="lbp-pmp-demo__bio" data-lbp-preview-toggle="pmpShowBio">Thomas Jeffrey Hanks is an American actor and filmmaker known for both his comedic and dramatic roles.</p>
          <div class="lbp-pmp-demo__progress" data-lbp-preview-toggle="pmpShowProgress">
            <div class="lbp-pmp-demo__progress-head">
              <span>${escapeHtml(t('miniPersonWatched', { count: formatNumber(8), total: formatNumber(193) }))}</span>
              <b>4%</b>
            </div>
            <span class="lbp-pmp-demo__progress-bar"><i style="width: 4%"></i></span>
          </div>
          <div class="lbp-pmp-demo__section" data-lbp-preview-toggle="pmpShowRecent">
            <span class="lbp-pmp-demo__section-title">${escapeHtml(t('miniPersonRecent'))}</span>
            <div class="lbp-pmp-demo__posters">${posterCells}</div>
          </div>
          <div class="lbp-pmp-demo__section" data-lbp-preview-toggle="pmpShowBest">
            <span class="lbp-pmp-demo__section-title">${escapeHtml(t('miniPersonBest'))}</span>
            <div class="lbp-pmp-demo__posters">${posterCells}</div>
          </div>
          <div class="lbp-pmp-demo__foot">
            <span>${escapeHtml(t('miniPersonOpen'))}</span>
            <span data-lbp-preview-open-mode="person" data-lbp-preview-sample="fmpOpenMode">${escapeHtml(openMode)}</span>
          </div>
        </div>
        ${offOverlay('showPersonMiniProfile')}
      </div>
      ${previewSpotHint()}
    </section>
  `;
}

export function previewUserCardHtml(draft) {
  return `
    <section class="lbp-preview lbp-preview--user-card" data-lbp-preview="user-card" aria-label="${escapeAttr(t('previewUserCardTitle'))}">
      ${previewHead(`<span>${escapeHtml(t('previewUserCardTitle'))}</span>`)}
      <div class="lbp-preview__stage lbp-preview__stage--card">
        <div class="lbp-ump-demo" data-lbp-preview-dim-when-off="showUserMiniProfile" data-lbp-preview-sample="showUserMiniProfile preloadUserMiniProfile" aria-hidden="true">
          <div class="lbp-ump-demo__hero">
            <span class="lbp-ump-demo__avatar">NK</span>
            <div class="lbp-ump-demo__identity">
              <div class="lbp-ump-demo__name-row">
                <strong>NemoKing</strong>
                <span class="lbp-ump-demo__badge">${escapeHtml(t('miniUserPatron'))}</span>
              </div>
              <small>@NemoKing1210</small>
            </div>
          </div>
          <p class="lbp-ump-demo__bio" data-lbp-preview-toggle="umpShowBio">Watching films one list at a time.</p>
          <p class="lbp-ump-demo__location" data-lbp-preview-toggle="umpShowLocation">Moscow, Russia</p>
          <div class="lbp-ump-demo__level" data-lbp-preview-toggle="umpShowLevels">
            <div class="lbp-ump-demo__level-head">
              <span class="lbp-ump-demo__level-badge">${escapeHtml(t('umpLevelLabel', { level: formatNumber(12) }))}</span>
              <b>${escapeHtml(t('umpLevelRegular'))}</b>
            </div>
            <span class="lbp-ump-demo__level-bar"><i style="width: 64%"></i></span>
            <div class="lbp-ump-demo__level-foot">
              <span>${escapeHtml(t('umpLevelProgress', { current: formatNumber(1248), next: formatNumber(1950) }))}</span>
              <span>${escapeHtml(t('umpLevelToNext', { count: formatNumber(702), name: t('umpLevelEnthusiast') }))}</span>
            </div>
          </div>
          <div class="lbp-ump-demo__stats" data-lbp-preview-toggle="umpShowStats">
            <span><b>${formatNumber(1248)}</b><small>${escapeHtml(t('miniUserStatFilms'))}</small></span>
            <span><b>${formatNumber(86)}</b><small>${escapeHtml(t('miniUserStatThisYear'))}</small></span>
            <span><b>${formatNumber(12)}</b><small>${escapeHtml(t('miniUserStatLists'))}</small></span>
            <span><b>${formatNumber(58)}</b><small>${escapeHtml(t('miniUserStatFollowing'))}</small></span>
            <span><b>${formatNumber(240)}</b><small>${escapeHtml(t('miniUserStatFollowers'))}</small></span>
          </div>
          <div class="lbp-ump-demo__section" data-lbp-preview-toggle="umpShowFavorites">
            <span class="lbp-ump-demo__section-title">${escapeHtml(t('miniUserFavorites'))}</span>
            <div class="lbp-ump-demo__posters">
              <span class="is-a"></span><span class="is-b"></span><span class="is-c"></span><span class="is-d"></span>
            </div>
          </div>
          <div class="lbp-ump-demo__section" data-lbp-preview-toggle="umpShowRecent">
            <span class="lbp-ump-demo__section-title">${escapeHtml(t('miniUserRecent'))}</span>
            <div class="lbp-ump-demo__recent">
              <span><i class="is-a"></i><b>The Grand Budapest Hotel</b><small>4.5★</small></span>
              <span><i class="is-c"></i><b>Paddington 2</b><small>4.0★</small></span>
            </div>
          </div>
          <div class="lbp-ump-demo__foot">
            <span>${escapeHtml(t('miniUserOpen'))}</span>
            <span data-lbp-preview-open-mode="user" data-lbp-preview-sample="fmpOpenMode">${escapeHtml(
              t(
                FMP_OPEN_MODE_I18N[draft.fmpOpenMode === 'contextmenu' ? 'contextmenu' : 'hover'],
              ),
            )}</span>
          </div>
        </div>
        ${offOverlay('showUserMiniProfile')}
      </div>
      ${previewSpotHint()}
    </section>
  `;
}

export function previewTranslateHtml(draft) {
  const mode = draft.translateDisplayMode === 'below' ? 'below' : 'replace';
  const target = resolveTranslateTarget(draft);
  const translation =
    SAMPLE_TRANSLATIONS[target] || SAMPLE_TRANSLATIONS.en;
  return `
    <section class="lbp-preview lbp-preview--translate" data-lbp-preview="translate" data-mode="${escapeAttr(mode)}" aria-label="${escapeAttr(t('previewTranslateTitle'))}">
      ${previewHead(`<span data-lbp-preview-target data-lbp-preview-sample="translateTargetLocale">${escapeHtml(localeLabel(target))}</span>`)}
      <div class="lbp-preview__stage lbp-preview__stage--translate">
        <div class="lbp-translate-demo" data-lbp-preview-dim-when-off="showTranslate" data-lbp-preview-sample="showTranslate" aria-hidden="true">
          <div class="lbp-translate-demo__block" data-lbp-preview-toggle="translateDescription">
            <div class="lbp-translate-demo__head">
              <span>${escapeHtml(t('fmpShowDescription'))}</span>
              <span class="lbp-translate-demo__btn">${escapeHtml(t('translateButton'))}</span>
            </div>
            <p class="lbp-translate-demo__orig" data-lbp-preview-orig>${escapeHtml(SAMPLE_ORIGINAL)}</p>
            <div class="lbp-translate-demo__result" data-lbp-preview-translated data-lbp-preview-sample="translateDisplayMode">
              <span class="lbp-translate-demo__result-label">${escapeHtml(t('translateResultLabel'))}</span>
              <p data-lbp-preview-translated-text>${escapeHtml(translation)}</p>
              <span class="lbp-translate-demo__show-original">${escapeHtml(t('translateShowOriginal'))}</span>
            </div>
          </div>
          <div class="lbp-translate-demo__block lbp-translate-demo__block--review" data-lbp-preview-toggle="translateReviews">
            <div class="lbp-translate-demo__head">
              <span class="lbp-translate-demo__stars">★★★★½</span>
              <span class="lbp-translate-demo__btn">${escapeHtml(t('translateButton'))}</span>
            </div>
            <p class="lbp-translate-demo__review">${escapeHtml(SAMPLE_REVIEW)}</p>
            <span class="lbp-translate-demo__auto" data-lbp-preview-toggle="translateReviewsAuto" data-lbp-preview-requires="translateReviews,showTranslate">${escapeHtml(t('translateReviewsAuto'))}</span>
          </div>
          <div class="lbp-translate-demo__comment" data-lbp-preview-toggle="translateComments">
            <span class="lbp-translate-demo__avatar">A</span>
            <p>${escapeHtml(SAMPLE_COMMENT)}</p>
            <span class="lbp-translate-demo__btn">${escapeHtml(t('translateButton'))}</span>
          </div>
        </div>
        ${offOverlay('showTranslate')}
      </div>
      <p class="lbp-preview__note">${escapeHtml(t('translateDisplayModeHint'))}</p>
      ${previewSpotHint()}
    </section>
  `;
}

function setHidden(node, hidden) {
  if (node.hidden !== hidden) node.hidden = hidden;
}

export function updatePreviews(root, draft) {
  for (const node of root.querySelectorAll('[data-lbp-preview-toggle]')) {
    const key = node.dataset.lbpPreviewToggle;
    if (!key) continue;
    const requires = (node.dataset.lbpPreviewRequires || '')
      .split(/[,\s]+/)
      .filter(Boolean);
    let visible = draft[key] !== false;
    for (const required of requires) {
      visible = visible && draft[required] !== false;
    }
    setHidden(node, !visible);
  }

  for (const node of root.querySelectorAll('[data-lbp-preview-empty-when-hidden]')) {
    const keys = (node.dataset.lbpPreviewEmptyWhenHidden || '')
      .split(/[,\s]+/)
      .filter(Boolean);
    const anyVisible = keys.some((key) => draft[key] !== false);
    setHidden(node, anyVisible);
  }

  for (const node of root.querySelectorAll('[data-lbp-preview-off-when]')) {
    const key = node.dataset.lbpPreviewOffWhen;
    setHidden(node, !key || draft[key] !== false);
  }

  for (const node of root.querySelectorAll('[data-lbp-preview-dim-when-off]')) {
    const key = node.dataset.lbpPreviewDimWhenOff;
    node.classList.toggle('is-preview-dim', Boolean(key) && draft[key] === false);
  }

  const general = root.querySelector('[data-lbp-preview="general"]');
  if (general) {
    const position = draft.toastPosition || 'top-right';
    const toast = general.querySelector('[data-lbp-preview-toast]');
    if (toast) toast.dataset.pos = position;
    const positionLabel = general.querySelector('[data-lbp-preview-toast-label]');
    if (positionLabel) {
      positionLabel.textContent = t(
        TOAST_POSITION_I18N[position] || 'toastPositionTopRight',
      );
    }
    const locale = general.querySelector('[data-lbp-preview-locale]');
    if (locale) locale.textContent = localeLabel(resolveUiLocale(draft));
  }

  const translate = root.querySelector('[data-lbp-preview="translate"]');
  if (translate) {
    translate.dataset.mode =
      draft.translateDisplayMode === 'below' ? 'below' : 'replace';
    const target = resolveTranslateTarget(draft);
    const targetLabel = translate.querySelector('[data-lbp-preview-target]');
    if (targetLabel) targetLabel.textContent = localeLabel(target);
    const translated = translate.querySelector('[data-lbp-preview-translated-text]');
    if (translated) {
      translated.textContent =
        SAMPLE_TRANSLATIONS[target] || SAMPLE_TRANSLATIONS.en;
    }
  }

  const openModeLabel = t(
    FMP_OPEN_MODE_I18N[
      draft.fmpOpenMode === 'contextmenu' ? 'contextmenu' : 'hover'
    ],
  );
  root.querySelectorAll('[data-lbp-preview-open-mode]').forEach((node) => {
    node.textContent = openModeLabel;
  });

  const filmDemo = root.querySelector(
    '[data-lbp-preview="film-card"] .lbp-fmp-demo',
  );
  if (filmDemo) {
    filmDemo.classList.toggle('is-leveled', draft.fmpShowLevels !== false);
  }
}

/**
 * Outline the miniature blocks controlled by `key`, or clear all samples when
 * `key` is empty. Used while a setting row is hovered or focused so the local
 * preview mirrors the live-page spotlight.
 */
export function samplePreview(root, key) {
  if (!root) return;
  root.querySelectorAll('.lbp-preview .is-sample').forEach((node) => {
    node.classList.remove('is-sample');
  });
  const wanted = String(key || '').trim();
  if (!wanted) return;
  for (const node of root.querySelectorAll(
    '[data-lbp-preview-toggle], [data-lbp-preview-sample]',
  )) {
    if (!node.closest('.lbp-preview')) continue;
    const toggle = node.dataset.lbpPreviewToggle || '';
    const samples = (node.dataset.lbpPreviewSample || '')
      .split(/[,\s]+/)
      .filter(Boolean);
    if (toggle === wanted || samples.includes(wanted)) {
      node.classList.add('is-sample');
    }
  }
}
