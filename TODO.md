# TODO.md — Letterboxd Plus backlog

Planned work for Letterboxd Plus. This file is the single source of truth for
what to do next; git history is the record of what shipped. Keep it accurate —
an agent or contributor should be able to pick the next task from here without
re-reading the whole codebase.

- Rules and conventions: [`AGENTS.md`](AGENTS.md)
- Visual language: [`DESIGN.md`](DESIGN.md)
- Letterboxd DOM notes: [`docs/letterboxd-dom/`](docs/letterboxd-dom/README.md)

## How to work a task

1. **Select** — pick the highest-priority task in **In progress** or **Up
   next**, or the task the user named. Respect `Blocked by`.
2. **Plan before coding** — write the goal, files to touch, approach, risks,
   acceptance criteria, and verification. Use plan mode for anything beyond a
   trivial fix and wait for approval; for small fixes, record the plan in the
   task itself. Resolve unclear requirements with the user first.
3. **Implement** — follow [`AGENTS.md`](AGENTS.md) and stay inside the task
   scope.
4. **Verify** — run `npm run ci`. For UI changes also check the affected live
   Letterboxd page, keyboard/focus behavior, responsive layout, and reduced
   motion.
5. **Ship** — bump the version, run `npm run build`, then update the task
   (status, notes, commit/PR link) and move it to **Done**.

Do not report a task complete while a verification step is failing or was
skipped. If a task grows beyond its original scope, split it and record the
new task before continuing.

## Task format

Use `LBP-###` IDs and never renumber them. Keep fields in this order:

| Field | Meaning |
|-------|---------|
| **Priority** | `P0` blocker · `P1` next release · `P2` normal · `P3` nice-to-have |
| **Area** | `core`, `api`, `ratings`, `cast`, `crew`, `film-mini-profile`, `user-mini-profile`, `translate`, `settings`, `i18n`, `docs`, `build` |
| **Status** | `todo`, `planned`, `in progress`, `blocked`, `done` |
| **Blocked by** | Task IDs or external input; `—` when none |
| **Context** | Why the task exists, current behavior, and links to files/docs/commits |
| **Approach** | Intended steps, modules to touch, alternatives ruled out |
| **Scope** | What is in and out; split work that is too large |
| **Plan** | Filled before implementation; link the approved plan |
| **Acceptance** | Observable checks that prove completion; use checkboxes |
| **Verify** | Commands and manual checks |
| **Risks / open questions** | Unknowns, dependencies, decisions still needed |

Write each task like a small implementation plan, not a one-line reminder. The
next agent should be able to start from the task alone; prefer more detail over
brevity, and record open questions when the approach is not settled yet.

```markdown
### LBP-000 — Imperative task title

- **Priority:** P2 · **Area:** core · **Status:** todo
- **Blocked by:** —
- **Context:** current behavior, why it matters, links to files/docs/commits.
- **Approach:** intended steps, modules to touch, alternatives ruled out.
- **Scope:** what is in and out.
- **Plan:** _(fill before implementation)_
- **Acceptance:**
  - [ ] ...
- **Verify:** `npm run ci`; ...
- **Risks / open questions:** unknowns, dependencies, decisions needed.
```

## At a glance

| ID | Task | Priority | Area | Status |
|----|------|----------|------|--------|
| LBP-001 | Document list, diary, and search pages | P2 | docs | todo |
| LBP-002 | Add parser tests | P2 | api | todo |
| LBP-003 | Add a release QA checklist | P2 | docs | todo |
| LBP-004 | Docked settings side panel with live previews | P1 | settings | done |
| LBP-005 | Page spotlight for hovered settings | P2 | settings | done |
| LBP-006 | Refresh the project favicon | P2 | docs / build | done |
| LBP-007 | Cast and crew person mini-cards | P1 | cast / crew | done |

## In progress

_None._

## Up next

### LBP-001 — Document list, diary, and search pages in the DOM reference

- **Priority:** P2 · **Area:** docs · **Status:** todo
- **Blocked by:** saved Letterboxd HTML for those pages
- **Context:** [`docs/letterboxd-dom/README.md`](docs/letterboxd-dom/README.md)
  still lists list, diary, and search as `TODO (send HTML)`. Film mini-cards
  already run on these pages, so the stable poster-card selectors should be
  written down instead of rediscovered.
