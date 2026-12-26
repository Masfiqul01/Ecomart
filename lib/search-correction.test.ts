import { describe, expect, it } from "vitest";
import { editDistance, suggestSearchCorrection } from "./search-correction";

describe("editDistance", () => {
  it("is zero for identical strings and counts single edits", () => {
    expect(editDistance("honey", "honey")).toBe(0);
    expect(editDistance("honey", "hony")).toBe(1);
    expect(editDistance("honey", "money")).toBe(1);
    expect(editDistance("", "abc")).toBe(3);
    expect(editDistance("abc", "")).toBe(3);
  });

  it("counts multiple edits", () => {
    expect(editDistance("vegtables", "vegetables")).toBe(1);
    expect(editDistance("kitten", "sitting")).toBe(3);
  });
});

describe("suggestSearchCorrection", () => {
  it("suggests the closest catalog term for a typo", () => {
    expect(suggestSearchCorrection("vegtables")).toBe("Vegetables");
    expect(suggestSearchCorrection("electroncs")).toBe("Electronics");
    expect(suggestSearchCorrection("kichen")).toBe("Kitchen");
  });

  it("finds a typo inside a multi-word query", () => {
    expect(suggestSearchCorrection("fresh vegtables")).toBe("Vegetables");
  });

  it("stays quiet for exact matches, short and unrelated queries", () => {
    expect(suggestSearchCorrection("Vegetables")).toBeNull();
    expect(suggestSearchCorrection("  vegetables  ")).toBeNull();
    expect(suggestSearchCorrection("ab")).toBeNull();
    expect(suggestSearchCorrection("xylophone")).toBeNull();
    expect(suggestSearchCorrection("")).toBeNull();
  });

  it("corrects catalogue brand typos", () => {
    expect(suggestSearchCorrection("purepanry")).toBe("PurePantry");
    expect(suggestSearchCorrection("suncharg")).toBe("SunCharge");
    expect(suggestSearchCorrection("PurePantry")).toBeNull();
  });

  it("accepts custom candidate terms", () => {
    expect(suggestSearchCorrection("hony", ["Honey", "Almonds"])).toBe("Honey");
    expect(suggestSearchCorrection("honey", ["Honey"])).toBeNull();
  });
});
