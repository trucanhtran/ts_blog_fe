"use client";

// import lib
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import {
  columnCountForWidth,
  columnWidthFor,
  gapForWidth,
  placeItems,
  rowGapForWidth,
} from "@/lib/masonry";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface MasonryGridProps<T> {
  items: readonly T[];
  getKey: (item: T) => string | number;
  /** Estimated rendered height of an item for a given column width (media + text). */
  estimateHeight: (item: T, columnWidth: number) => number;
  renderItem: (item: T, index: number) => ReactNode;
  /** Column count used before the container is measured (server render / first paint). */
  initialColumns?: number;
  /** Fixed container width — skips measuring (tests, previews). */
  width?: number;
  className?: string;
  role?: string;
  "aria-label"?: string;
  "aria-busy"?: boolean;
}

/**
 * Pinterest-style masonry: each item goes into the currently shortest column, in feed order.
 * Uses estimated heights (from cover width/height) so it needs no per-item measuring and
 * appending a page never moves cards that are already placed.
 */
export const MasonryGrid = <T,>({
  items,
  getKey,
  estimateHeight,
  renderItem,
  initialColumns = 2,
  width: fixedWidth,
  className,
  ...aria
}: MasonryGridProps<T>) => {
  const ref = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<number | null>(null);
  const width = fixedWidth ?? measured;

  useIsomorphicLayoutEffect(() => {
    if (fixedWidth !== undefined) return;
    const el = ref.current;
    if (!el) return;

    const update = () => setMeasured(el.getBoundingClientRect().width);
    update();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fixedWidth]);

  const layout = useMemo(() => {
    const columns = width ? columnCountForWidth(width) : initialColumns;
    const gap = gapForWidth(width ?? 0);
    const rowGap = rowGapForWidth(width ?? 0);
    const columnWidth = columnWidthFor(width ?? 0, columns, gap);
    const placement = placeItems(
      items,
      columns,
      (item) => estimateHeight(item, columnWidth),
      rowGap
    );
    return { gap, rowGap, ...placement };
  }, [items, width, initialColumns, estimateHeight]);

  return (
    <div
      ref={ref}
      className={cn("flex w-full items-start", className)}
      style={{ gap: layout.gap }}
      data-columns={layout.columns.length}
      {...aria}
    >
      {layout.columns.map((indices, c) => (
        <div
          key={c}
          className="flex min-w-0 flex-1 flex-col"
          style={{ gap: layout.rowGap }}
          data-testid="masonry-column"
        >
          {indices.map((i) => (
            <Fragment key={getKey(items[i])}>{renderItem(items[i], i)}</Fragment>
          ))}
        </div>
      ))}
    </div>
  );
};

export default MasonryGrid;
