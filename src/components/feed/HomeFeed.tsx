"use client";

// import next
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";

// import component
import { LogoMark } from "@/components/brand/Logo";
import { FeedSkeleton } from "@/components/feed/FeedSkeleton";
import { LoadMoreSentinel } from "@/components/feed/LoadMoreSentinel";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { MasonryGrid } from "@/components/ui/MasonryGrid";
import { NoteCard } from "@/components/ui/NoteCard";

// import hooks
import { useFeed } from "@/hooks/useFeed";

// import lib
import { cn } from "@/lib/cn";
import { coverAspect, estimateCardTextHeight } from "@/lib/masonry";
import { isFeedTabAvailable } from "@/lib/notes";
import { noteHref } from "@/lib/paths";
import { takePendingNote } from "@/lib/pendingNote";

// import types
import { TOPICS, type FeedTab, type Note, type Topic } from "@/types/note";

const TABS: readonly FeedTab[] = ["for_you", "following", "nearby"];

const noteKey = (note: Note) => note.id;
const estimateNoteHeight = (note: Note, columnWidth: number) =>
  columnWidth * coverAspect(note.cover) + estimateCardTextHeight(note.title, columnWidth);

/** Home: feed tabs + topic chips + masonry of notes with infinite scroll. */
export const HomeFeed = () => {
  const t = useTranslations("home");
  const tt = useTranslations("topics");
  const tc = useTranslations("common");
  const router = useRouter();
  const [tab, setTab] = useState<FeedTab>("for_you");
  const [topic, setTopic] = useState<Topic>("all");
  // A note that was just posted opens over the feed.
  useEffect(() => {
    const id = takePendingNote();
    if (id !== null) router.push(noteHref(id));
  }, [router]);

  const available = isFeedTabAvailable(tab);
  const { notes, status, error, hasMore, loadMore } = useFeed({ tab, topic, enabled: available });

  const renderNote = useCallback(
    (note: Note, index: number) => (
      <NoteCard note={note} posInSet={index + 1} setSize={hasMore ? -1 : notes.length} />
    ),
    [hasMore, notes.length]
  );

  const firstLoad = notes.length === 0 && status === "loading";
  const empty = available && notes.length === 0 && status === "idle" && !hasMore;

  return (
    <div className="px-2 pb-12 sm:px-4 md:px-6">
      <h1 className="sr-only">{t("heading")}</h1>

      <div
        role="group"
        aria-label={t("tabsLabel")}
        className="flex justify-center gap-1 border-b border-line md:justify-start md:gap-2"
      >
        {TABS.map((key) => {
          const active = key === tab;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(key)}
              className={cn(
                "-mb-px h-11 border-b-[3px] px-3 text-[15px] transition-colors md:h-12 md:px-4 md:text-base",
                active
                  ? "border-brand font-bold text-ink"
                  : "border-transparent font-medium text-muted hover:text-ink"
              )}
            >
              {key === "following" ? (
                <>
                  <span className="md:hidden">{t("tabs.followingShort")}</span>
                  <span className="hidden md:inline">{t("tabs.following")}</span>
                </>
              ) : (
                t(`tabs.${key}`)
              )}
            </button>
          );
        })}
      </div>

      <div
        role="group"
        aria-label={t("topicsLabel")}
        className="scrollbar-none -mx-2 flex gap-2 overflow-x-auto px-3 py-2.5 sm:-mx-4 sm:px-4 md:-mx-6 md:px-6 md:pb-1 md:pt-4"
      >
        {TOPICS.map((key) => (
          <Chip key={key} selected={key === topic} onClick={() => setTopic(key)}>
            {tt(key)}
          </Chip>
        ))}
      </div>

      <section className="mt-1 md:mt-5">
        {firstLoad && <FeedSkeleton />}

        {notes.length > 0 && (
          <MasonryGrid
            role="feed"
            aria-label={t("feedLabel")}
            aria-busy={status === "loading"}
            items={notes}
            getKey={noteKey}
            estimateHeight={estimateNoteHeight}
            renderItem={renderNote}
          />
        )}

        {empty && <p className="py-16 text-center text-base text-muted">{t("empty")}</p>}

        {!available && (
          <div className="mx-auto flex max-w-sm flex-col items-center py-16 text-center">
            <LogoMark size={56} tone="pink" />
            <h2 className="mt-4 text-lg font-bold text-ink">{t("soon.title")}</h2>
            <p className="mt-1 text-[15px] text-muted">{t(`soon.${tab}`)}</p>
          </div>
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
    </div>
  );
};

export default HomeFeed;
