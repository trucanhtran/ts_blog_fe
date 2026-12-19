"use client";

// import lib
import { useEffect, useRef } from "react";

export interface LoadMoreSentinelProps {
  onLoadMore: () => void;
  /** Stop observing (while loading, on error, or when the feed is exhausted). */
  disabled?: boolean;
  /** Start loading this far before the sentinel scrolls into view. */
  rootMargin?: string;
}

/**
 * Invisible marker at the end of a feed. Re-arming after each page means a short page
 * that leaves the sentinel on screen immediately triggers the next load.
 */
export const LoadMoreSentinel = ({
  onLoadMore,
  disabled = false,
  rootMargin = "800px 0px",
}: LoadMoreSentinelProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const callback = useRef(onLoadMore);

  useEffect(() => {
    callback.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    const el = ref.current;
    if (disabled || !el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) callback.current();
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [disabled, rootMargin]);

  return <div ref={ref} aria-hidden className="h-px w-full" data-testid="load-more-sentinel" />;
};

export default LoadMoreSentinel;
