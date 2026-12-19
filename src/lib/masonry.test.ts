import { describe, expect, it } from "vitest";

import {
  MAX_ASPECT,
  MIN_ASPECT,
  TEXT_CARD_ASPECT,
  columnCountForWidth,
  columnWidthFor,
  coverAspect,
  estimateTitleLines,
  placeItems,
} from "@/lib/masonry";

const byHeight = (h: number) => h;

describe("placeItems", () => {
  it("puts each item into the shortest column, ties to the leftmost", () => {
    const { columns, heights } = placeItems([100, 50, 80, 30, 60], 3, byHeight);
    // 100→c0, 50→c1, 80→c2, 30→c1 (50 shortest → 80), 60→c1 (c1=80 ties c2=80 → leftmost)
    expect(columns).toEqual([[0], [1, 3, 4], [2]]);
    expect(heights).toEqual([100, 140, 80]);
  });

  it("adds the row gap only between items in a column", () => {
    const { heights } = placeItems([10, 10, 10], 2, byHeight, 5);
    expect(heights).toEqual([25, 10]);
  });

  it("never moves already placed items when a page is appended", () => {
    const first = [120, 90, 200, 60, 150, 110];
    const more = [80, 300, 40];
    const before = placeItems(first, 3, byHeight, 16).columns;
    const after = placeItems([...first, ...more], 3, byHeight, 16).columns;
    before.forEach((col, c) => expect(after[c].slice(0, col.length)).toEqual(col));
  });

  it("keeps every item exactly once", () => {
    const items = Array.from({ length: 37 }, (_, i) => 50 + ((i * 37) % 120));
    const { columns } = placeItems(items, 5, byHeight, 20);
    expect(columns.flat().sort((a, b) => a - b)).toEqual(items.map((_, i) => i));
  });

  it("treats a non-positive column count as one column", () => {
    expect(placeItems([1, 2], 0, byHeight).columns).toEqual([[0, 1]]);
  });
});

describe("columnCountForWidth", () => {
  it.each([
    [0, 2],
    [374, 2],
    [639, 2],
    [640, 3],
    [1023, 3],
    [1024, 4],
    [1279, 4],
    [1320, 5],
    [1599, 5],
    [1600, 6],
    [2400, 6],
  ])("width %i → %i columns", (width, cols) => {
    expect(columnCountForWidth(width)).toBe(cols);
  });
});

describe("cover helpers", () => {
  it("clamps very tall and very wide covers", () => {
    expect(coverAspect({ width: 1000, height: 5000 })).toBe(MAX_ASPECT);
    expect(coverAspect({ width: 4000, height: 1000 })).toBe(MIN_ASPECT);
    expect(coverAspect({ width: 1080, height: 1440 })).toBeCloseTo(4 / 3);
  });

  it("uses the text-card ratio without a usable cover", () => {
    expect(coverAspect(null)).toBe(TEXT_CARD_ASPECT);
    expect(coverAspect({ width: 0, height: 0 })).toBe(TEXT_CARD_ASPECT);
  });

  it("computes column width from container width and gaps", () => {
    expect(columnWidthFor(1320, 5, 16)).toBeCloseTo(251.2);
    expect(columnWidthFor(100, 0, 16)).toBe(0);
  });

  it("estimates one or two title lines", () => {
    expect(estimateTitleLines("Ngắn", 240)).toBe(1);
    expect(
      estimateTitleLines("3 ngày 2 đêm ở Đà Lạt chỉ với 2 triệu — lịch trình chi tiết", 240)
    ).toBe(2);
  });
});
