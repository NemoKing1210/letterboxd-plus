# Changelog

All notable changes to Letterboxd Plus are documented in this file.

## [0.26.4] - 2026-12-14

### Fixed

- Clean the website dependency lockfile so `npm ci` works on Linux and the CI
  and GitHub Pages workflows can build the site.

## [0.26.3] - 2026-12-14

### Changed

- Refresh the Letterboxd Plus icon and use the same SVG on the website, in
  the README badges, and in userscript managers.

## [0.26.2] - 2026-12-14

### Added

- Project website in `site/`, built with Eleventy and deployed to GitHub Pages:
  a localized landing page, documentation generated from all seven localized
  READMEs, and an updates page generated from `CHANGELOG.md`.
- Letterboxd-themed site design following `DESIGN.md`: dark charcoal surfaces,
  green actions, blue links and focus, orange accents, Graphik stack, small
  radii, screenshot lightbox, documentation TOC, language switcher, and
  responsive navigation.
- `site` CI job and `.github/workflows/pages.yml` deployment workflow.
- Site favicon and website badge in every localized README, plus `site/` in the
  repository layout.

## [0.26.1] - 2026-12-14

### Changed

- The main `letterboxd-plus.user.js` artifact is now a readable, unminified
  build suitable for Greasy Fork and the primary install/update URL.
- `letterboxd-plus.user.min.js` is built separately through Vite's `min` mode
  with its own `@updateURL` and `@downloadURL`. Both userscripts share the same
  `@name` and `@namespace`, so installing one replaces the other.
- `npm run build` now runs both Vite passes, and `verify:artifacts` checks
  dist ↔ root parity, readable/minified formatting, artifact sizes, metadata
  parity, and per-artifact update/download URLs.
- CI uploads the minified artifact and `.gitattributes` marks it as generated.
- Documentation, READMEs, and version metadata were updated for the split
  artifacts and the Greasy Fork readable-build requirement.
