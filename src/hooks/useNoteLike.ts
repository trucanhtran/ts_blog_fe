"use client";

// import next
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

// import component
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";

// import lib
import { getApiStatus } from "@/lib/api";
import { emitNoteEvent } from "@/lib/noteEvents";
import { setNoteLiked } from "@/lib/notes";
import { loginHref } from "@/lib/paths";

// import types
import type { LikeResult, Note } from "@/types/note";

export interface UseNoteLikeResult extends LikeResult {
  pending: boolean;
  toggle: () => Promise<void>;
}

/**
 * Like / unlike with an optimistic update. A failed request rolls back and shows a toast;
 * signed-out users are sent to the login page and come back here afterwards.
 */
export const useNoteLike = (
  note: Pick<Note, "id" | "liked" | "likes_count">,
  setLiked: (id: number, liked: boolean) => Promise<LikeResult> = setNoteLiked
): UseNoteLikeResult => {
  const t = useTranslations("note");
  const { status } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const pathname = usePathname();

  const [state, setState] = useState<LikeResult>({
    liked: note.liked,
    likes_count: note.likes_count,
  });
  const [pending, setPending] = useState(false);
  const busy = useRef(false);

  // Follow the server's numbers when the note changes from outside (feed refresh, events).
  useEffect(() => {
    if (!busy.current) setState({ liked: note.liked, likes_count: note.likes_count });
  }, [note.id, note.liked, note.likes_count]);

  const toggle = useCallback(async () => {
    if (status !== "authenticated") {
      if (status === "anonymous") router.push(loginHref(pathname));
      return;
    }
    if (busy.current) return;

    const previous = state;
    const next: LikeResult = {
      liked: !previous.liked,
      likes_count: Math.max(0, previous.likes_count + (previous.liked ? -1 : 1)),
    };
    busy.current = true;
    setPending(true);
    setState(next);

    try {
      const result = await setLiked(note.id, next.liked);
      setState(result);
      emitNoteEvent({ type: "liked", id: note.id, ...result });
    } catch (error) {
      setState(previous);
      if (getApiStatus(error) === 401) router.push(loginHref(pathname));
      else showToast(t("likeError"));
    } finally {
      busy.current = false;
      setPending(false);
    }
  }, [status, state, setLiked, note.id, router, pathname, showToast, t]);

  return { ...state, pending, toggle };
};

export default useNoteLike;
