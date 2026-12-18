// Notes ("posts" in the API) data access.

// import lib
import { apiGet } from "@/lib/api";
import { USE_MOCKS } from "@/lib/env";

// import mocks
import { getMockNotesPage } from "@/mocks/notes";

// import types
import type { Paginated } from "@/types/api";
import type { FeedTab, Note, Topic } from "@/types/note";

export interface FetchNotesParams {
  cursor?: string | null;
  perPage?: number;
  tab?: FeedTab;
  topic?: Topic;
}

/** Raw post as the API may return it today (Sprint 0 lacks cover / likes / liked / saved). */
export type RawNote = Pick<Note, "id"> & Partial<Omit<Note, "id">>;

/** Fill fields the API does not send yet so the UI can rely on the full `Note` shape. */
export const normalizeNote = (raw: RawNote): Note => {
  const content = raw.content ?? "";
  return {
    id: raw.id,
    title: raw.title ?? "",
    content,
    summary: raw.summary ?? (content.length > 100 ? `${content.slice(0, 99)}…` : content),
    published: raw.published ?? true,
    cover: raw.cover ?? null,
    author: raw.author ?? { id: 0, username: "unknown", name: "—", avatar_url: null },
    likes_count: raw.likes_count ?? 0,
    comments_count: raw.comments_count ?? 0,
    liked: raw.liked ?? false,
    saved: raw.saved ?? false,
    created_at: raw.created_at ?? new Date(0).toISOString(),
    updated_at: raw.updated_at ?? raw.created_at ?? new Date(0).toISOString(),
  };
};

/** GET /posts — cursor-paginated feed. */
export const fetchNotes = async ({
  cursor = null,
  perPage = 20,
  tab = "for_you",
  topic = "all",
}: FetchNotesParams = {}): Promise<Paginated<Note>> => {
  if (USE_MOCKS) return getMockNotesPage({ cursor, perPage, tab, topic });

  const page = await apiGet<Paginated<RawNote>>("/posts", {
    params: {
      cursor: cursor ?? undefined,
      per_page: perPage,
      feed: tab === "for_you" ? undefined : tab,
      topic: topic === "all" ? undefined : topic,
    },
  });

  return {
    data: (page.data ?? []).map(normalizeNote),
    meta: { next_cursor: page.meta?.next_cursor ?? null },
  };
};
