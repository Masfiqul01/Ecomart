# Search

How product search works on EcoMarket, from the navbar box to the
zero-result state. The ranking rules live in pure, unit-tested helpers
under `lib/`; components stay thin shells over them.

## Navbar search box

`app/components/SearchBox.tsx` drives the dropdown:

- **Under 2 characters** (or an empty box) the dropdown shows the
  shopper's **recent searches**, stored in `localStorage` via
  `lib/recent-searches.ts` (deduplicated, most recent first, capped,
  removable per item or all at once).
- **From 2 characters** it shows live product suggestions ranked by
  `rankSearchSuggestions` in `lib/search-suggestions.ts`, above any
  matching recent searches.

### Suggestion ranking

Each product title is scored against the normalized query:

| Match | Score |
| --- | --- |
| Title starts with the query | 3 |
| A word in the title starts with the query | 2 |
| Title merely contains the query | 1 |
| No match | excluded |

Ties keep catalog order, duplicates by product id are removed, and at
most `MAX_SEARCH_SUGGESTIONS` (6) suggestions render. The matched text
inside each title is highlighted using `splitMatchSegments`, which
splits a title into matched/unmatched segments (case-insensitive,
every occurrence) that always reassemble into the original title.

### Keyboard navigation

- `ArrowDown` / `ArrowUp` move the active suggestion (and recent
  searches), wrapping through the list.
- `Enter` opens the active item, or submits the typed query when
  nothing is active.
- `Escape` closes the dropdown.

## Marketplace results

Submitting a search lands on `/marketplace?search=<query>` (sort is
shareable too, via `?sort=`). Search result pages are `noindex` so
thin query URLs stay out of search engines, while category views
remain indexable.

### Zero results: "Did you mean"

When a search matches nothing, `ProductGrid` asks
`suggestSearchCorrection` (`lib/search-correction.ts`) for the closest
known catalog term — category and subcategory names — by Levenshtein
edit distance:

- Queries under 3 characters, exact term matches, and anything
  without a close neighbour get no suggestion.
- Short queries tolerate one typo; longer ones tolerate two.
- Multi-word queries are also compared word by word, so one mistyped
  word in a phrase still finds its term.

A confident correction renders as a "Did you mean …?" link to the
corrected marketplace search, next to the usual browse/deals recovery
actions.

## Shareable filter links

Marketplace and category pages (groceries, organic, electronics)
carry their quick-pick filters in the URL so a filtered view can be
shared and survives the back button:

- `?min=` / `?max=` — price band (`lib/price-range-url.ts`)
- `?rating=` — minimum rating floor, 3 or 4 (`lib/rating-filter-url.ts`)
- `?vendor=` — one vendor id (`lib/vendor-filter-url.ts`); category
  pages show vendor chips, and the marketplace honours the same
  parameter with a clear-filter notice
- `?sort=` — sort order; the default sort is omitted

Every chip link preserves the other active parameters, so filters
compose instead of resetting each other. Hand-edited values outside
the offered options are dropped rather than seeding a filter state
the chips cannot show. The vendors directory follows the same
pattern with `?q=`, `?sort=`, `?verified=1`, `?minRating=` and
`?minProducts=` (`lib/vendor-directory.ts`), including count badges
scoped to the current search.

When two or more marketplace filters stack up, a "Clear all filters"
link (`lib/marketplace-filters.ts`) drops category, price, rating and
vendor in one tap while keeping the typed search and chosen sort; the
same clear-all is offered from the empty-results state. Above the
grid, a summary chip row names each active marketplace filter
(category, price band, rating floor, one vendor). Category pages
(groceries, organic, electronics) offer the same clear-all when two
or more of price, rating and vendor stack up
(`lib/category-filters.ts`), keeping the chosen sort.
Vendor chip rows cap at the eight fullest shops (the active shop is
always kept): the marketplace row expands to every vendor on demand,
and category rows point at the sidebar filter for the rest. The
vendors directory names each active filter in a summary chip row
above the results, and each chip is a link that removes only that
filter, keeping the rest and the sort.

## Tests

- `lib/search-suggestions.test.ts` — ranking, limits, highlighting.
- `lib/recent-searches.test.ts` — dedupe, cap, parsing.
- `lib/search-correction.test.ts` — edit distance, suggestion rules.
- `lib/price-range-url.test.ts`, `lib/rating-filter-url.test.ts`,
  `lib/vendor-filter-url.test.ts` — filter link building/parsing.
- `lib/vendor-directory.test.ts` — directory search, sort and floors.
- `lib/marketplace-filters.test.ts` — clear-all counting, links and labels.
- `lib/category-filters.test.ts` — category clear-all counting and links.
