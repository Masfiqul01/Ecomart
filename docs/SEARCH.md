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

## Tests

- `lib/search-suggestions.test.ts` — ranking, limits, highlighting.
- `lib/recent-searches.test.ts` — dedupe, cap, parsing.
- `lib/search-correction.test.ts` — edit distance, suggestion rules.
