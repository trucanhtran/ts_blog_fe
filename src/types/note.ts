import type { Author } from "@/types/user";

export interface NoteCover {
  /** `null` until media upload exists (Sprint 1) — UI renders a tinted placeholder. */
  url: string | null;
  /** Intrinsic size; used for aspect ratio and masonry placement. */
  width: number;
  height: number;
}

/** Target shape of a note ("post" in the API). */
export interface Note {
  id: number;
  title: string;
  content: string;
  summary: string;
  published: boolean;
  cover: NoteCover | null;
  author: Author;
  likes_count: number;
  comments_count: number;
  liked: boolean;
  saved: boolean;
  created_at: string;
  updated_at: string;
}

export type FeedTab = "for_you" | "following" | "nearby";

export const TOPICS = [
  "all",
  "travel",
  "food",
  "beauty",
  "fashion",
  "home",
  "books",
  "study",
  "pets",
  "health",
  "tech",
] as const;

export type Topic = (typeof TOPICS)[number];
