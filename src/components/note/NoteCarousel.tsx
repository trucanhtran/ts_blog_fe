"use client";

// import next
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";

// import component
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";

// import lib
import { cn } from "@/lib/cn";

// import types
import type { NoteImage } from "@/types/note";

export interface NoteCarouselProps {
  images: NoteImage[];
  /** Used in the image alt text ("<title> — ảnh 2/6"). */
  title: string;
  className?: string;
}

const NAV_BUTTON =
  "absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-[0_2px_8px_rgba(31,31,31,.18)] transition-opacity hover:bg-white aria-disabled:cursor-default aria-disabled:opacity-40";

/**
 * Swipeable image viewer: native scroll-snap for touch, prev/next buttons, arrow keys,
 * "1/6" counter and dots.
 */
export const NoteCarousel = ({ images, title, className }: NoteCarouselProps) => {
  const t = useTranslations("detail.carousel");
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = images.length;

  // Track the visible slide while the user swipes or scrolls.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onScroll = () => {
      if (el.clientWidth === 0) return;
      setIndex(Math.min(count - 1, Math.max(0, Math.round(el.scrollLeft / el.clientWidth))));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [count]);

  const goTo = useCallback(
    (target: number) => {
      const next = Math.min(count - 1, Math.max(0, target));
      setIndex(next);
      const el = scroller.current;
      if (el && typeof el.scrollTo === "function") {
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        el.scrollTo({ left: next * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
      }
    },
    [count]
  );

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(index + 1);
    }
  };

  if (count === 0) return null;
  const atStart = index === 0;
  const atEnd = index === count - 1;

  return (
    <div
      role="region"
      aria-roledescription={t("role")}
      aria-label={t("label")}
      tabIndex={0}
      onKeyDown={onKeyDown}
      className={cn("relative h-full w-full focus-visible:outline-offset-[-4px]", className)}
    >
      <div
        ref={scroller}
        className="scrollbar-none flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {images.map((image, i) => (
          <div
            key={`${image.url}-${i}`}
            role="group"
            aria-roledescription={t("slide")}
            aria-label={t("position", { current: i + 1, total: count })}
            aria-hidden={i !== index ? true : undefined}
            className="relative h-full w-full shrink-0 snap-center snap-always"
          >
            <Image
              src={image.url}
              alt={t("alt", { title, current: i + 1, total: count })}
              fill
              unoptimized
              priority={i === 0}
              sizes="(max-width: 768px) 100vw, 660px"
              className="object-contain"
            />
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <span
            aria-hidden
            className="absolute right-4 top-4 rounded-full bg-ink/70 px-2.5 py-1 text-[13px] font-semibold tabular-nums text-white md:right-5 md:top-5"
          >
            {index + 1}/{count}
          </span>
          <p aria-live="polite" className="sr-only">
            {t("position", { current: index + 1, total: count })}
          </p>
          <button
            type="button"
            aria-label={t("previous")}
            aria-disabled={atStart}
            onClick={() => !atStart && goTo(index - 1)}
            className={cn(NAV_BUTTON, "left-3 md:left-4")}
          >
            <ChevronLeftIcon size={22} />
          </button>
          <button
            type="button"
            aria-label={t("next")}
            aria-disabled={atEnd}
            onClick={() => !atEnd && goTo(index + 1)}
            className={cn(NAV_BUTTON, "right-3 md:right-4")}
          >
            <ChevronRightIcon size={22} />
          </button>
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5 md:bottom-5"
          >
            {images.map((image, i) => (
              <span
                key={`${image.url}-dot-${i}`}
                data-active={i === index ? "true" : undefined}
                className={cn(
                  "h-1.5 rounded-full shadow-[0_0_2px_rgba(31,31,31,.4)] transition-all",
                  i === index ? "w-[18px] bg-brand" : "w-1.5 bg-white"
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default NoteCarousel;
