"use client";

// import next
import { useLocale, useTranslations } from "next-intl";

// import component
import { LikeIcon } from "@/components/icons";

// import lib
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/format";

export interface LikeButtonProps {
  liked: boolean;
  count: number;
  onToggle: () => void;
  /** Note title, for a unique accessible name on cards ("Thích “…”"). */
  title?: string;
  /** compact = feed card meta row; detail = note detail action bar. */
  variant?: "compact" | "detail";
  disabled?: boolean;
  className?: string;
}

/**
 * The like control (sparkle icon + count). Kept in one place so the icon or wording can be
 * changed for the whole app here and in `LikeIcon`.
 */
export const LikeButton = ({
  liked,
  count,
  onToggle,
  title,
  variant = "compact",
  disabled,
  className,
}: LikeButtonProps) => {
  const t = useTranslations("note");
  const locale = useLocale();
  const compact = variant === "compact";
  const label = title ? t("likeNamed", { title }) : t("like");

  return (
    <>
      <button
        type="button"
        aria-pressed={liked}
        aria-label={label}
        disabled={disabled}
        onClick={onToggle}
        className={cn(
          "relative z-10 inline-flex shrink-0 items-center rounded-full transition-colors",
          compact
            ? // 20px row, 44px hit area: negative margins keep the card layout unchanged.
              "-my-3 -mr-2 h-11 gap-1 px-2 text-xs hover:text-ink"
            : "h-11 gap-1.5 px-3 text-sm font-bold hover:bg-surface",
          liked ? "text-brand-strong hover:text-brand-strong" : compact ? "text-muted" : "text-ink",
          className
        )}
      >
        <span
          key={liked ? "on" : "off"}
          className={cn("inline-flex", liked && "motion-safe:animate-like-pop")}
        >
          <LikeIcon size={compact ? 15 : 24} filled={liked} />
        </span>
        <span aria-hidden>{formatCount(count, locale)}</span>
      </button>
      <span className="sr-only">{t("likes", { count })}</span>
    </>
  );
};

export default LikeButton;
