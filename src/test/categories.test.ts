import { describe, expect, it } from "vitest";
import { cardsInCategory, isCategory, CATEGORY_IDS } from "@/lib/categories";

describe("study categories", () => {
  it("has the five agreed categories", () => {
    expect(CATEGORY_IDS).toEqual([
      "terminology",
      "algorithms",
      "architecture",
      "practical",
      "tradeoffs",
    ]);
  });
  it("filters cards by category, with older cards as uncategorized", () => {
    const cards = [{ category: "algorithms" as const }, {}, { category: "terminology" as const }];
    expect(cardsInCategory(cards, "algorithms")).toHaveLength(1);
    expect(cardsInCategory(cards, "uncategorized")).toHaveLength(1);
    expect(cardsInCategory(cards, undefined)).toHaveLength(3);
  });
  it("rejects unknown categories", () => {
    expect(isCategory("code")).toBe(false);
    expect(isCategory("tradeoffs")).toBe(true);
  });
});
