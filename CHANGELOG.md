# Changelog

All notable changes to EcoMarket are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), grouped by day
while the project is pre-1.0 in public releases.

## 2027-01-02

### Added

- The deals page counts deals per category on its tabs and summarises
  the visible list above the grid (total, in stock, highest in-stock
  discount), offers "Show all deals" from the empty state, and lets
  shoppers retry after a load error.
- Support links shipping, returns and payment help, and its WhatsApp
  and email contacts are one-tap links; the footer shows the same
  support contact details.
- The policies page points questions to support, and the about page
  guides visitors to vendors, deals and Cash on Delivery payment.
- A shared wishlist summarises how many products loaded, how many are
  in stock and their live total, names any that are no longer
  available, and shows the saving on discounted cards.
- Order confirmation reminds shoppers how Cash on Delivery and
  returns work; the empty cart offers deals and the wishlist.

### Fixed & accessibility

- Footer Return Policy and Terms links land on their own policy
  sections instead of the top of the page / vendor terms.
- Deal category tabs expose their pressed state, and copying the
  promo code is announced to assistive technology.
- About, support and policies pages carry their own titles,
  descriptions, canonical URLs and Open Graph tags.

## 2027-01-01

### Added

- The marketplace names each active filter (category, price band,
  rating floor, one vendor) in a summary chip row above the grid,
  and offers "Clear all filters" from the empty-results state too.
- Groceries, organic and electronics pages offer "Clear all
  filters" when two or more of price, rating and vendor stack up,
  keeping the chosen sort.
- Vendors directory summary chips each clear only their own filter,
  keeping the rest and the sort.
- The wishlist "biggest price drop first" sort only appears when at
  least one proven drop exists, with the count in its label.
- The comparison page can copy a plain-text summary naming each
  product and price, the proven cheapest-per-unit savings, and the
  share link.
- Printed product specs list the variant options (with price
  differences) instead of the interactive selector buttons.
- Marketplace summary chips (search included) and category-page
  summary chips each remove only their own filter; category empty
  results offer "Clear all filters" too.
- The wishlist header shows the total proven price-drop savings
  since items were saved.
- The comparison summary can be shared on WhatsApp, and printed
  specs mark the currently selected variant option.

### Fixed & accessibility

- The cart Undo progress bar dims while the countdown is paused.
- Checkout announces "Loading saved addresses…" to assistive
  technology while the saved-address skeleton shows, then how many
  saved addresses loaded.
- The cart Undo countdown is a labelled progressbar with seconds
  left (and paused state) for assistive technology.

## 2026-12-31

### Added

- The marketplace offers "Clear all filters" when two or more of
  category, price, rating and vendor stack up, keeping the typed
  search and chosen sort.
- Marketplace vendor chips expand to show every shop; category
  vendor chips cap at the eight fullest shops, always keeping the
  active one, with a pointer to the sidebar filter for the rest.
- The vendors directory names each active filter in a summary chip
  row above the results.
- Cart Undo banners show a progress bar shrinking with the live
  countdown.
- Checkout shows a loading skeleton while saved addresses load, so
  the form no longer jumps when they pop in.
- The wishlist can sort by biggest price drop since saving, using
  the same proven snapshots as the price-drop badges.

### Fixed & accessibility

- Two-factor controls in account settings are described for
  assistive technology, the code field announces errors, and it
  accepts one-time-code autofill.

## 2026-12-30

### Added

- The marketplace gained vendor quick-pick chips with product counts,
  matching the category pages; the active shop is named in words and
  chip links preserve search, category, sort, price and rating.
- Category vendor chips now show each shop's product count too.
- The vendors directory offers "Clear all filters" when two or more
  filters stack up (sort is kept), including from the empty state.
- Cart Undo banners count down live, pausing while hovered or
  focused and resuming where they left off.
- The checkout default-address notice stays dismissed for the rest
  of the browser session once closed.
- Printed invoices number their lines; printed product specs keep
  the sticky buy bar and action buttons off paper.
- Product cards show the wishlist price-drop amount beside the
  percent, matching the wishlist page.

### Fixed & accessibility

- Account settings notification switches are named and described
  for assistive technology, with a visible explanation per switch.

## 2026-12-29

### Added

- Groceries, organic and electronics pages gained vendor quick-pick
  chips linking to shareable `?vendor=` URLs; price and rating chip
  links now preserve the vendor filter instead of resetting it.
- The marketplace honours `?vendor=` links too, with a clear-filter
  notice, composing with search, category, sort, price and rating.
- The vendors directory can filter by product count
  (`?minProducts=10` / `50`) with count badges, and its search form
  now keeps the verified/rating/size filters when resubmitted.
- The comparison table's cheapest-per-unit badge now says how much
  it saves per 100ml / 100g / item against the next-cheapest.
- Printed order invoices name the item and line count in the header.
- Printed product specs name the seller, delivery estimate and live
  listing URL, and keep related/recently-viewed rails off paper.
- Product cards badge a wishlist price drop since saving, matching
  the wishlist page.

### Fixed & accessibility

