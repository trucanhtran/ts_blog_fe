"use client";

// import next
import { useCallback, useEffect, useRef, useState } from "react";

// import lib
import { getApiErrorMessage } from "@/lib/api";
import { createComment, deleteComment, fetchComments } from "@/lib/comments";

// import types
import type { Comment } from "@/types/comment";

export interface CommentsService {
  list: typeof fetchComments;
  create: typeof createComment;
  remove: typeof deleteComment;
}

const DEFAULT_SERVICE: CommentsService = {
  list: fetchComments,
  create: createComment,
  remove: deleteComment,
};

/** Comments for one note: oldest first, "xem thêm" pages, add and delete. */
export const useComments = (
  postId: number,
  {
    enabled = true,
    service = DEFAULT_SERVICE,
  }: { enabled?: boolean; service?: CommentsService } = {}
) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  /** Change to the note's comments_count from this session (adds minus deletes). */
  const [delta, setDelta] = useState(0);
  const generation = useRef(0);

  const loadPage = useCallback(
    async (cursor: string | null) => {
      const gen = generation.current;
      setStatus("loading");
      setError(null);
      try {
        const page = await service.list(postId, cursor);
        if (gen !== generation.current) return;
        setComments((prev) => {
          const base = cursor ? prev : [];
          const seen = new Set(base.map((c) => c.id));
          return [...base, ...page.data.filter((c) => !seen.has(c.id))];
        });
        setNextCursor(page.meta.next_cursor);
        setStatus("idle");
      } catch (err) {
        if (gen !== generation.current) return;
        setError(getApiErrorMessage(err));
        setStatus("error");
      }
    },
    [postId, service]
  );

  useEffect(() => {
    generation.current += 1;
    setComments([]);
    setNextCursor(null);
    setDelta(0);
    if (enabled) void loadPage(null);
  }, [enabled, loadPage]);

  const loadMore = useCallback(() => {
    if (status === "loading") return Promise.resolve();
    return loadPage(nextCursor);
  }, [loadPage, nextCursor, status]);

  /** Resolves with the new comment; rejects with the API error. */
  const add = useCallback(
    async (content: string) => {
      const comment = await service.create(postId, content);
      setComments((prev) => [...prev, comment]);
      setDelta((d) => d + 1);
      return comment;
    },
    [postId, service]
  );

  const remove = useCallback(
    async (id: number) => {
      await service.remove(id);
      setComments((prev) => prev.filter((c) => c.id !== id));
      setDelta((d) => d - 1);
    },
    [service]
  );

  return {
    comments,
    status,
    error,
    hasMore: nextCursor !== null,
    delta,
    loadMore,
    retry: () => loadPage(nextCursor),
    add,
    remove,
  };
};

export type UseCommentsResult = ReturnType<typeof useComments>;

export default useComments;
