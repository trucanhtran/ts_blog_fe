import { describe, expect, it } from "vitest";

import { normalizeNote } from "@/lib/notes";

describe("normalizeNote", () => {
  it("fills fields the Sprint 0 API does not send yet", () => {
    const note = normalizeNote({ id: 7, title: "Xin chào", content: "Nội dung" });
    expect(note).toMatchObject({
      id: 7,
      title: "Xin chào",
      summary: "Nội dung",
      cover: null,
      likes_count: 0,
      liked: false,
      saved: false,
    });
    expect(note.author.name).toBe("—");
  });

  it("keeps values the API does send", () => {
    const author = { id: 3, username: "linhchi", name: "Linh Chi", avatar_url: null };
    const note = normalizeNote({ id: 1, author, summary: "Tóm tắt", likes_count: 9 });
    expect(note.author).toEqual(author);
    expect(note.summary).toBe("Tóm tắt");
    expect(note.likes_count).toBe(9);
  });
});
