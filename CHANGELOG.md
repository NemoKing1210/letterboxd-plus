# Changelog

All notable changes to Letterboxd Plus are documented in this file.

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
