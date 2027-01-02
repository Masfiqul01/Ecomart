"use client";

import { ShoppingCart, Undo2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import { CartItemRow } from "@/app/components/cart/CartItemRow";
import { OrderSummary } from "@/app/components/cart/OrderSummary";
import { RecommendedProducts } from "@/app/components/cart/RecommendedProducts";
import { cartLineId, useCart, type CartItem } from "@/app/context/CartContext";
import { useWishlist } from "@/app/context/WishlistContext";
import { formatBDT } from "@/lib/currency";
import { FREE_SHIPPING_THRESHOLD, getCartTotals } from "@/lib/cart-totals";
import Footer from "@/app/components/layout/Footer";
import {
  tickUndoCountdown,
  UNDO_BANNER_SECONDS,
  undoCountdownExpired,
  undoCountdownLabel,
  undoCountdownProgress,
} from "@/lib/undo-countdown";

/**
 * Live seconds left before an Undo banner auto-dismisses. The clock
 * pauses while the shopper hovers or focuses the banner and resumes
 * where it left off, so the label always tells the truth.
 */
function UndoCountdown({ paused, onExpire }: { paused: boolean; onExpire: () => void }) {
  const [secondsLeft, setSecondsLeft] = useState(UNDO_BANNER_SECONDS);
  const expireRef = useRef(onExpire);
  useEffect(() => {
    expireRef.current = onExpire;
  });
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(
      () => setSecondsLeft((seconds) => tickUndoCountdown(seconds, false)),
      1000
    );
    return () => window.clearInterval(timer);
  }, [paused]);
  useEffect(() => {
    if (undoCountdownExpired(secondsLeft)) expireRef.current();
  }, [secondsLeft]);
  return (
    <span className="text-xs text-on-surface-variant">
      {undoCountdownLabel(secondsLeft, paused)}
      <span
        role="progressbar"
        aria-label="Time left to undo"
        aria-valuemin={0}
        aria-valuemax={UNDO_BANNER_SECONDS}
        aria-valuenow={secondsLeft}
        aria-valuetext={`${secondsLeft} seconds left${paused ? ", paused" : ""}`}
        className="mt-1 block h-1 w-32 overflow-hidden rounded-full bg-outline-variant/40"
      >
        <span
          className={`block h-full rounded-full transition-[width,opacity] duration-1000 ease-linear ${
            paused ? "bg-primary opacity-40" : "bg-primary"
          }`}
          style={{ width: `${undoCountdownProgress(secondsLeft)}%` }}
        />
      </span>
    </span>
  );
}

function EmptyCart() {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-outline-variant bg-white px-6 py-20 text-center">
      <div aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary-container">
        <ShoppingCart className="h-8 w-8 text-primary" />
      </div>
      <div>
        <p className="text-base font-semibold text-foreground">Your cart is empty</p>
        <p className="mt-1 text-sm text-on-surface-variant">Find something you love and add it to your cart.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-300 ease-out hover:bg-on-surface-variant"
        >
          Start Shopping
        </Link>
        <Link
          href="/deals"
          className="rounded-full border-2 border-primary px-6 py-2.5 text-sm font-semibold text-primary transition-colors duration-300 ease-out hover:bg-secondary-container"
        >
          See today&apos;s deals
        </Link>
        <Link
          href="/account/wishlist"
          className="rounded-full border-2 border-primary px-6 py-2.5 text-sm font-semibold text-primary transition-colors duration-300 ease-out hover:bg-secondary-container"
        >
          Open your wishlist
        </Link>
      </div>
    </div>
  );
}

