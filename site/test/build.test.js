import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUPPORTED_LOCALES } from '../../src/i18n/meta.js';
import { parseChangelog } from '../lib/changelog.js';

const siteRoot = fileURLToPath(new URL('..', import.meta.url));
const repoRoot = fileURLToPath(new URL('../..', import.meta.url));
const out = join(siteRoot, '_site');

const decodeEntities = (value) =>
  value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

const read = (path) => readFileSync(path, 'utf8');
const localeJson = (code) =>
  JSON.parse(read(join(siteRoot, 'src', 'locales', `${code}.json`)));
const changelog = read(join(repoRoot, 'CHANGELOG.md'));
const releases = parseChangelog(changelog);

before(() => {
  execSync('npm run build', { cwd: siteRoot, stdio: 'pipe' });
});

test('build produces a landing page per locale', () => {
  for (const code of SUPPORTED_LOCALES) {
    const html = read(join(out, code, 'index.html'));
    const copy = localeJson(code);
    assert.match(html, new RegExp(`<html lang="${code}"`));
    assert.ok(html.includes('https://raw.githubusercontent.com/NemoKing1210/letterboxd-plus/main/letterboxd-plus.user.js'));
    assert.ok(decodeEntities(html).includes(copy.landing.hero.title));
    for (const card of Object.values(copy.landing.features.cards)) {
      assert.ok(html.includes(`/letterboxd-plus/${code}/docs/#${card.anchor}`));
    }
  }
});

test('the quick look gallery is a lightbox with captions over the images', () => {
  for (const code of SUPPORTED_LOCALES) {
    const html = read(join(out, code, 'index.html'));
    const copy = localeJson(code);
    assert.ok(html.includes('class="shot__frame"'), `${code}: framed image`);
    assert.ok(html.includes('class="shot__caption"'), `${code}: caption`);
    assert.ok(html.includes(`data-lightbox-src="/letterboxd-plus/assets/screenshots/settings-panel.png"`), `${code}: opens the panel`);
    assert.ok(html.includes('data-lightbox-close'), `${code}: lightbox close`);
    assert.ok(
      html.includes(`data-lightbox-close aria-label="${copy.landing.shots.close}"`),
      `${code}: labeled close button`,
    );
    assert.ok(html.includes(copy.landing.shots.panelCaption), `${code}: caption copy`);
    for (const image of ['ratings.png', 'enhanced-cast.png', 'crew.png', 'film-mini-card.png', 'user-mini-card.png', 'translation.png']) {
      assert.ok(html.includes(`/letterboxd-plus/assets/screenshots/${image}`), `${code}: ${image}`);
    }
  }
});

test('the feature grid is a bento of tappable cards heading to docs anchors', () => {
  for (const code of SUPPORTED_LOCALES) {
    const html = read(join(out, code, 'index.html'));
    const copy = localeJson(code);
    assert.ok(html.includes('class="features"'), `${code}: grid`);
    for (const [key, card] of Object.entries(copy.landing.features.cards)) {
      assert.ok(html.includes(`class="feature feature--${key}`), `${code}: ${key} card`);
      assert.ok(
        html.includes(`class="feature__link" href="/letterboxd-plus/${code}/docs/#${card.anchor}"`),
        `${code}: ${key} card links to its docs section`,
      );
    }
    assert.ok(html.includes('feature--ratings feature--wide'), `${code}: wide lead card`);
    assert.ok(!html.includes('feature--settings feature--wide'), `${code}: one wide card only`);
  }
});

