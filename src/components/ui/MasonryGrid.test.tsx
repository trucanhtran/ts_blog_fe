import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MasonryGrid } from "@/components/ui/MasonryGrid";

const items = [
  { id: 1, h: 300 },
  { id: 2, h: 100 },
  { id: 3, h: 100 },
  { id: 4, h: 100 },
  { id: 5, h: 100 },
];

describe("MasonryGrid", () => {
  it("lays items into shortest columns based on the container width", () => {
    render(
      <MasonryGrid
        width={500}
        items={items}
        getKey={(i) => i.id}
        estimateHeight={(i) => i.h}
        renderItem={(i) => <div>item {i.id}</div>}
      />
    );
    const columns = screen.getAllByTestId("masonry-column");
    expect(columns).toHaveLength(2); // 500px → 2 columns, 14px row gap
    // c0: 300 | c1: 100 + 14 + 100 + 14 + 100 = 328 → item 5 goes back to c0.
    expect(
      within(columns[0])
        .getAllByText(/item/)
        .map((n) => n.textContent)
    ).toEqual(["item 1", "item 5"]);
    expect(
      within(columns[1])
        .getAllByText(/item/)
        .map((n) => n.textContent)
    ).toEqual(["item 2", "item 3", "item 4"]);
  });

  it("uses more columns on wide containers", () => {
    render(
      <MasonryGrid
        width={1320}
        items={items}
        getKey={(i) => i.id}
        estimateHeight={(i) => i.h}
        renderItem={(i) => <div>item {i.id}</div>}
      />
    );
    expect(screen.getAllByTestId("masonry-column")).toHaveLength(5);
  });
});
