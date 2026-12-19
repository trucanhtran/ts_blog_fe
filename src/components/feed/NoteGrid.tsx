"use client";

// import next
import { useTranslations } from "next-intl";
import { useCallback } from "react";

// import component
import { FeedSkeleton } from "@/components/feed/FeedSkeleton";
import { LoadMoreSentinel } from "@/components/feed/LoadMoreSentinel";
import { Button } from "@/components/ui/Button";
import { MasonryGrid } from "@/components/ui/MasonryGrid";
import { NoteCard } from "@/components/ui/NoteCard";

// import hooks
import type { UseFeedResult } from "@/hooks/useFeed";

// import lib
import { coverAspect, estimateCardTextHeight } from "@/lib/masonry";

// import types
import type { Note } from "@/types/note";

const noteKey = (note: Note) => note.id;
const estimateNoteHeight = (note: Note, columnWidth: number) =>
  columnWidth * coverAspect(note.cover) + estimateCardTextHeight(note.title, columnWidth);

export interface NoteGridProps {
  feed: UseFeedResult;
  label: string;
  /** Shown when the list is empty. */
  empty: string;
  /** Highlight these words in card titles (search results). */
  highlight?: string;
}

/** A paginated masonry of notes with its loading, empty, error and end states. */
export const NoteGrid = ({ feed, label, empty, highlight }: NoteGridProps) => {
  const t = useTranslations("home");
  const tc = useTranslations("common");
  const { notes, status, error, hasMore, loadMore } = feed;

  const renderNote = useCallback(
    (note: Note, index: number) => (
      <NoteCard
        note={note}
        highlight={highlight}
        posInSet={index + 1}
        setSize={hasMore ? -1 : notes.length}
      />
    ),
    [hasMore, notes.length, highlight]
  );

  return (
    <section>
      {notes.length === 0 && status === "loading" && <FeedSkeleton />}

      {notes.length > 0 && (
        <MasonryGrid
          role="feed"
          aria-label={label}
          aria-busy={status === "loading"}
          items={notes}
          getKey={noteKey}
          estimateHeight={estimateNoteHeight}
          renderItem={renderNote}
        />
      )}

      {notes.length === 0 && status === "idle" && !hasMore && (
        <p className="py-16 text-center text-base text-muted">{empty}</p>
      )}

      {status === "error" && (
        <div role="alert" className="flex flex-col items-center gap-3 py-10 text-center">
          <p className="text-base text-ink">{error ?? tc("error")}</p>
          <Button variant="secondary" onClick={() => void loadMore()}>
            {tc("retry")}
          </Button>
        </div>
      )}

      <LoadMoreSentinel onLoadMore={loadMore} disabled={status !== "idle" || !hasMore} />

      <div aria-live="polite" className="py-6 text-center text-sm text-muted">
        {status === "loading" && notes.length > 0 && tc("loading")}
        {!hasMore && notes.length > 0 && t("end")}
      </div>
    </section>
  );
};

export default NoteGrid;
