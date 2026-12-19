import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const STORAGE_KEY = "ecomarket:notify-me:v1";

function installWindowStub() {
  const store = new Map<string, string>();
  const dispatched: string[] = [];
  const localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  };
  vi.stubGlobal("window", {
    localStorage,
    dispatchEvent: (event: Event) => {
      dispatched.push(event.type);
      return true;
    },
    addEventListener: () => {},
    removeEventListener: () => {},
  });
  vi.stubGlobal(
    "Event",
    class {
      type: string;
      constructor(type: string) {
        this.type = type;
      }
    }
  );
  return { store, dispatched };
}

async function loadService() {
  vi.resetModules();
  return import("./notify-me.service");
}

describe("notify-me service", () => {
  beforeEach(() => {
    installWindowStub();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("subscribes and reports subscription state", async () => {
    const service = await loadService();
    service.subscribeToNotify({
      productId: "p1",
      productTitle: "Organic Rice",
      productSlug: "organic-rice",
      priceAtSubscribe: 500,
      subscribedAt: "2026-12-19T00:00:00Z",
    });
    expect(service.isSubscribedToNotify("p1")).toBe(true);
    expect(service.isSubscribedToNotify("p2")).toBe(false);
    expect(service.getNotifySubscriptions()).toHaveLength(1);
  });

  it("deduplicates repeat subscriptions for the same product", async () => {
    const service = await loadService();
    const base = {
      productId: "p1",
      productTitle: "Organic Rice",
      productSlug: "organic-rice",
      subscribedAt: "2026-12-19T00:00:00Z",
    };
    service.subscribeToNotify({ ...base, priceAtSubscribe: 500 });
    service.subscribeToNotify({ ...base, priceAtSubscribe: 450 });
    const subscriptions = service.getNotifySubscriptions();
    expect(subscriptions).toHaveLength(1);
    expect(subscriptions[0].priceAtSubscribe).toBe(450);
  });

  it("unsubscribes a product", async () => {
    const service = await loadService();
    service.subscribeToNotify({
      productId: "p1",
      productTitle: "Organic Rice",
      productSlug: "organic-rice",
      priceAtSubscribe: 500,
      subscribedAt: "2026-12-19T00:00:00Z",
    });
    service.unsubscribeFromNotify("p1");
    expect(service.isSubscribedToNotify("p1")).toBe(false);
  });

  it("parses stored subscriptions and drops malformed entries", async () => {
    const service = await loadService();
    const parsed = service.parseNotifySubscriptions(
      JSON.stringify([
        {
          productId: "p1",
          productTitle: "Rice",
          productSlug: "rice",
          priceAtSubscribe: 100,
          subscribedAt: "2026-12-19T00:00:00Z",
        },
        { productId: 42 },
        "junk",
      ])
    );
    expect(parsed).toHaveLength(1);
    expect(service.parseNotifySubscriptions("not json")).toEqual([]);
    expect(service.parseNotifySubscriptions(null)).toEqual([]);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
