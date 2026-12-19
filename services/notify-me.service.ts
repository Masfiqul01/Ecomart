/**
 * Back-in-stock / price-drop notification subscriptions, stored locally.
 *
 * This is the local-first version: subscriptions live in the shopper's
 * browser (keyed by product id, with the price seen at subscribe time)
 * so the product page can show "you are on the list" state and flag a
 * price drop on the next visit. A server-side email notification can
 * build on the same shape later.
 */

export type NotifySubscription = {
  productId: string;
  productTitle: string;
  productSlug: string;
  /** Effective price when the shopper subscribed, for price-drop checks. */
  priceAtSubscribe: number;
  subscribedAt: string;
};

const STORAGE_KEY = "ecomarket:notify-me:v1";
const CHANGE_EVENT = "ecomarket:notify-me-change";
const MAX_SUBSCRIPTIONS = 50;
const EMPTY_SUBSCRIPTIONS: NotifySubscription[] = [];

let lastStoredValue: string | null | undefined;
let cachedSubscriptions = EMPTY_SUBSCRIPTIONS;

function isNotifySubscription(value: unknown): value is NotifySubscription {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.productId === "string" &&
    typeof item.productTitle === "string" &&
    typeof item.productSlug === "string" &&
    typeof item.priceAtSubscribe === "number" &&
    typeof item.subscribedAt === "string"
  );
}

export function parseNotifySubscriptions(raw: string | null): NotifySubscription[] {
  if (!raw) return EMPTY_SUBSCRIPTIONS;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_SUBSCRIPTIONS;
    const seen = new Set<string>();
    return parsed.filter(isNotifySubscription).filter((item) => {
      if (seen.has(item.productId)) return false;
      seen.add(item.productId);
      return true;
    }).slice(0, MAX_SUBSCRIPTIONS);
  } catch {
    return EMPTY_SUBSCRIPTIONS;
  }
}

export function getNotifySubscriptions(): NotifySubscription[] {
  if (typeof window === "undefined") return EMPTY_SUBSCRIPTIONS;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === lastStoredValue) return cachedSubscriptions;
    lastStoredValue = stored;
    cachedSubscriptions = parseNotifySubscriptions(stored);
    return cachedSubscriptions;
  } catch (error) {
    console.warn("Could not read notification subscriptions.", error);
    return EMPTY_SUBSCRIPTIONS;
  }
}

export function getServerNotifySubscriptions(): NotifySubscription[] {
  return EMPTY_SUBSCRIPTIONS;
}

export function isSubscribedToNotify(productId: string): boolean {
  return getNotifySubscriptions().some((item) => item.productId === productId);
}

export function subscribeToNotify(subscription: NotifySubscription): void {
  if (typeof window === "undefined") return;
  try {
    const current = getNotifySubscriptions().filter(
      (item) => item.productId !== subscription.productId
    );
    const next = [subscription, ...current].slice(0, MAX_SUBSCRIPTIONS);
    const stored = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, stored);
    lastStoredValue = stored;
    cachedSubscriptions = next;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch (error) {
    console.warn("Could not save notification subscription.", error);
  }
}

export function unsubscribeFromNotify(productId: string): void {
  if (typeof window === "undefined") return;
  try {
    const next = getNotifySubscriptions().filter((item) => item.productId !== productId);
    const stored = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, stored);
    lastStoredValue = stored;
    cachedSubscriptions = next;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch (error) {
    console.warn("Could not remove notification subscription.", error);
  }
}

export function subscribeToNotifyChanges(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}
