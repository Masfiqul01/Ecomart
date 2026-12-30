import { describe, expect, it } from "vitest";
import {
  AUTO_APPLY_NOTICE_DISMISSED_KEY,
  isAutoApplyNoticeDismissed,
  readAutoApplyNoticeDismissed,
  rememberAutoApplyNoticeDismissed,
} from "./checkout-notice";

describe("checkout auto-apply notice dismissal", () => {
  it("only the exact marker counts as dismissed", () => {
    expect(isAutoApplyNoticeDismissed("1")).toBe(true);
    expect(isAutoApplyNoticeDismissed(null)).toBe(false);
    expect(isAutoApplyNoticeDismissed("true")).toBe(false);
    expect(isAutoApplyNoticeDismissed("")).toBe(false);
  });

  it("reads and remembers through session storage", () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    };
    expect(readAutoApplyNoticeDismissed(storage)).toBe(false);
    rememberAutoApplyNoticeDismissed(storage);
    expect(store.get(AUTO_APPLY_NOTICE_DISMISSED_KEY)).toBe("1");
    expect(readAutoApplyNoticeDismissed(storage)).toBe(true);
  });

  it("survives missing or throwing storage", () => {
    expect(readAutoApplyNoticeDismissed(null)).toBe(false);
    expect(
      readAutoApplyNoticeDismissed({
        getItem: () => {
          throw new Error("denied");
        },
      })
    ).toBe(false);
    expect(() =>
      rememberAutoApplyNoticeDismissed({
        setItem: () => {
          throw new Error("denied");
        },
      })
    ).not.toThrow();
  });
});
