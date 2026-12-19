import type { Note } from "@/types/note";

export const makeNote = (overrides: Partial<Note> = {}): Note => ({
  id: 1,
  title: "3 ngày 2 đêm ở Đà Lạt",
  content: "Lịch trình chi tiết",
  summary: "Lịch trình chi tiết",
  published: true,
  topic: null,
  cover: { url: null, width: 1080, height: 1440 },
  author: { id: 1, username: "minhthu", name: "Minh Thư", avatar_url: null },
  likes_count: 2400,
  comments_count: 12,
  liked: false,
  saved: false,
  created_at: "2026-12-18T09:00:00.000Z",
  updated_at: "2026-12-18T09:00:00.000Z",
  ...overrides,
});