test('the other Plus scripts render as a directory of rows', () => {
  const scripts = ['x-plus', 'steam-plus', 'youtube-plus', 'github-plus', 'backloggd-plus'];
  for (const code of SUPPORTED_LOCALES) {
    const html = read(join(out, code, 'index.html'));
    const text = decodeEntities(html);
    const copy = localeJson(code);
    assert.ok(html.includes('class="family__panel"'), `${code}: panel`);
    assert.equal((html.match(/class="family__row"/g) || []).length, scripts.length, `${code}: five scripts`);
    for (const slug of scripts) {
      const script = copy.landing.family.scripts[slug];
      assert.ok(html.includes(`href="https://github.com/NemoKing1210/${slug}"`), `${code}: ${slug} repo`);
      assert.ok(text.includes(`class="family__name">${script.name}`), `${code}: ${slug} name`);
      assert.ok(text.includes(script.desc), `${code}: ${slug} description`);
      assert.ok(
        html.includes(
          `<img class="family__favicon" src="https://raw.githubusercontent.com/NemoKing1210/${slug}/main/site/src/assets/favicon.svg"`,
        ),
        `${code}: ${slug} favicon`,
      );
      assert.ok(
        html.includes(`aria-label="${copy.landing.family.install} ${script.name}"`),
        `${code}: ${slug} labeled install`,
      );
    }
  }
});

test('the updates page mirrors CHANGELOG releases in every locale', () => {
  assert.ok(releases.length > 0, 'CHANGELOG has releases');
  for (const code of SUPPORTED_LOCALES) {
    const html = read(join(out, code, 'updates', 'index.html'));
    const copy = localeJson(code);
    assert.match(html, new RegExp(`<html lang="${code}"`));
    assert.ok(html.includes('class="container updates-page"'), `${code}: page wrapper`);
    assert.ok(html.includes(copy.updates.title), `${code}: title`);
    assert.ok(html.includes(copy.updates.hint), `${code}: hint`);
    assert.ok(html.includes('updates.changelog') === false, `${code}: no raw keys`);
    for (const release of releases) {
      assert.ok(html.includes(`v${release.version}`), `${code}: v${release.version}`);
      assert.ok(html.includes(`datetime="${release.date}"`), `${code}: ${release.version} date`);
    }
    assert.ok(html.includes('updates-release--latest'), `${code}: latest card`);
    assert.ok(
      html.includes('href="https://github.com/NemoKing1210/letterboxd-plus/blob/main/CHANGELOG.md"'),
      `${code}: changelog target`,
    );
  }
});

test('the updates page is reachable from every page and the sitemap', () => {
  for (const code of SUPPORTED_LOCALES) {
    const landing = read(join(out, code, 'index.html'));
    assert.ok(landing.includes(`href="/letterboxd-plus/${code}/updates/"`), `${code}: header link`);
    const updates = read(join(out, code, 'updates', 'index.html'));
    assert.ok(
      updates.includes(`<link rel="canonical" href="https://nemoking1210.github.io/letterboxd-plus/${code}/updates/">`),
      `${code}: canonical`,
    );
    assert.equal((updates.match(/rel="alternate"/g) || []).length, SUPPORTED_LOCALES.length + 1, `${code}: hreflang`);
    assert.ok(updates.includes(`<meta property="og:url" content="https://nemoking1210.github.io/letterboxd-plus/${code}/updates/">`));
  }
  const sitemap = read(join(out, 'sitemap.xml'));
  assert.equal((sitemap.match(/<loc>/g) || []).length, SUPPORTED_LOCALES.length * 3);
  assert.ok(sitemap.includes('https://nemoking1210.github.io/letterboxd-plus/zh-CN/updates/'));
});

test('the header shows the userscript version on every page', () => {
  const version = JSON.parse(read(join(repoRoot, 'package.json'))).version;
  for (const code of SUPPORTED_LOCALES) {
    for (const file of [`${code}/index.html`, `${code}/docs/index.html`, `${code}/updates/index.html`]) {
      const html = read(join(out, file));
      assert.ok(html.includes('class="wordmark__version"'), `${file}: version chip`);
      assert.ok(html.includes(`v${version}`), `${file}: version ${version}`);
    }
  }
  const notFound = read(join(out, '404.html'));
  assert.ok(notFound.includes(`v${version}`), '404: version');
});

