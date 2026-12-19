"use client";

import { Bell, BellRing } from "lucide-react";
import { useSyncExternalStore } from "react";
import type { Product } from "@/data/products";
import { getEffectivePrice } from "@/services/product.service";
import {
  getNotifySubscriptions,
  getServerNotifySubscriptions,
  subscribeToNotify,
  subscribeToNotifyChanges,
  unsubscribeFromNotify,
} from "@/services/notify-me.service";

export function NotifyMeButton({ product }: { product: Product }) {
  const subscriptions = useSyncExternalStore(
    subscribeToNotifyChanges,
    getNotifySubscriptions,
    getServerNotifySubscriptions
  );
  const subscribed = subscriptions.some((item) => item.productId === product.id);

  const handleToggle = () => {
    if (subscribed) {
      unsubscribeFromNotify(product.id);
      return;
    }
    subscribeToNotify({
      productId: product.id,
      productTitle: product.title,
      productSlug: product.slug,
      priceAtSubscribe: getEffectivePrice(product),
      subscribedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        aria-pressed={subscribed}
        onClick={handleToggle}
        className={`flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all duration-300 ease-out hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          subscribed
            ? "bg-secondary-container text-primary hover:bg-secondary-container/80"
            : "border-2 border-primary text-primary hover:bg-secondary-container"
        }`}
      >
        {subscribed ? (
          <BellRing aria-hidden="true" className="h-4 w-4" />
        ) : (
          <Bell aria-hidden="true" className="h-4 w-4" />
        )}
        {subscribed ? "You are on the notify list" : "Notify me when back in stock"}
      </button>
      <p aria-live="polite" className="text-center text-xs text-on-surface-variant">
        {subscribed
          ? "Saved on this device. We will flag restocks and price drops here on your next visit."
          : "Get a heads-up on this device when this product is available again or drops in price."}
      </p>
    </div>
  );
}
