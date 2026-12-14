import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BLOB_BASE, RAW_BASE } from '../lib/config.js';
import { README_SECTIONS } from '../lib/sections.js';
import {
  parseDocs,
  rewriteHref,
  rewriteImage,
  stripGeneratedHeader,
} from '../lib/docs.js';
import { SUPPORTED_LOCALES } from '../../src/i18n/meta.js';

const readme = (code) => {
  const name = code === 'en' ? 'README.md' : `README.${code}.md`;
  return readFileSync(fileURLToPath(new URL(`../../${name}`, import.meta.url)), 'utf8');
};

test('relative links become GitHub blob links', () => {
  assert.equal(
    rewriteHref('docs/letterboxd-dom/README.md', { blobBase: BLOB_BASE }),
    `${BLOB_BASE}/docs/letterboxd-dom/README.md`,
  );
  assert.equal(rewriteHref('LICENSE', { blobBase: BLOB_BASE }), `${BLOB_BASE}/LICENSE`);
  assert.equal(rewriteHref('https://letterboxd.com', { blobBase: BLOB_BASE }), 'https://letterboxd.com');
  assert.equal(rewriteHref('#install', { blobBase: BLOB_BASE }), '#install');
  assert.equal(rewriteHref('mailto:a@b.c', { blobBase: BLOB_BASE }), 'mailto:a@b.c');
});

test('raw screenshot URLs become local asset URLs', () => {
  assert.equal(
    rewriteImage(`${RAW_BASE}/docs/screenshots/translation.png`, {
      rawBase: RAW_BASE,
      assetBase: '/letterboxd-plus/assets/',
    }),
    '/letterboxd-plus/assets/screenshots/translation.png',
  );
  assert.equal(
    rewriteImage('https://example.com/a.png', { rawBase: RAW_BASE, assetBase: '/letterboxd-plus/assets/' }),
    'https://example.com/a.png',
  );
});

test('generated README header is stripped and required', () => {
  const text = '# Letterboxd Plus\n\n<!-- lbp:readme -->\nbadge\n<!-- /lbp:readme -->\n\n## Quick install\n';
  assert.equal(stripGeneratedHeader(text).includes('<!-- lbp:readme -->'), false);
  assert.throws(() => stripGeneratedHeader('# Letterboxd Plus\n'), /lbp:readme/);
});

test('all localized READMEs parse to the same canonical heading ids', () => {
  for (const code of SUPPORTED_LOCALES) {
    const { html, toc } = parseDocs(readme(code), { locale: code, basePath: '/letterboxd-plus/' });
    assert.deepEqual(toc.map((section) => section.id), README_SECTIONS.filter((s) => s.level === 2).map((s) => s.id));
    for (const section of README_SECTIONS) {
      assert.ok(html.includes(`id="${section.id}"`), `${code}: ${section.id}`);
    }
    assert.ok(!html.includes(`${RAW_BASE}/docs/screenshots`), code);
    assert.ok(html.includes('/letterboxd-plus/assets/screenshots/'), code);
  }
});

test('English heading text must match the section map', () => {
  const markdown = readme('en').replace('## Data sources and limitations', '## Limits');
  assert.throws(() => parseDocs(markdown, { locale: 'en' }), /Limitations|Limits/);
});

test('a removed required heading fails the build', () => {
  const markdown = readme('en').replace('### Translation', '');
  assert.throws(() => parseDocs(markdown, { locale: 'en' }), /heading|Translation/i);
});

test('every README carries the site favicon and website badge', () => {
  for (const code of SUPPORTED_LOCALES) {
    const markdown = readme(code);
    assert.ok(markdown.includes('site/src/assets/favicon.svg'), `${code}: favicon`);
    assert.ok(markdown.includes('https://nemoking1210.github.io/letterboxd-plus/'), `${code}: website link`);
    assert.ok(markdown.includes('<!-- lbp:readme -->'), `${code}: open marker`);
    assert.ok(markdown.includes('<!-- /lbp:readme -->'), `${code}: close marker`);
  }
});