- Cart Undo banners hint at the 10-second auto-dismiss and say when
  hovering or focusing pauses it.
- The checkout default-address notice can be dismissed.
- Account settings: show-password exposes pressed state, notification
  switches show a keyboard focus ring, avatar button focus ring.

## 2026-12-28

### Added

- Groceries, organic and electronics pages accept shareable
  `?vendor=` links that seed the sidebar vendor filter.
- The marketplace gained rating quick-pick chips linking to
  shareable `?rating=` URLs that compose with search, category,
  sort and price band.
- Vendor directory rating pills show how many vendors meet each
  floor for the current search.
- The comparison table badges the cheapest price per unit within
  each comparable pack-size measure.
- Checkout now says when the default saved address was prefilled.
- Printed order invoices show delivery progress steps instead of
  the raw status.
- Wishlist items saved on this device remember their price at
  saving and badge a later price drop.

### Fixed & accessibility

- Cart Undo banners auto-dismiss after 10 seconds, pausing while
  hovered or keyboard-focused.
- Admin panel tabs, revenue range toggle and notifications button
  expose pressed/expanded state; vendor approve/reject icon
  buttons name the vendor.

## 2026-12-27

### Added

- The vendors directory can filter by minimum rating
  (`?minRating=4` / `4.5`) with shareable pills that compose with
  search, sort and the verified-only toggle.
- Removing a cart item now offers an Undo, matching save-for-later.
- Flash deals keep sold-out deals visible but sorted last, with a
  "Hide sold-out deals" toggle on the deals page.
- Checkout auto-applies the default saved address when the shipping
  form is untouched; anything typed is never overwritten.
- The comparison table shows a price-per-unit hint (per 100ml /
  100g / item) only when at least two pack sizes parse to the same
  measure.
- Groceries, organic and electronics pages gained rating quick-pick
  chips linking to shareable `?rating=` URLs that preserve the sort
  and price band.
- Product pages gained a Print spec action with print CSS that
  drops the site header and footer.

### Fixed & accessibility

- Order invoices now explain the difference between the item
  subtotal and the charged total with one honest combined row
  (shipping/tax/charges or discounts/adjustments).
- Vendor dashboard chart toggle, inventory low-stock filter and
  vendor order/customer tabs expose their pressed state to
  assistive technology.

## 2026-12-26

### Added

- Groceries, organic and electronics pages gained the marketplace
  price quick-pick chips, linking to shareable `?min=&max=` bands that
  preserve the active sort and can be cleared in one tap.
- Checkout can fill the shipping form from a saved address in the
  address book (default first, typed email kept).
- Orders gained a Print Invoice action; invoice HTML now escapes
  catalogue text and shows status and subtotal.
- Saving a cart item for later offers an Undo that restores the exact
  line (quantity and variant) and wishlist state.
- The vendors directory shows how many verified vendors match, and
  its result line names the verified filter when it is on.
- Search "did you mean" corrections now cover catalogue brands.
- The comparison table shows brand and pack size rows.

### Fixed & performance

- Flash deal cards no longer claim an invented "% Sold": the bar now
  shows the honest share of stock left, with a progressbar role and a
  disabled Add button when sold out.
- The quick-view modal is lazy-loaded in the recently-viewed and
  related-products rails, matching the product grid.
- Filter pills and order tabs expose their pressed state to
  assistive technology.

## 2026-12-25

### Added

- Marketplace price quick-pick chips (Under \u09F3500, \u09F3500\u20131,000,
  \u09F31,000\u20135,000, \u09F35,000+) linking to the shareable
  `?min=&max=` filter, with the active band highlighted.
- Checkout shipping now validates name, street and postal code inline
  after the field is left, alongside the existing email/phone checks.
- Stock urgency everywhere it helps: critically-low badge on product
  cards, urgency copy in the comparison table, and stock state beside
  search suggestion prices.
- Vendors directory "Verified vendors only" toggle (`?verified=1`),
  preserving the active search and sort.
- Cart summary shows the estimated delivery window; the navbar gained
  a compare icon with a live selection count badge.
- Product pages show a recently-viewed rail below related products,
  excluding the product being viewed.

### Fixed & performance

- A stale catalogue `salePrice` at or above the regular price no
  longer raises the effective price.
- The quick-view modal is lazy-loaded out of the product grid bundle.

## 2026-12-24

### Added

- Shareable marketplace price filters: `/marketplace?min=100&max=500`
  narrows the listing, survives category switches, and shows a clear
  action while active.
- Stock urgency copy on product pages: three or fewer left now reads
  "Only X left — order soon", on top of the existing low-stock tier.
- The comparison page's "Differences only" toggle persists in the URL
  (`?diff=1`), so shared compare links open in the same view.
- Search product suggestions show the live price next to each title.
- Shared wishlist recipients can add single items to their cart, not
  just add-all; cart rows gained "Save for later" into the wishlist.
- Vendors directory always shows its shop count, with a clear-search
  action in the empty state.
- Checkout shipping shows inline email/phone format errors after the
  field is left, and the order confirmation page explains the next
  steps (confirmed, packed, on its way).