export default function CartPage() {
  const { items, subtotal, addItem } = useCart();
  const { toggle: toggleWishlist } = useWishlist();
  const [lastSaved, setLastSaved] = useState<{ item: CartItem; wasWishlisted: boolean } | null>(null);
  const [lastRemoved, setLastRemoved] = useState<CartItem | null>(null);
  // Undo banners auto-dismiss after 10s, but never while the shopper
  // is hovering or keyboard-focused inside one — the countdown pauses
  // and resumes, so undo is never yanked away mid-reach.
  const [undoPaused, setUndoPaused] = useState(false);
  const undoBannerHandlers = {
    onMouseEnter: () => setUndoPaused(true),
    onMouseLeave: () => setUndoPaused(false),
    onFocus: () => setUndoPaused(true),
    onBlur: () => setUndoPaused(false),
  };

  const undoSaveForLater = () => {
    if (!lastSaved) return;
    addItem(lastSaved.item.product, lastSaved.item.quantity, lastSaved.item.variantSelection ?? undefined);
    if (!lastSaved.wasWishlisted) toggleWishlist(lastSaved.item.product);
    setLastSaved(null);
  };

  const undoRemove = () => {
    if (!lastRemoved) return;
    addItem(lastRemoved.product, lastRemoved.quantity, lastRemoved.variantSelection ?? undefined);
    setLastRemoved(null);
  };
  const { amountToFreeShipping, freeShippingProgress, hasFreeShipping } = getCartTotals(subtotal);

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">Your Shopping Cart</h1>
          <p className="mt-2 text-base text-on-surface-variant">
            Review your selection of conscious choices for a better planet.
          </p>
        </header>

        {lastSaved ? (
          <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl bg-secondary-container px-4 py-3 text-sm text-on-secondary-container" role="status" {...undoBannerHandlers}>
            <span>
              Saved <span className="font-semibold">{lastSaved.item.product.title}</span> for later.
            </span>
            <button type="button" onClick={undoSaveForLater} className="flex items-center gap-1 font-bold text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <Undo2 aria-hidden="true" className="h-4 w-4" /> Undo
            </button>
            <UndoCountdown key={`saved-${cartLineId(lastSaved.item)}`} paused={undoPaused} onExpire={() => setLastSaved(null)} />
            <button type="button" aria-label="Dismiss" onClick={() => setLastSaved(null)} className="ml-auto text-on-surface-variant hover:text-primary">
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {lastRemoved ? (
          <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl bg-secondary-container px-4 py-3 text-sm text-on-secondary-container" role="status" {...undoBannerHandlers}>
            <span>
              Removed <span className="font-semibold">{lastRemoved.product.title}</span> from your cart.
            </span>
            <button type="button" onClick={undoRemove} className="flex items-center gap-1 font-bold text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <Undo2 aria-hidden="true" className="h-4 w-4" /> Undo
            </button>
            <UndoCountdown key={`removed-${cartLineId(lastRemoved)}`} paused={undoPaused} onExpire={() => setLastRemoved(null)} />
            <button type="button" aria-label="Dismiss" onClick={() => setLastRemoved(null)} className="ml-auto text-on-surface-variant hover:text-primary">
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {items.length === 0 ? (
          <EmptyCart />
        ) : (
          <>
          <div className="mb-6 rounded-2xl bg-white p-4 shadow-md" aria-live="polite">
            <p className="text-sm text-on-surface-variant">
              {hasFreeShipping ? (
                <span className="font-semibold text-primary">Free shipping unlocked for this order.</span>
              ) : (
                <>
                  Add <span className="font-bold text-primary">{formatBDT(amountToFreeShipping)}</span> more to unlock free shipping (orders over {formatBDT(FREE_SHIPPING_THRESHOLD)}).
                </>
              )}
            </p>
            <div role="progressbar" aria-label="Progress toward free shipping" aria-valuemin={0} aria-valuemax={FREE_SHIPPING_THRESHOLD} aria-valuenow={Math.min(subtotal, FREE_SHIPPING_THRESHOLD)} className="mt-2 h-2 overflow-hidden rounded-full bg-outline-variant/40">
              <div className="h-full rounded-full bg-primary transition-all duration-500 ease-out" style={{ width: `${freeShippingProgress}%` }} />
            </div>
          </div>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1 space-y-4">
              {items.map((item) => (
                <CartItemRow key={cartLineId(item)} item={item} onSavedForLater={(saved, wasWishlisted) => { setLastRemoved(null); setLastSaved({ item: saved, wasWishlisted }); }} onRemoved={(removed) => { setLastSaved(null); setLastRemoved(removed); }} />
              ))}

              <RecommendedProducts excludeIds={items.map((item) => item.product.id)} />
            </div>

            <div className="w-full lg:w-[400px] lg:shrink-0">
              <OrderSummary />
            </div>
          </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