- **Plan:** _(fill before implementation)_
- **Acceptance:**
  - [ ] Add page doc(s) under `docs/letterboxd-dom/` for list, diary, and
        search pages.
  - [ ] Update the catalog row from `TODO (send HTML)` to `Documented`.
  - [ ] Cross-check selectors against saved HTML and the live site.
  - [ ] Note the sample page and capture date in the doc footer.
- **Verify:** links resolve; every documented selector matches the saved page.

### LBP-002 — Add automated tests for external parsers

- **Priority:** P2 · **Area:** api · **Status:** todo
- **Blocked by:** —
- **Context:** `npm run ci` only builds and verifies artifacts. The parsers
  in `src/api/` (Rotten Tomatoes, Metacritic, film profile, user profile,
  Google Translate) are exercised manually, so selector or markup changes can
  silently break scores and mini-cards.
- **Plan:** _(fill before implementation)_
- **Acceptance:**
  - [ ] Use Node's built-in `node:test`; do not add a runtime dependency.
  - [ ] Add sanitized fixtures under `test/fixtures/` — no personal data.
  - [ ] Cover success, missing-score, and provider-error responses for each
        provider.
  - [ ] Run the suite from `npm run ci`.
  - [ ] Document the test command in `README.md` and `AGENTS.md`.
- **Verify:** `npm test`; `npm run ci` fails when a parser assertion breaks.

### LBP-003 — Add a release QA checklist

- **Priority:** P2 · **Area:** docs · **Status:** todo
- **Blocked by:** —
- **Context:** UI, cache, and localization regressions are currently caught by
  hand with no documented pass. A checklist makes releases repeatable and gives
  the acceptance step in this file something concrete to run.
- **Plan:** _(fill before implementation)_
- **Acceptance:**
  - [ ] Add `docs/qa-checklist.md`.
  - [ ] Cover ratings, cast/crew, both mini-cards, translation, every settings
        tab, cache limits, and provider failure states.
  - [ ] Include a locale pass for all seven languages plus `auto` fallback.
  - [ ] Link it from `README.md` (Development) and `AGENTS.md`.
- **Verify:** the checklist can be followed start to finish on a fresh install.

## Ideas

Not scheduled and not approved. Do not start these without a product decision.

- **IDE-001 — IMDb as a third rating provider.** Needs a terms/API review, a
  new cache key, and matching rules against Letterboxd's TMDB identifier.
- **IDE-002 — Export and import settings and cache.** Useful for migrating
  browsers; needs a schema version and validation on import.
- **IDE-003 — Per-provider cache durations.** The Cache tab currently exposes
  one retention value for every source; split it only if users need different
  freshness per provider.

## Done

Recently shipped. Older entries live in git history; remove entries once they
stop being useful.

### LBP-007 — Cast and crew person mini-cards

- **Priority:** P1 · **Area:** cast / crew · **Status:** done in v0.27.2
- **Blocked by:** —
- **Context:** Enhanced Cast and Crew cards already load portraits from public Letterboxd person pages, but hovering them did nothing while film and member mini-cards existed. Person pages expose a portrait, bio, watched progress, the full filmography in one response, and a rating-sorted route (`/by/rating/`), enabling a fast mini-card without extra scraping.
- **Approach:** Add `src/api/person-profile.js` parsing base person pages and rating order through the shared queued loader in `letterboxd-person.js`, with in-memory base summaries and a `person:mini:v2:` cache under a new `person` cache type. Poster URLs for selected recent/best films are resolved from Letterboxd's `/film/{slug}/poster/std/150/` JSON endpoint because raw person HTML only has lazy placeholders. Add `src/features/person-mini-profile/` for skeleton/card rendering, hover/context/keyboard popovers, nested film mini-cards from poster links, and Film-tab settings with live preview and spotlight. Add strings to all seven locales.
- **Scope:** In: enhanced cast/crew triggers, bio/progress, recent films (year not later than current year), best-rated Letterboxd order without numeric scores, nested film cards, keyboard access, cache controls, docs. Out: non-enhanced person links, preloading, numeric scores, other pages.
- **Plan:** Local superpowers design and implementation plans (ignored by git under `docs/superpowers/`) executed inline; approach A (base person page plus `/by/rating/`).
- **Acceptance:**
  - [x] Person mini-card opens from hover, right-click (shared open mode), and keyboard focus on enhanced cast/crew cards.
  - [x] Shows portrait, name, bio, watched progress, recent films, and best-rated order with skeleton and error states.
  - [x] Poster links open nested film mini-cards; leaving back into the person card keeps both alive; existing user-card nesting still works.
  - [x] Keyboard Tab/Shift+Tab/Escape flow, focus return, and reduced-motion behavior verified.
  - [x] Film-tab settings, live preview, spotlight, per-type cache entity/meter/clear, and seven locales implemented.
  - [x] `docs/letterboxd-dom/person-page.md` and all localized READMEs updated.
