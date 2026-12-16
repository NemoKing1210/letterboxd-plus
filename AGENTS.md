# AGENTS.md — Letterboxd Plus

Instructions for AI coding agents working in this repository.

## Project

Letterboxd Plus is a vanilla JavaScript userscript that augments
[Letterboxd](https://letterboxd.com/) with external film ratings and
quality-of-life features. It is built with Vite and `vite-plugin-monkey` for
Tampermonkey, Violentmonkey, Greasemonkey, ScriptCat, and compatible managers.

- Source entry point: `src/main.js`
- Version source of truth: `package.json`
- Generated install artifacts: readable `letterboxd-plus.user.js`, minified
  `letterboxd-plus.user.min.js`, and metadata-only `letterboxd-plus.meta.js`
- Project website sources: `site/` (Eleventy). It builds the GitHub Pages
  site — `/{locale}/` landing, `/{locale}/docs/` generated from the localized
  READMEs, and `/{locale}/updates/` from `CHANGELOG.md` — with
  `cd site && npm run build`; `.github/workflows/pages.yml` deploys
  `site/_site`. Site work is a `docs`/`build` change that uses the Letterboxd
  visual language from `DESIGN.md`.
- License: MIT

Edit files under `src/`. Never hand-edit generated `.user.js`, `.user.min.js`,
or `.meta.js` files; regenerate them with `npm run build`.

`letterboxd-plus.user.js` is the readable primary install/update artifact and
the only variant to publish on Greasy Fork. `letterboxd-plus.user.min.js` is an
optional minified build with its own `@updateURL` and `@downloadURL`. Both
userscripts keep the same `@name` and `@namespace`, so installing one replaces
the other.

## Task backlog (TODO.md)

[`TODO.md`](TODO.md) is the single source of truth for planned work. Read it
before starting a task, and do not start work that is not in the backlog unless
the user explicitly asks for it.

When adding a task, describe it in as much detail as a small implementation
plan, not as a one-line reminder. The task must preserve enough context for a
future agent to execute it without rediscovering the problem:

- **Context** — current behavior, why the task matters, and links to the
  relevant files, docs, commits, or user reports.
- **Approach** — intended steps, modules to touch, and alternatives already
  ruled out.
- **Scope** — what is in and out of the task; split work that is too large.
- **Acceptance** — observable checks that prove completion.
- **Verify** — commands and manual checks to run.
- **Risks / open questions** — unknowns, dependencies, and decisions still
  needed.

Prefer more detail over brevity. If the approach is not settled yet, record the
open questions and options instead of leaving a vague reminder.

Workflow for every task:

1. **Select** — take the highest-priority unblocked task, or the one the user
   names. Check its priority, dependencies, and `Blocked by` field.
2. **Plan before coding** — write down the goal, files to touch, approach,
   risks, acceptance criteria, and verification. Use plan mode for non-trivial
   work and wait for approval; for small fixes, record the plan in the task
   itself. If requirements are unclear, resolve them with the user before
   implementation.
3. **Implement** — follow the conventions below and keep the change scoped to
   the task.
4. **Verify** — run `npm run ci`. For UI work also check the affected live
   Letterboxd page, keyboard/focus behavior, responsive layout, and
   `prefers-reduced-motion`.
5. **Ship** — bump the version, run `npm run build`, update the task status,
   notes, and commit/PR link, then move it to **Done**.

Update `TODO.md` in the same change that implements a task. Never report a task
complete while a verification step is failing or was skipped. If a task grows
beyond its original scope, split it and record the new task before continuing.

## Architecture

- `src/main.js` initializes the userscript, registers the settings command,
  and rescans dynamic Letterboxd pages via `src/features/index.js`.
- [`TODO.md`](TODO.md) tracks the planned-work backlog and per-task plans.
- `src/core/constants.js` contains storage keys, defaults, URLs, and timeouts.
- `src/core/cache.js` owns rating cache persistence, usage statistics, and cleanup.
- `src/core/settings.js` validates and persists settings through GM storage.
- `src/api/` contains external integrations. Cross-origin requests use
  `GM_xmlhttpRequest`.
- `src/api/person-profile.js` parses public Letterboxd contributor pages and
  their `/by/rating/` view for cast and crew mini-cards; `src/api/letterboxd-person.js`
  shares the queued person-page loader and portrait parsing.
- `src/features/` contains DOM integrations grouped by concern (`ratings/`,
  `cast/`, `crew/`, `film-mini-profile/`, `user-mini-profile/`,
  `person-mini-profile/`, `settings/`, `toast/`), with co-located CSS.
- `src/styles/tokens.css` holds shared design tokens and cross-feature media
  queries.
- [`DESIGN.md`](DESIGN.md) documents Letterboxd-aligned visual tokens and
  patterns for injected UI.
- [`docs/letterboxd-dom/`](docs/letterboxd-dom/README.md) documents what data
  Letterboxd pages expose in the DOM (stable selectors, metas, JSON-LD) for
  features such as the film mini-profile. Start at the README catalog; film
  pages are covered in [`film-page.md`](docs/letterboxd-dom/film-page.md).
- `scripts/` copies and verifies generated install artifacts.

Rotten Tomatoes and Metacritic data is read from their public web endpoints
without user credentials. Treat both as unreliable external boundaries: use
timeouts, cache successful results, tolerate missing scores, and never block
Letterboxd when either source fails.

## Letterboxd DOM reference

When scraping or mounting on Letterboxd pages, read
[`docs/letterboxd-dom/`](docs/letterboxd-dom/README.md) before inventing
selectors. Prefer IDs, `data-*` / `data-component-class`, metas, and JSON-LD
over layout classes. When the user provides a new saved HTML page, extend the
matching page doc (or add one) and link it from the catalog README.

| Doc | Page |
|-----|------|
| [README](docs/letterboxd-dom/README.md) | Catalog and conventions |
| [film-page.md](docs/letterboxd-dom/film-page.md) | `/film/{slug}/` (+ cast/crew/details/genres/releases tabs) |
| [review-page.md](docs/letterboxd-dom/review-page.md) | `/{username}/film/{slug}/` (standalone review + comments) |
| [profile-page.md](docs/letterboxd-dom/profile-page.md) | `/{username}/` (member profile overview) |
| [person-page.md](docs/letterboxd-dom/person-page.md) | `/{role}/{slug}/` (contributor person page, filmography, sort routes) |

## Conventions

- Use vanilla JavaScript ESM; do not introduce a framework or TypeScript unless
  explicitly requested.
- Import userscript APIs from `$`.
- Keep all classes, attributes, and storage keys in the `lbp` namespace.
- Make DOM mounting idempotent because Letterboxd may replace navigation or
  page sections dynamically.
- Prefer stable semantic selectors and data attributes over generated CSS
  module class names.
- Make every injected interface look and behave as close to Letterboxd's
  native UI as possible. Reuse its established colors, typography, spacing,
  section structure, control shapes, states, and interaction patterns before
  introducing custom visual language.
- Treat [`DESIGN.md`](DESIGN.md) as the visual source of truth for tokens,
  surfaces, type, motion, and anti-patterns. Cross-check new or restyled UI
  against `DESIGN.md`, the live Letterboxd site, and the settings panel in
  `src/features/settings/settings.css` before shipping.
- Preserve keyboard navigation, visible focus, ARIA relationships, responsive
  behavior, and `prefers-reduced-motion`.
- Escape or safely assign external text and URLs before inserting them into the
  DOM.
- Keep `@connect`, `@match`, and GM grants restricted to actual requirements.
- Do not imply affiliation with Letterboxd, Rotten Tomatoes, or Metacritic.

## Settings

Settings are stored under `lbp_settings`. The settings entry belongs in the
account dropdown immediately after the profile/avatar item (highlighted in brand
green) and is also available through `GM_registerMenuCommand`. Cache persistence
for film mini-profiles, user mini-profiles, person mini-profiles, Rotten
Tomatoes, Metacritic, and translations can be toggled per type on the Cache
settings tab.

Add defaults to `DEFAULT_SETTINGS`, normalize persisted values in
`src/core/settings.js`, and expose user-facing controls in
`src/features/settings/`.

## Localization

Supported UI locales are `en`, `ru`, `es`, `pt-BR`, `de`, `fr`, and `zh-CN`;
`auto` detects the browser language and falls back to English. Keep every
user-facing string in `src/i18n/locales/*.js` (one file per locale) and add
each new key to all seven locale files. Runtime helpers live in
`src/i18n/index.js`. Do not hardcode interface copy in feature modules.

Every localized README keeps its badges and language switcher inside the
`<!-- lbp:readme -->` … `<!-- /lbp:readme -->` block. The site docs parser
strips that block and requires the canonical heading structure in
`site/lib/sections.js`; update both together when headings change.

## Versioning

Update the project version with every completed change. Follow Semantic
Versioning and choose the increment according to the scope:

- **Major** (`X.0.0`) for incompatible behavior, storage migrations, or
  breaking changes that require user action.
- **Minor** (`0.X.0`) for new backward-compatible features or substantial
  enhancements.
- **Patch** (`0.0.X`) for bug fixes, styling adjustments, documentation,
  maintenance, and other backward-compatible small changes.

Keep the version synchronized in `package.json` and `package-lock.json`.
The userscript metadata and `SCRIPT_VERSION` are generated from
`package.json`; run `npm run build` after bumping the version to refresh all
root artifacts.

## Build and verification

Requires Node.js 22.

```bash
npm install
npm run dev
npm run build
npm run verify:artifacts
npm run ci

cd site
npm test
npm run build
```

`npm run build` runs two Vite passes: a readable, unminified build
(`letterboxd-plus.user.js` plus the shared `letterboxd-plus.meta.js`) and a
minified build (`letterboxd-plus.user.min.js`, no extra meta file). The
readable artifact is the primary install/update artifact and the only one that
may be published on Greasy Fork; the minified artifact lives in the repository
with its own update/download URLs. `verify:artifacts` checks dist ↔ root parity
for all three files, readable/minified formatting, size and metadata parity,
and that each artifact's URLs match its own filename.

After every source, style, metadata, or version change, run `npm run build` so
the root install artifacts stay synchronized. Before finishing, run
`npm run ci` and check diagnostics for edited files.

## Do not

- Hand-edit `letterboxd-plus.user.js`, `letterboxd-plus.user.min.js`, or
  `letterboxd-plus.meta.js`.
- Publish the minified artifact on Greasy Fork or point the readable artifact's
  `@updateURL` / `@downloadURL` at the minified file.
- Post-process the readable artifact with Terser; build both variants through
  Vite modes so the userscript header and bundled CSS stay correct.
- Commit `node_modules/`, `dist/`, or development-only update URLs.
- Scrape aggressively, retry indefinitely, or cache request failures as valid
  ratings.
- Break Letterboxd navigation, account menus, rating controls, or responsive
  layout.
