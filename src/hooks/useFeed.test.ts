import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useFeed } from "@/hooks/useFeed";
import { emitNoteEvent } from "@/lib/noteEvents";
import type { FetchNotesParams } from "@/lib/notes";
import { makeNote } from "@/test/fixtures";
import type { Topic } from "@/types/note";

const pageOf = (ids: number[], next: string | null) => ({
  data: ids.map((id) => makeNote({ id })),
  meta: { next_cursor: next },
});

describe("useFeed", () => {
  it("loads the first page, then follows next_cursor until null", async () => {
    const fetcher = vi.fn(async ({ cursor }: FetchNotesParams) =>
      cursor ? pageOf([3, 4], null) : pageOf([1, 2], "c2")
    );
    const { result } = renderHook(() => useFeed({ fetcher }));

    await waitFor(() => expect(result.current.notes.map((n) => n.id)).toEqual([1, 2]));
    expect(result.current.hasMore).toBe(true);

    await act(() => result.current.loadMore());
    expect(result.current.notes.map((n) => n.id)).toEqual([1, 2, 3, 4]);
    expect(result.current.hasMore).toBe(false);
    expect(fetcher).toHaveBeenLastCalledWith(expect.objectContaining({ cursor: "c2" }));

    await act(() => result.current.loadMore());
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("resets when the topic changes and drops stale responses", async () => {
    let resolveSlow: (v: ReturnType<typeof pageOf>) => void = () => {};
    const fetcher = vi.fn(({ topic }: FetchNotesParams) =>
      topic === "travel"
        ? new Promise<ReturnType<typeof pageOf>>((r) => (resolveSlow = r))
        : Promise.resolve(pageOf([10], null))
    );
    const { result, rerender } = renderHook(
      ({ topic }: { topic: Topic }) => useFeed({ topic, fetcher }),
      {
        initialProps: { topic: "travel" },
      }
    );

    rerender({ topic: "food" });
    await waitFor(() => expect(result.current.notes.map((n) => n.id)).toEqual([10]));

    await act(async () => resolveSlow(pageOf([99], null)));
    expect(result.current.notes.map((n) => n.id)).toEqual([10]);
  });

  it("surfaces errors and can retry", async () => {
    const fetcher = vi
      .fn()
      .mockRejectedValueOnce(new Error("Mất kết nối"))
      .mockResolvedValueOnce(pageOf([1], null));
    const { result } = renderHook(() => useFeed({ fetcher }));

    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(result.current.error).toBe("Mất kết nối");

    await act(() => result.current.loadMore());
    expect(result.current.status).toBe("idle");
    expect(result.current.notes).toHaveLength(1);
  });
});

describe("useFeed (Sprint 1)", () => {
  it("fetches nothing while disabled", async () => {
    const fetcher = vi.fn(async () => pageOf([1], null));
    const { result } = renderHook(() => useFeed({ fetcher, enabled: false }));
    await act(() => result.current.loadMore());
    expect(fetcher).not.toHaveBeenCalled();
    expect(result.current.notes).toEqual([]);
    expect(result.current.hasMore).toBe(false);
    expect(result.current.status).toBe("idle");
  });

  it("applies likes and deletes made elsewhere", async () => {
    const fetcher = vi.fn(async () => pageOf([1, 2], null));
    const { result } = renderHook(() => useFeed({ fetcher }));
    await waitFor(() => expect(result.current.notes).toHaveLength(2));

    act(() => emitNoteEvent({ type: "liked", id: 2, liked: true, likes_count: 7 }));
    expect(result.current.notes[1]).toMatchObject({ id: 2, liked: true, likes_count: 7 });

    act(() => emitNoteEvent({ type: "deleted", id: 1 }));
    expect(result.current.notes.map((n) => n.id)).toEqual([2]);
  });
});
