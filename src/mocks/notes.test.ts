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

describe("mock note detail, likes and create", () => {
  it("serves details with images and hides other people's drafts", async () => {
    const { createMockNote, getMockNote, registerMockUpload } = await import("@/mocks/notes");
    const first = MOCK_NOTES[0].note;
    const detail = await getMockNote(first.id, null);
    expect(detail.images.length).toBeGreaterThan(0);
    expect(detail.topic?.slug).toBe("travel");

    registerMockUpload("u1", { url: "blob:1", width: 1080, height: 1440 });
    const author = { id: 99, username: "ban.moi", name: "Bạn Mới", avatar_url: null };
    const draft = await createMockNote(
      { title: "Nháp", content: "", published: false, topic: "food", image_ids: ["u1"] },
      author
    );
    expect(draft.cover).toEqual({ url: "blob:1", width: 1080, height: 1440 });
    expect((await getMockNote(draft.id, 99)).title).toBe("Nháp");
    await expect(getMockNote(draft.id, null)).rejects.toMatchObject({
      response: { status: 404 },
    });
  });

  it("likes idempotently", async () => {
    const { setMockLike } = await import("@/mocks/notes");
    const note = MOCK_NOTES[1].note;
    const liked = await setMockLike(note.id, true);
    expect(liked).toEqual({ liked: true, likes_count: note.likes_count + 1 });
    expect(await setMockLike(note.id, true)).toEqual(liked);
    expect(await setMockLike(note.id, false)).toEqual({
      liked: false,
      likes_count: note.likes_count,
    });
  });
});
