"use client";

// import next
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";

// import component
import { LogoMark } from "@/components/brand/Logo";
import { BookmarkIcon, CommentIcon, ShareIcon, TrashIcon } from "@/components/icons";
import { CommentComposer } from "@/components/note/CommentComposer";
import { CommentList } from "@/components/note/CommentList";
import { LikeButton } from "@/components/note/LikeButton";
import { NoteCarousel } from "@/components/note/NoteCarousel";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

// import hooks
import { useComments } from "@/hooks/useComments";
import { useNote } from "@/hooks/useNote";
import { useNoteLike } from "@/hooks/useNoteLike";

// import lib
import { cn } from "@/lib/cn";
import { formatCount, formatRelativeTime } from "@/lib/format";
import { emitNoteEvent } from "@/lib/noteEvents";
import { deleteNote } from "@/lib/notes";

// import theme
import { placeholderTones } from "@/theme/tokens";

// import types
import { TOPIC_SLUGS, type NoteDetail, type TopicSlug } from "@/types/note";

export const NOTE_TITLE_ID = "note-detail-title";

export interface NoteDetailViewProps {
  id: number;
  /** modal = opened from the feed (closes with router.back()); page = direct visit. */
  variant?: "modal" | "page";
}

const FRAME =
  "overflow-hidden bg-white md:flex md:rounded-[32px] md:shadow-[0_2px_24px_rgba(31,31,31,.10)]";

/** Loads a note and renders the detail card (images | text, comments, actions). */
export const NoteDetailView = ({ id, variant = "page" }: NoteDetailViewProps) => {
  const t = useTranslations("detail");
  const tc = useTranslations("common");
  const { state, reload } = useNote(id);

  if (state.status === "ready") return <NoteDetailCard note={state.note} variant={variant} />;

  const heights = variant === "modal" ? "md:h-[min(720px,calc(100vh-64px))]" : "md:h-[720px]";
  return (
    <div className={cn(FRAME, heights, "flex items-center justify-center px-6 py-24 md:py-0")}>
      {state.status === "loading" && (
        <p role="status" className="text-base text-muted">
          <span id={NOTE_TITLE_ID}>{tc("loading")}</span>
        </p>
      )}
      {state.status === "not_found" && (
        <div className="flex max-w-sm flex-col items-center text-center">
          <LogoMark size={64} tone="pink" />
          <h1 id={NOTE_TITLE_ID} className="mt-5 text-xl font-bold text-ink">
            {t("notFound.title")}
          </h1>
          <p className="mt-2 text-[15px] text-muted">{t("notFound.body")}</p>
          <ButtonLink href="/" variant="secondary" className="mt-5">
            {t("notFound.home")}
          </ButtonLink>
        </div>
      )}
      {state.status === "error" && (
        <div role="alert" className="flex flex-col items-center gap-3 text-center">
          <h1 id={NOTE_TITLE_ID} className="text-base text-ink">
            {state.message || tc("error")}
          </h1>
          <Button variant="secondary" onClick={() => void reload()}>
            {tc("retry")}
          </Button>
        </div>
      )}
    </div>
  );
};

interface NoteDetailCardProps {
  note: NoteDetail;
  variant: "modal" | "page";
}

