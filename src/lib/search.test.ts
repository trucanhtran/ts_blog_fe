import { describe, expect, it } from "vitest";

import { foldText, highlightParts, matchesQuery, searchTerms } from "@/lib/search";

describe("search helpers", () => {
  it("folds case and Vietnamese accents like the API", () => {
    expect(foldText("Đà Lạt ĐẸP")).toBe("da lat dep");
    expect(searchTerms("  Đà   Lạt  ")).toEqual(["da", "lat"]);
    expect(searchTerms("a b c d e f g")).toHaveLength(5);
  });

  it("matches when every word appears, in any order", () => {
    expect(matchesQuery("3 ngày ở Đà Lạt", "lat da")).toBe(true);
    expect(matchesQuery("3 ngày ở Đà Lạt", "lat hoi")).toBe(false);
    expect(matchesQuery("anything", "   ")).toBe(false);
  });

  it("marks matches on the original, accented text", () => {
    expect(highlightParts("3 ngày ở Đà Lạt nhé", "da lat")).toEqual([
      { text: "3 ngày ở ", match: false },
      { text: "Đà", match: true },
      { text: " ", match: false },
      { text: "Lạt", match: true },
      { text: " nhé", match: false },
    ]);
  });

  it("marks every occurrence and leaves text alone without a query", () => {
    expect(highlightParts("phở, Phở", "pho").filter((p) => p.match)).toHaveLength(2);
    expect(highlightParts("Hội An", "")).toEqual([{ text: "Hội An", match: false }]);
  });
});