- **Verify:** `npm run ci`, `cd site && npm test && npm run build`; live Letterboxd checks in the user's browser covered parser output, partial `/by/rating/` failure (not cached), hover/context/keyboard flows, nested cards, settings preview, and cache stats/clear.
- **Risks / open questions:** Letterboxd DOM may change; the rating-sorted order can include low-vote titles and numeric scores are intentionally not shown. Person pages can be large, so requests are queued, cached, and never preloaded. Scores later would require per-film JSON requests.
- **Release:** [v0.27.0 feature](CHANGELOG.md#0270---2026-12-16); [v0.27.1 poster fix](CHANGELOG.md#0271---2026-12-16); [v0.27.2 click fix](CHANGELOG.md#0272---2026-12-16).

### LBP-006 — Refresh the project favicon

- **Priority:** P2 · **Area:** docs / build · **Status:** done in v0.26.3
- **Blocked by:** —
- **Context:** The site and README badges shared [`favicon.svg`](site/src/assets/favicon.svg), while userscript metadata used Letterboxd's favicon. [X Plus](https://github.com/NemoKing1210/x-plus) uses one project SVG across those surfaces.
- **Approach:** Adapt the rounded gradient tile and distinct plus from X Plus using Letterboxd's palette and three colored dots.
- **Scope:** Project branding on the site, in README badges, and in userscript metadata.
- **Plan:** Update `site/src/assets/favicon.svg` and the `@icon` source in `vite.config.js`, bump the patch version, and regenerate all three install artifacts.
- **Acceptance:**
  - [x] The SVG is legible at browser tab size and retains the three brand colors.
  - [x] The site, READMEs, and all generated `@icon` entries reference the shared SVG.
- **Verify:** `npm run ci`, `npm --prefix site test` (24 passed), and `npm --prefix site run build` passed on Node 22. Checked the icon at 16 px in Edge and verified references in 23 built pages, seven READMEs, and three install artifacts.
- **Risks / open questions:** The raw GitHub URL serves the new SVG when this change reaches `main`.
- **Release:** [v0.26.3 changelog](CHANGELOG.md#0263---2026-12-14).

- **v0.26.2** — Added the project website (`site/`, Eleventy) in the Letterboxd
  visual style: localized landing, docs from the seven READMEs, updates from
  `CHANGELOG.md`, GitHub Pages workflow, CI site job, and README website
  badges/favicon.
- **v0.26.1** — Split build artifacts: readable `letterboxd-plus.user.js` for
  Greasy Fork and minified `letterboxd-plus.user.min.js` with its own update
  URLs; artifact verification now checks formatting, sizes, metadata, and URLs.
- **v0.26.0** — **LBP-005:** Hovering or focusing a setting row highlights its
  real page block, reveals hidden blocks through the live-preview pipeline, and
  outlines the matching part of each preview card.
- **v0.25.2** — Remove the logo mark from the settings header.
- **v0.25.1** — Remove badges from settings tab items.
- **v0.25.0** — **LBP-004:** Docked settings side panel with search, resizable
  width, live previews for every section, hints, persistent UI state, and
  redesigned About/Cache views across all seven locales.
- **v0.24.3** — Keep settings inputs inside field cards.
- **v0.24.2** — Sticky **Show Less** control for long cast lists.
- **v0.23.1** — Screenshots, security policy, localized READMEs, and an RT
  score parsing fix.