const NoteDetailCard = ({ note, variant }: NoteDetailCardProps) => {
  const t = useTranslations("detail");
  const tn = useTranslations("note");
  const tc = useTranslations("common");
  const tt = useTranslations("topics");
  const locale = useLocale();
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const like = useNoteLike(note);
  const comments = useComments(note.id);
  const commentInput = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState(note.saved);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isOwner = user !== null && user.id === note.author.id;
  const commentsTotal = note.comments_count + comments.delta;
  const tone = placeholderTones[note.id % placeholderTones.length];
  const hasImages = note.images.length > 0;
  const ratio = hasImages ? note.images[0].height / note.images[0].width : 1;
  const heights = variant === "modal" ? "md:h-[min(720px,calc(100vh-64px))]" : "md:h-[720px]";
  const topicSlug = note.topic?.slug;
  const topicLabel = note.topic
    ? (TOPIC_SLUGS as readonly string[]).includes(topicSlug ?? "")
      ? tt(topicSlug as TopicSlug)
      : note.topic.name
    : null;

  const share = async () => {
    const url = `${window.location.origin}/notes/${note.id}`;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: note.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      showToast(t("linkCopied"));
    } catch {
      // Share sheet dismissed or clipboard blocked: nothing to report.
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteNote(note.id);
      emitNoteEvent({ type: "deleted", id: note.id });
      showToast(t("deleted"));
      setConfirmOpen(false);
      if (variant === "modal") router.back();
      else router.replace("/");
    } catch {
      showToast(t("deleteError"));
      setDeleting(false);
    }
  };

  return (
    <article aria-labelledby={NOTE_TITLE_ID} className={cn(FRAME, heights)}>
      <div
        className="relative w-full md:h-full md:min-w-0 md:flex-[1_1_400px]"
        style={{
          backgroundColor: hasImages ? "#ECEAE8" : tone,
          aspectRatio: `1 / ${Math.min(1.33, Math.max(0.75, ratio))}`,
        }}
      >
        {/* aspect-ratio only applies below md; the desktop frame has a fixed height. */}
        <div className="absolute inset-0">
          {hasImages ? (
            <NoteCarousel images={note.images} title={note.title} />
          ) : (
            <div data-testid="detail-text-cover" className="flex h-full items-center p-8 md:p-12">
              <p className="line-clamp-[10] text-2xl font-bold leading-9 text-ink md:text-[28px] md:leading-10">
                {note.summary || note.title}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-col md:h-full md:flex-[1_1_400px]">
        <div className="flex items-center gap-1 px-3 pb-2 pt-3 md:px-5 md:pb-3 md:pt-5">
          <LikeButton
            variant="detail"
            liked={like.liked}
            count={like.likes_count}
            onToggle={() => void like.toggle()}
          />
          <button
            type="button"
            onClick={() => commentInput.current?.focus()}
            aria-label={t("commentAction")}
            className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink hover:bg-surface"
          >
            <CommentIcon size={24} />
            <span aria-hidden>{formatCount(commentsTotal, locale)}</span>
          </button>
          <button
            type="button"
            onClick={() => void share()}
            aria-label={t("share")}
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-surface"
          >
            <ShareIcon size={22} />
          </button>
          {isOwner && (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink hover:bg-surface"
            >
              <TrashIcon size={20} />
              <span className="hidden sm:inline">{t("delete")}</span>
              <span className="sr-only sm:hidden">{t("delete")}</span>
            </button>
          )}
          <span className="flex-1" />
          <Button
            variant={saved ? "dark" : "primary"}
            aria-pressed={saved}
            onClick={() => setSaved((v) => !v)}
            className="font-bold"
          >
            <BookmarkIcon size={16} filled={saved} />
            {saved ? tn("saved") : tn("save")}
          </Button>
        </div>

        <div className="flex flex-col gap-4 px-5 pb-5 pt-1 md:min-h-0 md:flex-1 md:overflow-y-auto md:px-8">
          <div className="flex items-center gap-3">
            <Avatar
              name={note.author.name}
              src={note.author.avatar_url}
              seed={note.author.id}
              size={48}
              decorative
            />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-[15px] font-bold text-ink">{note.author.name}</span>
              <span className="truncate text-[13px] text-muted">@{note.author.username}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            {!note.published && (
              <span className="self-start rounded-full bg-surface px-3 py-1 text-xs font-bold text-ink">
                {t("draft")}
              </span>
            )}
            <h1
              id={NOTE_TITLE_ID}
              className="break-words text-[22px] font-extrabold leading-[30px] tracking-[-0.01em] text-ink md:text-[26px] md:leading-[34px]"
            >
              {note.title}
            </h1>
            {note.content && (
              <p className="whitespace-pre-line break-words text-[15px] leading-6 text-[#2B2B2B]">
                {note.content}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[13px] text-muted">
            {topicLabel && (
              <span className="rounded-full bg-tint px-3 py-1 font-semibold text-brand-deep">
                {topicLabel}
              </span>
            )}
            <time dateTime={note.created_at}>{formatRelativeTime(note.created_at, locale)}</time>
            <span>{tn("likes", { count: like.likes_count })}</span>
          </div>

          <CommentList
            comments={comments}
            total={commentsTotal}
            noteAuthorId={note.author.id}
            viewerId={user?.id ?? null}
          />
        </div>

        <CommentComposer onSubmit={comments.add} inputRef={commentInput} />
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title={t("confirmDelete.title")}
        body={t("confirmDelete.body")}
        confirmLabel={t("confirmDelete.confirm")}
        cancelLabel={tc("cancel")}
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setConfirmOpen(false)}
      />
    </article>
  );
};

export default NoteDetailView;
