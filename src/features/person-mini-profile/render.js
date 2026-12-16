import { formatNumber, t } from '../../i18n/index.js';
import { escapeAttr, escapeHtml } from '../../utils/html.js';
import { currentSettings } from './state.js';

const POSTER_LIMIT = 4;

function skelBone(extraClass = '') {
  return `<span class="lbp-pmp__bone ${extraClass}" aria-hidden="true"></span>`;
}

function personPathOf(ctx) {
  return ctx.profile?.path || ctx.path || '/';
}

function personNameOf(ctx) {
  return ctx.profile?.name || ctx.nameHint || '';
}

function filmDisplayName(film) {
  const title = String(film?.title || film?.slug || '').trim();
  const year = Number(film?.year);
  return Number.isFinite(year) && year > 0 ? `${title} (${Math.floor(year)})` : title;
}

function safeFilmHref(film) {
  const slug = String(film?.slug || '')
    .trim()
    .toLowerCase();
  const fallback = `/film/${encodeURIComponent(slug)}/`;
  const raw = String(film?.link || '');
  return /^\/film\/[^/\s?#]+\/$/.test(raw) ? raw : fallback;
}

function renderPortrait(ctx) {
  const profile = ctx.profile;
  const loading = Boolean(ctx.loadingProfile && !profile);
  if (profile?.portraitUrl) {
    return `<span class="lbp-pmp__portrait"><img src="${escapeAttr(profile.portraitUrl)}" alt="" loading="lazy" decoding="async"></span>`;
  }
  if (loading) {
    return `<span class="lbp-pmp__portrait">${skelBone('lbp-pmp__bone--portrait')}</span>`;
  }
  return `<span class="lbp-pmp__portrait"><span class="lbp-pmp__portrait-ph" aria-hidden="true"></span></span>`;
}

function renderHero(ctx) {
  const profile = ctx.profile;
  const loading = Boolean(ctx.loadingProfile && !profile);
  const path = personPathOf(ctx);
  const name = personNameOf(ctx);
  const nameHtml = loading
    ? `<div class="lbp-pmp__name lbp-pmp__name--skel" aria-hidden="true">
        ${skelBone('lbp-pmp__bone--title')}
        ${skelBone('lbp-pmp__bone--title-2')}
      </div>`
    : `<a class="lbp-pmp__name" href="${escapeAttr(path)}">${escapeHtml(name || ctx.nameHint || path)}</a>`;
  return `
    <div class="lbp-pmp__hero">
      <a class="lbp-pmp__portrait-link" href="${escapeAttr(path)}" tabindex="-1">
        ${renderPortrait(ctx)}
      </a>
      <div class="lbp-pmp__hero-meta">${nameHtml}</div>
    </div>
  `;
}

function renderBio(ctx) {
  if (currentSettings().pmpShowBio === false) return '';
  const profile = ctx.profile;
  const loading = Boolean(ctx.loadingProfile && !profile);
  if (loading) {
    return `
      <div class="lbp-pmp__section" aria-hidden="true">
        ${skelBone('lbp-pmp__bone--bio')}
        ${skelBone('lbp-pmp__bone--bio-2')}
      </div>
    `;
  }
  const bio = String(profile?.bio || '').trim();
  if (!bio) return '';
  return `<p class="lbp-pmp__bio">${escapeHtml(bio)}</p>`;
}

function renderProgress(ctx) {
  if (currentSettings().pmpShowProgress === false) return '';
  const profile = ctx.profile;
  const loading = Boolean(ctx.loadingProfile && !profile);
  if (loading) {
    return `
      <section class="lbp-pmp__section lbp-pmp__progress" aria-hidden="true">
        <div class="lbp-pmp__progress-head">
          ${skelBone('lbp-pmp__bone--progress-label')}
        </div>
        <div class="lbp-pmp__progress-bar">
          ${skelBone('lbp-pmp__bone--progress-fill')}
        </div>
      </section>
    `;
  }
  const watched = profile?.watched;
  const count = Number(watched?.count);
  const total = Number(watched?.total);
  if (
    !Number.isFinite(count) ||
    !Number.isFinite(total) ||
    total <= 0 ||
    count < 0
  ) {
    return '';
  }
  const safeCount = Math.min(Math.floor(count), Math.floor(total));
  const safeTotal = Math.floor(total);
  const pct = Math.max(
    0,
    Math.min(100, Math.round((safeCount / safeTotal) * 100)),
  );
  const label = t('miniPersonWatched', {
    count: formatNumber(safeCount),
    total: formatNumber(safeTotal),
  });
  return `
    <section class="lbp-pmp__section lbp-pmp__progress" aria-label="${escapeAttr(label)}">
      <div class="lbp-pmp__progress-head">
        <span class="lbp-pmp__progress-label">${escapeHtml(label)}</span>
        <span class="lbp-pmp__progress-percent">${pct}%</span>
      </div>
      <div
        class="lbp-pmp__progress-bar"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="${safeTotal}"
        aria-valuenow="${safeCount}"
        aria-label="${escapeAttr(label)}"
      >
        <span class="lbp-pmp__progress-fill" style="width: ${pct}%"></span>
      </div>
    </section>
  `;
}

function renderPosterThumb(film) {
  const slug = String(film?.slug || '')
    .trim()
    .toLowerCase();
  if (!slug) return '';
  const displayName = filmDisplayName(film);
  const href = safeFilmHref(film);
  const img = film.posterUrl
    ? `<img src="${escapeAttr(film.posterUrl)}" alt="" loading="lazy" decoding="async">`
    : `<span class="lbp-pmp__poster-ph" aria-hidden="true"></span>`;
  return `
    <a
      class="lbp-pmp__poster"
      href="${escapeAttr(href)}"
      title="${escapeAttr(displayName)}"
      aria-label="${escapeAttr(displayName)}"
      data-item-slug="${escapeAttr(slug)}"
      data-item-full-display-name="${escapeAttr(displayName)}"
    >
      <span class="lbp-pmp__poster-frame">${img}</span>
    </a>
  `;
}

function renderPosterSkeleton() {
  return `
    <span class="lbp-pmp__poster is-skeleton" aria-hidden="true">
      <span class="lbp-pmp__poster-frame">${skelBone('lbp-pmp__bone--poster')}</span>
    </span>
  `;
}

function renderPosterSection({ title, films, loading, href }) {
  if (loading) {
    const bones = Array.from({ length: POSTER_LIMIT }, renderPosterSkeleton).join('');
    return `
      <section class="lbp-pmp__section" aria-hidden="true">
        ${skelBone('lbp-pmp__bone--section-title')}
        <div class="lbp-pmp__poster-row">${bones}</div>
      </section>
    `;
  }
  const list = (Array.isArray(films) ? films : []).slice(0, POSTER_LIMIT);
  if (!list.length) return '';
  const heading = href
    ? `<a class="lbp-pmp__section-title" href="${escapeAttr(href)}">${escapeHtml(title)}</a>`
    : `<h3 class="lbp-pmp__section-title">${escapeHtml(title)}</h3>`;
  return `
    <section class="lbp-pmp__section" aria-label="${escapeAttr(title)}">
      ${heading}
      <div class="lbp-pmp__poster-row">
        ${list.map(renderPosterThumb).join('')}
      </div>
    </section>
  `;
}

function renderRecent(ctx) {
  if (currentSettings().pmpShowRecent === false) return '';
  const profile = ctx.profile;
  const loading = Boolean(ctx.loadingProfile && !profile);
  const films = profile?.recent || [];
  return renderPosterSection({
    title: t('miniPersonRecent'),
    films,
    loading,
    href: personPathOf(ctx),
  });
}

function renderBest(ctx) {
  if (currentSettings().pmpShowBest === false) return '';
  const profile = ctx.profile;
  const loading = Boolean(ctx.loadingProfile && !profile);
  const films = Array.isArray(profile?.topRated) ? profile.topRated : [];
  return renderPosterSection({
    title: t('miniPersonBest'),
    films,
    loading,
    href: personPathOf(ctx),
  });
}

function renderFooter(ctx) {
  const path = personPathOf(ctx);
  return `
    <footer class="lbp-pmp__footer">
      <a class="button -action lbp-pmp__cta" href="${escapeAttr(path)}" data-lbp-pmp-focus="open">${escapeHtml(t('miniPersonOpen'))}</a>
    </footer>
  `;
}

export function renderCard(ctx) {
  const loading = Boolean(ctx.loadingProfile && !ctx.profile);
  const parts = [
    renderHero(ctx),
    renderBio(ctx),
    renderProgress(ctx),
    renderRecent(ctx),
    renderBest(ctx),
  ].filter(Boolean);
  return `
    <div class="lbp-pmp__card${loading ? ' is-skeleton-loading' : ''}">
      <div class="lbp-pmp__body">${parts.join('')}</div>
      ${renderFooter(ctx)}
    </div>
  `;
}

export function renderError(ctx) {
  const path = personPathOf(ctx);
  const name = String(ctx.nameHint || '').trim() || path;
  return `
    <div class="lbp-pmp__card">
      <div class="lbp-pmp__body">
        <div class="lbp-pmp__hero">
          <a class="lbp-pmp__portrait-link" href="${escapeAttr(path)}" tabindex="-1">
            <span class="lbp-pmp__portrait"><span class="lbp-pmp__portrait-ph" aria-hidden="true"></span></span>
          </a>
          <div class="lbp-pmp__hero-meta">
            <a class="lbp-pmp__name" href="${escapeAttr(path)}">${escapeHtml(name)}</a>
          </div>
        </div>
        <div class="lbp-pmp__status">${escapeHtml(t('miniPersonError'))}</div>
      </div>
      ${renderFooter(ctx)}
    </div>
  `;
}
