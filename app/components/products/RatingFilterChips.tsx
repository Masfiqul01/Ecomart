import Link from "next/link";
import { Star } from "lucide-react";
import {
  buildCategoryRatingHref,
  RATING_FILTER_OPTIONS,
} from "@/lib/rating-filter-url";
import { DEFAULT_SORT } from "@/services/product.service";

type RatingFilterChipsProps = {
  /** Category page the chips link back to, e.g. "/groceries". */
  pathname: string;
  /** Rating floor currently in the URL (0 = any rating). */
  activeRating: number;
  /** Current URL params preserved across chip links. */
  sort?: string | null;
  min?: string | null;
  max?: string | null;
  /** Current ?vendor= id, preserved across chip links. */
  vendor?: string | null;
};

/**
 * Quick-pick rating floors for category pages: plain links to
 * shareable ?rating= URLs that keep the active sort and price band.
 */
export function RatingFilterChips({
  pathname,
  activeRating,
  sort,
  min,
  max,
  vendor,
}: RatingFilterChipsProps) {
  return (
    <div className="mb-6">
      <nav aria-label="Shop by rating" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-on-surface-variant">Rating:</span>
        {RATING_FILTER_OPTIONS.map((option) => {
          const active = activeRating === option.value;
          return (
            <Link
              key={option.value}
              href={buildCategoryRatingHref(
                pathname,
                option.value,
                { sort, min, max, vendor },
                DEFAULT_SORT
              )}
              aria-current={active ? "page" : undefined}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                active ? "bg-primary text-white" : "bg-white text-foreground hover:bg-surface"
              }`}
            >
              <Star aria-hidden="true" className="h-3.5 w-3.5" />
              {option.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
