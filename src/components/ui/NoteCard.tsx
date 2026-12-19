"use client";

// import next
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";

// import component
import { BookmarkIcon, ImageIcon } from "@/components/icons";
import { LikeButton } from "@/components/note/LikeButton";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { HighlightedText } from "@/components/ui/HighlightedText";

// import hooks
import { useNoteLike } from "@/hooks/useNoteLike";

// import lib
import { cn } from "@/lib/cn";
import { coverAspect } from "@/lib/masonry";

// import theme
import { placeholderTones } from "@/theme/tokens";

// import types
import type { Note } from "@/types/note";

export interface NoteCardProps {
  note: Note;
  /** 1-based position in the feed (for role="feed" semantics). */
  posInSet?: number;
  /** Total items, or -1 when unknown (more pages). */
  setSize?: number;
  onToggleSave?: (note: Note, saved: boolean) => void;
  /** Search query whose words are marked in the title. */
  highlight?: string;
  className?: string;
}

export const noteHref = (note: Pick<Note, "id">) => `/notes/${note.id}`;

export const NoteCard = ({
  note,
  posInSet,
  setSize,
  onToggleSave,
  highlight,
  className,
}: NoteCardProps) => {
  const t = useTranslations("note");
  const [saved, setSaved] = useState(note.saved);
  const like = useNoteLike(note);

  const titleId = `note-${note.id}-title`;
  const aspect = coverAspect(note.cover);
  const tone = placeholderTones[note.id % placeholderTones.length];

  const toggleSave = () => {
    const next = !saved;
    setSaved(next);
    onToggleSave?.(note, next);
  };

  return (
    <article
      aria-labelledby={titleId}
      aria-posinset={posInSet}
      aria-setsize={setSize}
      className={cn("group relative", className)}
    >
      <div
        className="relative overflow-hidden rounded-xl md:rounded-2xl"
        style={{ aspectRatio: `1 / ${aspect}`, backgroundColor: tone }}
      >
        {note.cover?.url ? (
          <Image
            src={note.cover.url}
            alt=""
            fill
            unoptimized
            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 25vw, 240px"
            className="object-cover"
          />
        ) : note.cover ? (
          <div
            data-testid="cover-placeholder"
            className="flex h-full items-center justify-center text-[#A8A29E]"
          >
            <ImageIcon size={36} />
          </div>
        ) : (
          <div data-testid="text-cover" className="flex h-full items-center p-4">
            <p className="line-clamp-6 text-[15px] font-semibold leading-6 text-ink">
              {note.summary || note.title}
            </p>
          </div>
        )}

        {/* Desktop hover / keyboard-focus actions. Hidden on touch layouts. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden bg-ink/40 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 md:block"
        />
        <div className="absolute right-2 top-2 z-10 hidden opacity-0 transition-opacity focus-within:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 md:block">
          <Button
            variant={saved ? "dark" : "primary"}
            aria-pressed={saved}
            aria-label={
              saved
                ? t("unsaveNamed", { title: note.title })
                : t("saveNamed", { title: note.title })
            }
            onClick={toggleSave}
          >
            <BookmarkIcon size={16} filled={saved} />
            {saved ? t("saved") : t("save")}
          </Button>
        </div>
      </div>

      <div className="px-1 pt-1.5 md:pt-2">
        <h3
          id={titleId}
          className="line-clamp-2 text-[13px] font-semibold leading-[18px] md:text-sm md:leading-5"
        >
          {/* Stretched link: the whole card is clickable, buttons sit above it (z-10). */}
          <Link
            href={noteHref(note)}
            className="text-ink after:absolute after:inset-0 after:rounded-xl after:content-[''] hover:text-ink focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-brand-strong md:after:rounded-2xl"
          >
            <HighlightedText text={note.title} query={highlight} />
          </Link>
        </h3>
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted">
          <Avatar
            name={note.author.name}
            src={note.author.avatar_url}
            seed={note.author.id}
            size={20}
            decorative
          />
          <span className="min-w-0 flex-1 truncate">{note.author.name}</span>
          <LikeButton
            liked={like.liked}
            count={like.likes_count}
            onToggle={() => void like.toggle()}
            title={note.title}
          />
        </div>
      </div>
    </article>
  );
};

export default NoteCard;
