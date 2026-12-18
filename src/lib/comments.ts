// Comments on a note. Oldest first, cursor-paginated.

// import lib
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { USE_MOCKS } from "@/lib/env";

// import mocks
import { mockGetMe } from "@/mocks/auth";
import { createMockComment, deleteMockComment, getMockComments } from "@/mocks/comments";

// import types
import type { Paginated } from "@/types/api";
import type { Comment } from "@/types/comment";

export const COMMENT_MAX_LENGTH = 2000;

/** GET /posts/:id/comments */
export const fetchComments = async (
  postId: number,
  cursor: string | null = null,
  perPage = 10
): Promise<Paginated<Comment>> => {
  if (USE_MOCKS) return getMockComments(postId, cursor, perPage);
  const page = await apiGet<Paginated<Comment>>(`/posts/${postId}/comments`, {
    params: { cursor: cursor ?? undefined, per_page: perPage },
  });
  return { data: page.data ?? [], meta: { next_cursor: page.meta?.next_cursor ?? null } };
};

/** POST /posts/:id/comments */
export const createComment = async (postId: number, content: string): Promise<Comment> => {
  if (USE_MOCKS) return createMockComment(postId, content, await mockGetMe());
  return apiPost<Comment>(`/posts/${postId}/comments`, { comment: { content } });
};

/** DELETE /comments/:id */
export const deleteComment = async (id: number): Promise<void> => {
  if (USE_MOCKS) return deleteMockComment(id);
  await apiDelete(`/comments/${id}`);
};
