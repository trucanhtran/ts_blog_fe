import { describe, expect, it } from "vitest";

import { isFeedTabAvailable, normalizeNote, normalizeNoteDetail } from "@/lib/notes";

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

describe("Sprint 1 note fields", () => {
  it("keeps the topic and the detail images", () => {
    const topic = { slug: "travel", name: "Du lịch" };
    const images = [{ url: "https://img.test/1.jpg", width: 1080, height: 1440 }];
    const note = normalizeNoteDetail({ id: 3, topic, images, comments_count: 4 });
    expect(note.topic).toEqual(topic);
    expect(note.images).toEqual(images);
    expect(note.comments_count).toBe(4);
    expect(normalizeNote({ id: 4 }).topic).toBeNull();
    expect(normalizeNoteDetail({ id: 4 }).images).toEqual([]);
  });

  it("only offers the feeds the API serves", () => {
    expect(isFeedTabAvailable("for_you", false)).toBe(true);
    expect(isFeedTabAvailable("following", false)).toBe(false);
    expect(isFeedTabAvailable("nearby", false)).toBe(false);
    expect(isFeedTabAvailable("nearby", true)).toBe(true);
  });
});
