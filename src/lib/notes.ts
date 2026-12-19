// Notes ("posts" in the API) data access. Every call switches to mock data when USE_MOCKS.

// import lib
import {
  likesApi,
  postsApi,
  type ApiImage,
  type ApiPost,
  type ApiPostDetail,
} from "@/lib/apiClient";
import { USE_MOCKS } from "@/lib/env";

// import mocks
import { mockGetMe } from "@/mocks/auth";
import {
  createMockNote,
  deleteMockNote,
  getMockNote,
  getMockNotesPage,
  setMockLike,
} from "@/mocks/notes";

// import types
import type { Paginated } from "@/types/api";
import type {
  FeedTab,
  LikeResult,
  Note,
  NoteDetail,
  NoteImage,
  NoteInput,
  Topic,
} from "@/types/note";

export interface FetchNotesParams {
  cursor?: string | null;
  perPage?: number;
  tab?: FeedTab;
  topic?: Topic;
  /** Search title and content (GET /posts?q=); the page then has meta.total. */
  q?: string;
}

/** Raw post as the API returns it; older API versions may omit some fields. */
export type RawNote = Pick<Note, "id"> & Partial<Omit<Note, "id">> & { images?: NoteImage[] };

const EPOCH = new Date(0).toISOString();

/** Fill any missing fields so the UI can rely on the full `Note` shape. */
export const normalizeNote = (raw: RawNote): Note => {
  const content = raw.content ?? "";
  return {
    id: raw.id,
    title: raw.title ?? "",
    content,
    summary: raw.summary ?? (content.length > 100 ? `${content.slice(0, 99)}…` : content),
    published: raw.published ?? true,
    topic: raw.topic ?? null,
    cover: raw.cover ?? null,
    author: raw.author ?? { id: 0, username: "unknown", name: "—", avatar_url: null },
    likes_count: raw.likes_count ?? 0,
    comments_count: raw.comments_count ?? 0,
    liked: raw.liked ?? false,
    saved: raw.saved ?? false,
    created_at: raw.created_at ?? EPOCH,
    updated_at: raw.updated_at ?? raw.created_at ?? EPOCH,
  };
};

/** Image size, for a generated-client image whose dimensions the API could not read. */
const imageSize = (image: ApiImage) => ({ width: image.width ?? 1, height: image.height ?? 1 });

/** A post from the generated client as a RawNote: its nullable fields become missing ones. */
export const fromApiPost = (post: ApiPost | ApiPostDetail): RawNote => ({
  ...post,
  content: post.content ?? undefined,
  summary: post.summary ?? undefined,
  author: post.author ?? undefined,
  cover: post.cover ? { url: post.cover.url, ...imageSize(post.cover) } : null,
  images:
    "images" in post
      ? post.images.map((image) => ({ url: image.url, ...imageSize(image) }))
      : undefined,
});

export const normalizeNoteDetail = (raw: RawNote): NoteDetail => ({
  ...normalizeNote(raw),
  images: (raw.images ?? []).filter((image) => Boolean(image?.url)),
});

/**
 * The API serves the "for you" feed only; "following" (Sprint 2) and "nearby" (Sprint 3)
 * exist in mock mode so the UI can be reviewed.
 */
export const isFeedTabAvailable = (tab: FeedTab, useMocks: boolean = USE_MOCKS): boolean =>
  useMocks || tab === "for_you";

/** GET /posts — cursor-paginated feed. */
export const fetchNotes = async ({
  cursor = null,
  perPage = 20,
  tab = "for_you",
  topic = "all",
  q,
}: FetchNotesParams = {}): Promise<Paginated<Note>> => {
  const query = q?.trim() || undefined;
  if (USE_MOCKS) return getMockNotesPage({ cursor, perPage, tab, topic, q: query });

  const { data: page } = await postsApi.listPosts({
    cursor: cursor ?? undefined,
    perPage,
    topic: topic === "all" ? undefined : topic,
    q: query,
  });

  return {
    data: (page.data ?? []).map((post) => normalizeNote(fromApiPost(post))),
    meta: {
      next_cursor: page.meta?.next_cursor ?? null,
      ...(page.meta?.total !== undefined ? { total: page.meta.total } : {}),
    },
  };
};

/** GET /posts/:id */
export const fetchNote = async (id: number): Promise<NoteDetail> => {
  if (USE_MOCKS) {
    const viewer = await mockGetMe().catch(() => null);
    return getMockNote(id, viewer?.id ?? null);
  }
  const { data } = await postsApi.getPost({ id });
  return normalizeNoteDetail(fromApiPost(data));
};

/** POST /posts */
export const createNote = async (
  input: NoteInput,
  author?: Note["author"]
): Promise<NoteDetail> => {
  if (USE_MOCKS) {
    const me = author ?? (await mockGetMe());
    return createMockNote(input, me);
  }
  const { data } = await postsApi.createPost({ postInput: { post: input } });
  return normalizeNoteDetail(fromApiPost(data));
};

/** PATCH /posts/:id (image_ids replaces the set). */
export const updateNote = async (id: number, input: Partial<NoteInput>): Promise<NoteDetail> => {
  const { data } = await postsApi.updatePost({ id, postInput: { post: input } });
  return normalizeNoteDetail(fromApiPost(data));
};

/** DELETE /posts/:id */
export const deleteNote = async (id: number): Promise<void> => {
  if (USE_MOCKS) return deleteMockNote(id);
  await postsApi.deletePost({ id });
};

/** POST or DELETE /posts/:id/like — idempotent. */
export const setNoteLiked = async (id: number, liked: boolean): Promise<LikeResult> => {
  if (USE_MOCKS) return setMockLike(id, liked);
  const { data } = liked
    ? await likesApi.likePost({ postId: id })
    : await likesApi.unlikePost({ postId: id });
  return data;
};
