"use client";

// import next
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

// import component
import { useToast } from "@/components/providers/ToastProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

// import hooks
import type { UseCommentsResult } from "@/hooks/useComments";

// import lib
import { formatRelativeTime } from "@/lib/format";

// import types
import type { Comment } from "@/types/comment";

export interface CommentListProps {
  comments: UseCommentsResult;
  total: number;
  noteAuthorId: number;
  viewerId: number | null;
}

/** "N bình luận" + the list (oldest first) + "Xem thêm bình luận". */
export const CommentList = ({ comments, total, noteAuthorId, viewerId }: CommentListProps) => {
  const t = useTranslations("detail.comments");
  const tc = useTranslations("common");
  const locale = useLocale();
  const { showToast } = useToast();
  const [confirming, setConfirming] = useState<Comment | null>(null);
  const [deleting, setDeleting] = useState(false);

  const canDelete = (comment: Comment) =>
    viewerId !== null && (comment.author?.id === viewerId || noteAuthorId === viewerId);

  const confirmDelete = async () => {
    if (!confirming) return;
    setDeleting(true);
    try {
      await comments.remove(confirming.id);
      showToast(t("deleted"));
      setConfirming(null);
    } catch {
      showToast(t("deleteError"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section aria-labelledby="comments-heading" className="border-t border-line pt-4">
      <h2 id="comments-heading" className="text-[17px] font-bold text-ink">
        {t("heading", { count: Math.max(0, total) })}
      </h2>

      {comments.comments.length > 0 && (
        <ul className="mt-4 flex flex-col gap-4">
          {comments.comments.map((comment) => {
            const name = comment.author?.name ?? t("deletedUser");
            return (
              <li key={comment.id} className="flex gap-3">
                <Avatar
                  name={name}
                  src={comment.author?.avatar_url}
                  seed={comment.author?.id ?? 0}
                  size={36}
                  decorative
                />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-ink">
                    {name}
                    {comment.author?.id === noteAuthorId && (
                      <span className="rounded bg-tint px-1.5 py-px text-[11px] font-bold text-brand-deep">
                        {t("authorBadge")}
                      </span>
                    )}
                  </p>
                  <p className="whitespace-pre-line break-words text-sm leading-[21px] text-ink">
                    {comment.content}
                  </p>
                  <div className="flex items-center gap-4 text-[13px] text-muted">
                    <time dateTime={comment.created_at}>
                      {formatRelativeTime(comment.created_at, locale)}
                    </time>
                    {canDelete(comment) && (
                      <button
                        type="button"
                        onClick={() => setConfirming(comment)}
                        className="-my-3 h-11 px-1 font-bold text-muted hover:text-ink"
                        aria-label={t("deleteNamed", { name })}
                      >
                        {t("delete")}
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {comments.status === "idle" && comments.comments.length === 0 && (
        <p className="mt-3 text-sm text-muted">{t("empty")}</p>
      )}
      {comments.status === "loading" && (
        <p role="status" className="mt-3 text-sm text-muted">
          {tc("loading")}
        </p>
      )}
      {comments.status === "error" && (
        <div role="alert" className="mt-3 flex items-center gap-3 text-sm text-ink">
          <span>{t("loadError")}</span>
          <Button variant="secondary" size="sm" onClick={() => void comments.retry()}>
            {tc("retry")}
          </Button>
        </div>
      )}
      {comments.hasMore && comments.status === "idle" && (
        <button
          type="button"
          onClick={() => void comments.loadMore()}
          className="mt-2 h-11 text-sm font-bold text-ink hover:text-brand-strong"
        >
          {t("more")}
        </button>
      )}

      <ConfirmDialog
        open={confirming !== null}
        title={t("confirmTitle")}
        body={t("confirmBody")}
        confirmLabel={t("delete")}
        cancelLabel={tc("cancel")}
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setConfirming(null)}
      />
    </section>
  );
};

export default CommentList;
