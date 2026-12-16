# Person (contributor) page DOM map

Reference for Letterboxd **contributor / person** pages such as
`/actor/{slug}/`, `/director/{slug}/`, and `/cinematography/{slug}/`.

| | |
|--|--|
| **URL** | `https://letterboxd.com/{role}/{slug}/` (two path segments) |
| **Role roots** | `actor`, `director`, `writer`, `cinematography`, and other credit roles; reject reserved site roots |
| **Sample** | `/actor/tom-hanks/` (193 credits), `/director/denis-villeneuve/`, `/cinematography/roger-deakins/` |
| **Captured** | 2026-12-16 (live DOM, logged-in browser) |
| **Consumers** | `src/api/letterboxd-person.js`, `src/api/person-profile.js`, `src/features/person-mini-profile/`, `src/features/cast/`, `src/features/crew/` |

Sort and display sub-paths use the same page template, e.g.
`/{role}/{slug}/by/rating/` (highest average rating first),
`/{role}/{slug}/by/release/` (newest first), `/{role}/{slug}/by/name/`, and
`/{role}/{slug}/by/release-earliest/`.

All credits are rendered in the initial DOM without pagination; larger
filmographies can make the HTML heavy. Personal progress is present only for
logged-in viewers.

---

## 1. Page identity and header

| Field | Preferred source | Fallback | Stability | Notes |
|-------|------------------|----------|-----------|-------|
| Page type | `body.screen-contributor` with `screen-contributor-{role}` | URL role segment | high | Role root is the first URL segment |
| Main root | `main#content` / `article.page-layout-production-child-page` | — | high | Missing on challenge/error pages |
| Person name | `h1.contextual-title .name` | `ContributorSidebar[data-contributor-name]`, page title, link text | high | Example: `Tom Hanks` |
| Role heading | `h1.contextual-title .context` | URL role segment | medium | Localized text, e.g. `Films starring ` / `Films directed by ` — do not match English copy |
| Person link | `ContributorSidebar[data-contributor-link-url]` | current path | medium | Canonical `https://letterboxd.com/{role}/{slug}/` |
| TMDB id | `.js-tmdb-person[data-tmdb-id]` | — | medium | Optional |

## 2. Portrait and biography

| Field | Preferred source | Fallback | Stability | Notes |
|-------|------------------|----------|-----------|-------|
| Portrait URL | `.js-tmdb-person[data-image]` (`img.js-tmdb-person` inside `.contributor-image`) | `img.js-tmdb-person[src]` | high | Allow only `https:` URLs on `a.ltrbxd.com` / `image.tmdb.org` |
| Biography | `.sidebar .js-tmdb-bio.condenseable p`, `.sidebar .js-tmdb-bio:not(.condensed) p` | `.sidebar .bio p` | high | Join paragraph text, remove `.condense_control` (`×` / `more`), collapse whitespace; skip the separate `.condensed` copy to avoid duplicates |
| TMDB link | `.bio .text-footer a.micro-button[href]` | — | low | Display only; not required by mini-cards |

## 3. Watched progress

| Field | Preferred source | Fallback | Stability | Notes |
|-------|------------------|----------|-----------|-------|
| Watched count | `section.progress-panel[data-count]` | `.progress-panel .progress-count` | high | Integer string, e.g. `8` |
| Total credits | `section.progress-panel[data-total]` | `.progress-panel` text (`of 193`) | high | Integer string, e.g. `193` |
| Percentage | `.progress-percentage` | derive from count/total | medium | Display only |
| Panel root | `section.progress-panel` | — | high | Absent when not applicable; omit the progress block rather than showing zeros |

## 4. Filmography grid

| Field | Preferred source | Fallback | Stability | Notes |
|-------|------------------|----------|-----------|-------|
| Grid | `.poster-grid > ul.grid > li.griditem` | `li.griditem` | high | All credits are present in one response |
| Credit root | `li.griditem .react-component[data-component-class="LazyPoster"][data-item-slug]` | `[data-item-slug]` inside `li.griditem` | high | Each grid item has one film |
| Film slug | `data-item-slug` | `data-item-link` path `/film/{slug}/` | high | Lowercase slug |
| Film link | `data-item-link` | `/film/{slug}/` | high | Same-origin `/film/…/` path |
| Full title | `data-item-full-display-name` / `data-item-name` | `.frame-title` text | high | Format `Title (Year)` |
| Year | trailing `(YYYY)` in full title | — | high | Numeric release year; may be future for upcoming credits |
| Role label | `li.griditem[data-original-title]` | — | medium | Actor pages include `Title (Year) as Character`; text is localized |
| Poster URL | `img.image[src]` / `srcset` after hydration | `data-src` | medium | Raw HTML often only has the `empty-poster` placeholder; resolve selected films via the lazy-poster endpoint below |
| Poster cache key | `data-resolvable-poster-path` JSON `cacheBustingKey` | `data-cache-busting-key` | medium | Query key for `/film/{slug}/poster/std/150/?k=…`, which returns JSON `{ url, url2x }` with real CDN poster URLs |
| Detail endpoint | `data-details-endpoint` | `/film/{slug}/json/` | medium | Used by other film-card features, not the person card |

## 5. Sorting routes

The person page controls a sort menu with `/by/…/` and `/popular/…/` links:

| Route | Order |
|-------|-------|
| Base `/{role}/{slug}/` | Popularity (all time) |
| `/{role}/{slug}/by/rating/` | Average Letterboxd rating, highest first |
| `/{role}/{slug}/by/rating-lowest/` | Average Letterboxd rating, lowest first |
| `/{role}/{slug}/by/release/` | Release date, newest first |
| `/{role}/{slug}/by/release-earliest/` | Release date, earliest first |
| `/{role}/{slug}/by/name/` | Film name |
| `/{role}/{slug}/by/billing/` | Billing order |

Sorted routes return the same `.poster-grid` / `LazyPoster` markup with the
same attributes. They do **not** expose numeric average scores in the HTML —
only the ordering. The person mini-card therefore uses `/by/rating/` for its
best-rated list without scores.

## 6. Limitations and notes

- Person pages expose no JSON-LD `Movie`/`Person` block on the captured pages;
  parse the visible DOM and data attributes.
- Heading and tooltip text follow the Letterboxd page locale; attribute values
  (`data-item-slug`, `data-item-full-display-name`, `data-count`,
  `data-total`) remain structural.
- A Cloudflare challenge response has no `main#content`, no
  `h1.contextual-title`, and no `.poster-grid`; treat it as a failed fetch and
  never cache it.
- Recent films are derived from the filmography years locally; `/by/rating/`
  is an extra request only used for the best-rated list. A failed sorted-page
  request must not be cached as an empty best-rated list.
- Raw filmography HTML carries lazy poster placeholders, not final CDN poster
  URLs. Resolve only the selected recent/best films through
  `/film/{slug}/poster/std/150/?k={cacheBustingKey}` (JSON `url` / `url2x`)
  and ignore `empty-poster` placeholder URLs.
