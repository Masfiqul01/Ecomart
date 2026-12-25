"use client";

import { Clock, Package, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  addRecentSearch,
  normalizeSearchTerm,
  parseRecentSearches,
  removeRecentSearch,
} from "@/lib/recent-searches";
import { rankSearchSuggestions, splitMatchSegments } from "@/lib/search-suggestions";
import type { Product } from "@/data/products";
import { getEffectivePrice, getProducts } from "@/services/product.service";

const STORAGE_KEY = "ecomarket:recent-searches:v1";

function readRecentSearches(): string[] {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored ? parseRecentSearches(JSON.parse(stored)) : [];
  } catch (error) {
    console.warn("Could not read recent searches.", error);
    return [];
  }
}

function saveRecentSearches(searches: string[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(searches));
  } catch (error) {
    console.warn("Could not save recent searches.", error);
  }
}

type SearchBoxProps = {
  className?: string;
  inputClassName?: string;
  onNavigate?: () => void;
};

export function SearchBox({ className, inputClassName, onNavigate }: SearchBoxProps) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [productSuggestions, setProductSuggestions] = useState<Product[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLFormElement>(null);

  const suggestions = recent.filter(
    (term) =>
      !value.trim() || term.toLowerCase().includes(value.trim().toLowerCase())
  );

  // Live product suggestions: fetch matching products (debounced) and rank
  // them by title relevance; recent searches stay visible below.
  useEffect(() => {
    const term = value.trim();
    if (!open || term.length < 2) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      getProducts({ search: term, limit: 12 })
        .then((result) => {
          if (!cancelled) setProductSuggestions(rankSearchSuggestions(result.products, term));
        })
        .catch((error: unknown) => {
          console.warn("Could not load search suggestions.", error);
          if (!cancelled) setProductSuggestions([]);
        });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [value, open]);

  const visibleProductSuggestions =
    open && value.trim().length >= 2 ? productSuggestions : [];

  // Keyboard navigation walks product suggestions first, then recents.
  const navigableCount = visibleProductSuggestions.length + suggestions.length;
  const clampedActiveIndex =
    activeIndex >= 0 && activeIndex < navigableCount ? activeIndex : -1;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!open || navigableCount === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => (current + 1) % navigableCount);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) =>
        current <= 0 ? navigableCount - 1 : current - 1
      );
    } else if (event.key === "Enter" && clampedActiveIndex >= 0) {
      event.preventDefault();
      setActiveIndex(-1);
      if (clampedActiveIndex < visibleProductSuggestions.length) {
        handlePickProduct(visibleProductSuggestions[clampedActiveIndex]);
      } else {
        handlePick(
          suggestions[clampedActiveIndex - visibleProductSuggestions.length]
        );
      }
    }
  };

  const handleFocus = () => {
    setRecent(readRecentSearches());
    setOpen(true);
  };

  const handleBlur = (event: React.FocusEvent) => {
    if (!containerRef.current?.contains(event.relatedTarget as Node | null)) {
      setOpen(false);
    }
  };

  const handleSubmit = () => {
    const term = normalizeSearchTerm(value);
    if (term) {
      const next = addRecentSearch(readRecentSearches(), term);
      saveRecentSearches(next);
      setRecent(next);
    }
    setOpen(false);
    onNavigate?.();
  };

  const handlePick = (term: string) => {
    const next = addRecentSearch(readRecentSearches(), term);
    saveRecentSearches(next);
    setRecent(next);
    setOpen(false);
    onNavigate?.();
    router.push(`/marketplace?search=${encodeURIComponent(term)}`);
  };

  const handlePickProduct = (product: Product) => {
    const next = addRecentSearch(readRecentSearches(), normalizeSearchTerm(value) || product.title);
    saveRecentSearches(next);
    setRecent(next);
    setOpen(false);
    onNavigate?.();
    router.push(`/product/${product.slug}`);
  };

  const handleRemove = (term: string) => {
    const next = removeRecentSearch(readRecentSearches(), term);
    saveRecentSearches(next);
    setRecent(next);
  };

  const handleClearAll = () => {
    saveRecentSearches([]);
    setRecent([]);
  };

  return (
    <form
      ref={containerRef}
      action="/marketplace"
      role="search"
      className={className}
      onSubmit={handleSubmit}
      onBlur={handleBlur}
    >
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-0 top-0 flex h-full w-12 items-center justify-center rounded-r-lg bg-[#0a9b3c] text-white transition-colors hover:bg-[#078233]"
      >
        <Search aria-hidden="true" className="h-5 w-5" />
      </button>
      <input
        type="search"
        name="search"
        aria-label="Search marketplace"
        placeholder="Search products, brands and more..."
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setActiveIndex(-1);
        }}
        onFocus={handleFocus}
        aria-activedescendant={
          clampedActiveIndex >= 0
            ? `searchbox-option-${clampedActiveIndex}`
            : undefined
        }
        onKeyDown={handleKeyDown}
        className={inputClassName}
      />

      {open && (suggestions.length > 0 || visibleProductSuggestions.length > 0) && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-outline-variant bg-white shadow-xl">
          {visibleProductSuggestions.length > 0 && (
            <>
              <p className="px-4 pt-3 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                Products
              </p>
              <ul className="py-2">
                {visibleProductSuggestions.map((product, index) => (
                  <li key={product.id} className="px-2">
                    <button
                      type="button"
                      id={`searchbox-option-${index}`}
                      onClick={() => handlePickProduct(product)}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        clampedActiveIndex === index ? "bg-surface" : ""
                      }`}
                    >
                      <Package aria-hidden="true" className="h-4 w-4 shrink-0 text-on-surface-variant" />
                      <span className="min-w-0 flex-1 truncate">
                        {splitMatchSegments(product.title, value).map((segment, segmentIndex) =>
                          segment.matched ? (
                            <mark
                              key={segmentIndex}
                              className="bg-secondary-container font-semibold text-primary"
                            >
                              {segment.text}
                            </mark>
                          ) : (
                            <span key={segmentIndex}>{segment.text}</span>
                          )
                        )}
                      </span>
                      <span className="hidden shrink-0 text-xs text-on-surface-variant sm:inline">
                        {product.category}
                      </span>
                      {product.stock <= 0 ? (
                        <span className="shrink-0 text-xs font-semibold text-on-surface-variant">
                          Out of stock
                        </span>
                      ) : product.stock <= 3 ? (
                        <span className="shrink-0 text-xs font-semibold text-error">
                          Only {product.stock} left
                        </span>
                      ) : null}
                      <span className={`shrink-0 text-xs font-semibold text-primary ${product.stock <= 0 ? "opacity-50" : ""}`}>
                        {"\u09F3"}
                        {getEffectivePrice(product).toLocaleString("en-BD")}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          {suggestions.length > 0 && (
          <>
          <div className="flex items-center justify-between px-4 pt-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
              Recent searches
            </p>
            <button
              type="button"
              onClick={handleClearAll}
              className="text-xs font-semibold text-primary transition-colors hover:text-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Clear all
            </button>
          </div>
          <ul className="py-2">
            {suggestions.map((term, index) => {
              const optionIndex = visibleProductSuggestions.length + index;
              return (
              <li key={term} className="flex items-center gap-1 px-2">
                <button
                  type="button"
                  id={`searchbox-option-${optionIndex}`}
                  onClick={() => handlePick(term)}
                  onMouseEnter={() => setActiveIndex(optionIndex)}
                  className={`flex flex-1 items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    clampedActiveIndex === optionIndex ? "bg-surface" : ""
                  }`}
                >
                  <Clock aria-hidden="true" className="h-4 w-4 shrink-0 text-on-surface-variant" />
                  <span className="truncate">{term}</span>
                </button>
                <button
                  type="button"
                  aria-label={`Remove "${term}" from recent searches`}
                  onClick={() => handleRemove(term)}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </li>
              );
            })}
          </ul>
          </>
          )}
        </div>
      )}
    </form>
  );
}
