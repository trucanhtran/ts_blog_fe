"use client";

// import next
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent, type RefObject } from "react";

// import component
import { SendIcon } from "@/components/icons";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";

// import lib
import { getApiErrorMessage } from "@/lib/api";
import { COMMENT_MAX_LENGTH } from "@/lib/comments";
import { cn } from "@/lib/cn";
import { loginHref } from "@/lib/paths";

export interface CommentComposerProps {
  /** Resolves when the comment is saved; rejects with the API error. */
  onSubmit: (content: string) => Promise<unknown>;
  inputRef?: RefObject<HTMLInputElement | null>;
  className?: string;
}

/** Bottom bar of the note detail: avatar + input + send, or a sign-in prompt. */
export const CommentComposer = ({ onSubmit, inputRef, className }: CommentComposerProps) => {
  const t = useTranslations("detail.comments");
  const { status, user } = useAuth();
  const pathname = usePathname();
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ownRef = useRef<HTMLInputElement>(null);
  const input = inputRef ?? ownRef;

  if (status !== "authenticated" || !user) {
    return (
      <div className={cn("flex items-center gap-3 border-t border-line px-6 py-4", className)}>
        <p className="min-w-0 flex-1 text-sm text-muted">{t("signInPrompt")}</p>
        <Link
          href={loginHref(pathname)}
          className="flex h-11 shrink-0 items-center rounded-full bg-brand px-5 text-[15px] font-bold text-on-brand hover:bg-brand-hover hover:text-on-brand"
        >
          {t("signIn")}
        </Link>
      </div>
    );
  }

  const trimmed = value.trim();
  const tooLong = value.length > COMMENT_MAX_LENGTH;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!trimmed || tooLong || sending) return;
    setSending(true);
    setError(null);
    try {
      await onSubmit(trimmed);
      setValue("");
      // The send button is disabled again, so keep focus in the field for the next comment.
      input.current?.focus();
    } catch (err) {
      setError(getApiErrorMessage(err, t("sendError")));
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className={cn("flex flex-col gap-1.5 border-t border-line px-4 pb-5 pt-3 md:px-6", className)}
    >
      <div className="flex items-center gap-2.5">
        <Avatar name={user.name} src={user.avatar_url} size={40} tone="brand" decorative />
        <label htmlFor="comment-input" className="sr-only">
          {t("label")}
        </label>
        <input
          ref={input}
          id="comment-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={COMMENT_MAX_LENGTH}
          placeholder={t("placeholder")}
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "comment-error" : undefined}
          className="h-12 min-w-0 flex-1 rounded-full border border-[#A8A29E] px-[18px] text-[15px] text-ink placeholder:text-muted focus:outline-none focus-visible:border-brand-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand-strong"
        />
        <button
          type="submit"
          aria-label={t("send")}
          disabled={!trimmed || sending || tooLong}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand transition-colors hover:bg-brand-hover disabled:bg-surface disabled:text-muted"
        >
          <SendIcon size={20} />
        </button>
      </div>
      {error && (
        <p
          id="comment-error"
          role="alert"
          className="pl-[50px] text-[13px] font-semibold text-brand-strong"
        >
          {error}
        </p>
      )}
    </form>
  );
};

export default CommentComposer;
