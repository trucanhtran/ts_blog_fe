"use client";

// import next
import { useCallback, useEffect, useRef, useState } from "react";

// import component
import { useAuth } from "@/components/providers/AuthProvider";

// import lib
import { getApiErrorMessage, getApiStatus } from "@/lib/api";
import { fetchNote } from "@/lib/notes";

// import types
import type { NoteDetail } from "@/types/note";

export type UseNoteState =
  | { status: "loading" }
  | { status: "ready"; note: NoteDetail }
  | { status: "not_found" }
  | { status: "error"; message: string };

/**
 * GET /posts/:id. Waits for the session first: drafts are only visible to their author,
 * and `liked` depends on who is asking.
 */
export const useNote = (id: number, fetcher: (id: number) => Promise<NoteDetail> = fetchNote) => {
  const { status: authStatus, user } = useAuth();
  const [state, setState] = useState<UseNoteState>({ status: "loading" });
  const generation = useRef(0);
  const viewerId = user?.id ?? null;

  const load = useCallback(async () => {
    const gen = (generation.current += 1);
    if (!Number.isInteger(id) || id <= 0) {
      setState({ status: "not_found" });
      return;
    }
    setState({ status: "loading" });
    try {
      const note = await fetcher(id);
      if (gen === generation.current) setState({ status: "ready", note });
    } catch (error) {
      if (gen !== generation.current) return;
      if (getApiStatus(error) === 404) setState({ status: "not_found" });
      else setState({ status: "error", message: getApiErrorMessage(error) });
    }
    // viewerId: refetch when a different user signs in or out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, fetcher, viewerId]);

  useEffect(() => {
    if (authStatus === "loading") return;
    void load();
    return () => {
      generation.current += 1;
    };
  }, [authStatus, load]);

  return { state, reload: load };
};

export default useNote;
