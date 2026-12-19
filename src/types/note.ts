import type { Author } from "@/types/user";

/** Topic slugs shared with the API (`GET /topics`). */
export const TOPIC_SLUGS = [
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

export type TopicSlug = (typeof TOPIC_SLUGS)[number];

/** Home chips: every topic plus "all". */
export const TOPICS = ["all", ...TOPIC_SLUGS] as const;

export type Topic = (typeof TOPICS)[number];

/** A topic as the API returns it. */
export interface TopicItem {
  slug: string;
  name: string;
}

export interface NoteCover {
  /** ~600px-wide image; `null` in mock data, where the UI renders a tinted placeholder. */
  url: string | null;
  /** Original pixel size; used for the aspect ratio and masonry placement. */
  width: number;
  height: number;
}

export interface NoteImage {
  /** ≤1440px variant. */
  url: string;
  width: number;
  height: number;
}

/** A note ("post" in the API) as it appears in feeds. */
export interface Note {
  id: number;
  title: string;
  content: string;
  summary: string;
  published: boolean;
  topic: TopicItem | null;
  cover: NoteCover | null;
  author: Author;
  likes_count: number;
  comments_count: number;
  liked: boolean;
  /** Always false until collections ship (Sprint 2). */
  saved: boolean;
  created_at: string;
  updated_at: string;
}

/** GET /posts/:id adds every image, in order (cover = images[0]). */
export interface NoteDetail extends Note {
  images: NoteImage[];
}

export type FeedTab = "for_you" | "following" | "nearby";

export interface LikeResult {
  liked: boolean;
  likes_count: number;
}

export interface NoteInput {
  title: string;
  content: string;
  published: boolean;
  topic: string | null;
  /** Signed ids from POST /uploads; the first is the cover. */
  image_ids: string[];
}
