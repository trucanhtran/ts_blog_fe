import { describe, expect, it } from "vitest";

import { MOCK_NOTES, getMockNotesPage } from "@/mocks/notes";

describe("getMockNotesPage", () => {
  it("walks the whole feed with opaque cursors and ends with null", async () => {
    const ids: number[] = [];
    let cursor: string | null = null;
    let pages = 0;
    do {
      const page = await getMockNotesPage({ cursor, perPage: 20, delayMs: 0 });
      ids.push(...page.data.map((n) => n.id));
      cursor = page.meta.next_cursor;
      pages += 1;
    } while (cursor && pages < 10);

    expect(cursor).toBeNull();
    expect(new Set(ids).size).toBe(MOCK_NOTES.length);
    expect(pages).toBe(Math.ceil(MOCK_NOTES.length / 20));
  });

  it("filters by topic", async () => {
    const page = await getMockNotesPage({ topic: "books", perPage: 100, delayMs: 0 });
    expect(page.data.length).toBeGreaterThan(0);
    expect(page.data.every((n) => /sách|trang/i.test(n.title))).toBe(true);
  });

  it("treats a garbage cursor as the first page", async () => {
    const first = await getMockNotesPage({ delayMs: 0 });
    const garbage = await getMockNotesPage({ cursor: "not-a-cursor", delayMs: 0 });
    expect(garbage.data.map((n) => n.id)).toEqual(first.data.map((n) => n.id));
  });
});