### SEO & CI

- `robots.txt` now also disallows `/cart` and `/checkout/`.
- CI caches `.next/cache` between runs, keyed on the lockfile and
  app sources.

## 2026-12-23

### Added

- Vendors directory search and sorting: filter shops by name from
  `/vendors?q=...` and sort by sales, rating, product count or name
  via `?sort=...`, both shareable in the URL; the footer now links
  to the directory.
- "Did you mean" corrections on zero-result marketplace searches,
  suggesting the closest catalog term for a mistyped query.
- "Differences only" toggle on the comparison page, hiding rows
  where every compared product matches.
- Shared wishlist recipients can add every in-stock item to their
  cart in one tap, with out-of-stock items skipped and reported.

### Accessibility, SEO & CI

- Breadcrumb structured data on product pages and a product
  ItemList on vendor shop pages, alongside the existing schema.
- Checkout shipping form labels are now associated with their
  inputs, with browser autocomplete hints on every field.
- CI cancels superseded runs when a newer push lands on the same
  branch, and `docs/SEARCH.md` documents search ranking, keyboard
  navigation and corrections.

## 2026-12-22

### Added

- The delivery district chosen on a product page is now remembered across
  product pages and prefilled at checkout, where the district is picked
  from the same delivery-zone list so estimates match the address.
- Search dropdown keyboard navigation (arrow keys, Enter, Escape) with
  the matched text highlighted in product suggestions.
- Sticky mobile add-to-cart bar on product pages once the main actions
  scroll out of view.
- Vendors directory at `/vendors` listing seller shops with ratings and
  product counts, included in the sitemap.
- "Best value" badge on the comparison page, scoring price and rating
  together.
- Shareable wishlist links: the Share List button copies a link to a
  read-only shared wishlist view with live prices and stock.
- Order confirmation page after checkout showing the order number, with
  links to order tracking and continued shopping.

### Accessibility, SEO & performance

- Quantity stepper buttons now name their product for screen readers.
- Sitemap product entries carry real last-modified dates.
- Home section images sized for their actual mobile slots.

## 2026-12-21

### Added

- District delivery estimator on product pages and in checkout review:
  pick a district to see the zone fee (inside Dhaka, Dhaka Division, or
  nationwide), free delivery over ৳2,000, and the expected arrival window.
- Shareable comparison links (`/compare?ids=...`) with a copy-link button;
  opening a shared link loads that selection, and each compared product
  now has an add-to-cart action.
- Live product suggestions in the search dropdown, ranked by title
  relevance above recent searches.
- Shareable sort URLs on the groceries, organic, and electronics pages,
  matching the marketplace.
- Promo code validation in checkout order review, reusing the cart rules.

### Fixed

- Compare tray no longer overlaps the mobile Filters button.

### Accessibility & performance

- Small muted labels in orders and auth screens raised to AA contrast.
- Below-the-fold newsletter section split out of the home page bundle.

## 2026-12-20

### Added

- Product comparison: compare up to three products from the product page,
  with a floating compare tray and a side-by-side comparison page at
  `/compare` highlighting the lowest price and top rating.
- Recent searches in the navbar search box, with per-item removal and
  clear-all.
- Shareable marketplace sort URLs (`?sort=price-low-high` and friends),
  preserved across category links.
- Active filter chips with one-click clear on category pages.
- Promo code validation in the cart summary with inline error/success
  feedback and an applied-code chip.
- Footer trust links for secure payment, carbon-neutral delivery,
  30-day returns and support, plus Compare and Track Your Order links.

### Fixed

- Active filter count now compares against each page's initial price
  range instead of a hard-coded maximum.
- Vendor signup API now requires JSON and caps request size, matching
  the orders API.
- Account deletion API no longer leaks internal error details.

### Accessibility & performance

- Descriptive labels for gallery thumbnails, vendor cover photos and
  product upload previews.
- Navbar avatar image now declares its display size.

## 2026-12-19

### Added

- Shared cart totals with a free-shipping progress hint on the cart page.
- Order tracking timeline in account orders.
- Back-in-stock "notify me" subscriptions on out-of-stock products.
- Flash sale countdown end-state and empty-search recovery actions.
- Architecture and deployment documentation.

### Fixed

- Product and vendor sharing now uses canonical URLs without tracking
  parameters.

### SEO

- Per-page metadata for flash deals, marketplace search/category views
  and vendor profiles.

## 2026-12-18

### Added

- Loading skeletons, error boundaries, a helpful 404 page with search,
  wishlist move-all-to-cart, delivery date estimates and a promo code
  banner on the deals page.
- GitHub issue/PR templates, Dependabot and a contributing guide.
- Organization and WebSite structured data.

### Changed

- Framework security update (Next.js 16.5.1, React 19.3.1) and removal
  of the unused Firebase integration.

## 2026-12-17

### Added

- GitHub Actions CI, Vitest unit tests, skip-to-content link, product
  metadata with JSON-LD and Open Graph images.
- Site URL resolution so production SEO output never points at
  localhost.

### Fixed

- Lazy Supabase client creation so builds pass without credentials.
