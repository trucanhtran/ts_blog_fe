"use client";

// import lib
import { useCallback, useEffect, useRef, useState } from "react";

import { getApiErrorMessage } from "@/lib/api";
import { fetchNotes, type FetchNotesParams } from "@/lib/notes";

// import types
import type { Paginated } from "@/types/api";
import type { FeedTab, Note, Topic } from "@/types/note";

export type FeedStatus = "idle" | "loading" | "error";

export interface UseFeedOptions {
  tab?: FeedTab;
  topic?: Topic;
  perPage?: number;
  /** Injected for tests; defaults to the real/mock notes service. */
  fetcher?: (params: FetchNotesParams) => Promise<Paginated<Note>>;
}

export interface UseFeedResult {
  notes: Note[];
  status: FeedStatus;
  error: string | null;
  hasMore: boolean;
  /** Load the next page (no-op while loading or when exhausted). Also used to retry. */
  loadMore: () => Promise<void>;
}

/**
 * Cursor-paginated feed. Changing `tab` / `topic` resets the list; responses that arrive
 * for an older tab/topic are dropped.
 */
export const useFeed = ({
  tab = "for_you",
  topic = "all",
  perPage = 20,
  fetcher = fetchNotes,
}: UseFeedOptions = {}): UseFeedResult => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [status, setStatus] = useState<FeedStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const generation = useRef(0);
  const cursor = useRef<string | null>(null);
  const more = useRef(true);
  const busy = useRef(false);

  const loadMore = useCallback(async () => {
    if (busy.current || !more.current) return;
    busy.current = true;
    const gen = generation.current;
    setStatus("loading");
    setError(null);

    try {
      const page = await fetcher({ cursor: cursor.current, perPage, tab, topic });
      if (gen !== generation.current) return;
      cursor.current = page.meta.next_cursor;
      more.current = page.meta.next_cursor !== null;
      setNotes((prev) => {
        const seen = new Set(prev.map((n) => n.id));
        return [...prev, ...page.data.filter((n) => !seen.has(n.id))];
      });
      setHasMore(more.current);
      setStatus("idle");
    } catch (err) {
      if (gen !== generation.current) return;
      setError(getApiErrorMessage(err));
      setStatus("error");
    } finally {
      if (gen === generation.current) busy.current = false;
    }
  }, [fetcher, perPage, tab, topic]);

  useEffect(() => {
    generation.current += 1;
    cursor.current = null;
    more.current = true;
    busy.current = false;
    setNotes([]);
    setHasMore(true);
    setError(null);
    void loadMore();
    return () => {
      generation.current += 1;
    };
  }, [loadMore]);

  return { notes, status, error, hasMore, loadMore };
};

export default useFeed;