test('the header collapses into a menu button on small screens', () => {
  for (const code of SUPPORTED_LOCALES) {
    const pages = [`${code}/index.html`, `${code}/docs/index.html`, `${code}/updates/index.html`];
    for (const file of pages) {
      const html = read(join(out, file));
      const copy = localeJson(code);
      assert.ok(html.includes('data-site-menu'), `${file}: toggle`);
      assert.ok(html.includes('aria-controls="site-nav"'), `${file}: toggle controls the nav`);
      assert.ok(html.includes('aria-expanded="false"'), `${file}: starts closed`);
      assert.ok(html.includes('id="site-nav"'), `${file}: nav id`);
      assert.ok(html.includes(`aria-label="${copy.ui.menu}"`), `${file}: labeled toggle`);
      assert.ok(html.includes(`data-label-close="${copy.ui.menuClose}"`), `${file}: labeled close state`);
    }
  }
  const js = read(join(siteRoot, 'src', 'assets', 'site.js'));
  assert.ok(js.includes('data-site-menu'), 'script wires the toggle');
  assert.ok(js.includes('Escape'), 'script closes on Escape');
  const css = read(join(siteRoot, 'src', 'assets', 'styles.css'));
  assert.ok(/\.site-nav\.is-open\s*\{\s*display:\s*flex/.test(css), 'CSS has an open state');
});

test('the hero pairs the pitch with a framed product shot', () => {
  for (const code of SUPPORTED_LOCALES) {
    const html = read(join(out, code, 'index.html'));
    assert.ok(html.includes('class="hero__content"'), `${code}: copy column`);
    assert.ok(html.includes('class="hero__art"'), `${code}: visual column`);
    assert.ok(/class="hero__shot"[\s\S]*settings-panel\.png/.test(html), `${code}: shot`);
  }
});

test('docs pages render documentation from the localized README with a TOC', () => {
  for (const code of SUPPORTED_LOCALES) {
    const html = read(join(out, code, 'docs', 'index.html'));
    const copy = localeJson(code);
    assert.ok(html.includes('class="container docs-layout"'), `${code}: docs layout`);
    assert.ok(html.includes('data-docs-toc'), `${code}: TOC`);
    assert.ok(html.includes(`<h1>${copy.ui.docs}</h1>`), `${code}: heading`);
    assert.ok(html.includes('id="external-ratings"'), `${code}: canonical anchor`);
    assert.ok(!html.includes('lbp:readme'), `${code}: generated header stripped`);
    assert.ok(html.includes('/letterboxd-plus/assets/screenshots/settings-panel.png'), `${code}: screenshot rewritten`);
  }
});

test('the stylesheet follows Letterboxd tokens and motion preferences', () => {
  const css = read(join(siteRoot, 'src', 'assets', 'styles.css'));
  for (const token of ['#14181c', '#2c3440', '#00e054', '#40bcf4', '#ff8000']) {
    assert.ok(css.includes(token), `token ${token}`);
  }
  assert.ok(css.includes('prefers-reduced-motion'), 'reduced motion');
  assert.ok(!css.includes('#7c3aed'), 'no purple SaaS gradient');
});

test('supporting pages are generated', () => {
  const index = read(join(out, 'index.html'));
  assert.ok(index.includes("location.replace('./' + pick + '/')"), 'locale redirect');
  const notFound = read(join(out, '404.html'));
  assert.match(notFound, /<html lang="en"/);
  const robots = read(join(out, 'robots.txt'));
  assert.ok(robots.includes('Sitemap: https://nemoking1210.github.io/letterboxd-plus/sitemap.xml'));
  const favicon = read(join(siteRoot, 'src', 'assets', 'favicon.svg'));
  assert.ok(favicon.includes('#00e054'), 'favicon uses Letterboxd green');
});
