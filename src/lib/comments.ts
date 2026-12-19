// Comments on a note. Oldest first, cursor-paginated.

// import lib
import { commentsApi } from "@/lib/apiClient";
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
  const { data: page } = await commentsApi.listComments({
    postId,
    cursor: cursor ?? undefined,
    perPage,
  });
  return { data: page.data ?? [], meta: { next_cursor: page.meta?.next_cursor ?? null } };
};

/** POST /posts/:id/comments */
export const createComment = async (postId: number, content: string): Promise<Comment> => {
  if (USE_MOCKS) return createMockComment(postId, content, await mockGetMe());
  const { data } = await commentsApi.createComment({
    postId,
    commentInput: { comment: { content } },
  });
  return data;
};

/** DELETE /comments/:id */
export const deleteComment = async (id: number): Promise<void> => {
  if (USE_MOCKS) return deleteMockComment(id);
  await commentsApi.deleteComment({ id });
};
