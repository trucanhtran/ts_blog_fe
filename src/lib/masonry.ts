/**
 * Masonry layout helpers (pure, framework-free).
 *
 * Items are placed one by one, in feed order, into the currently shortest column
 * (ties go to the leftmost). Placement of item N only depends on items 0..N-1, so
 * appending a new page never moves cards that are already on screen.
 */

/** Container-width breakpoints → column count (container width, not viewport). */
export const COLUMN_BREAKPOINTS: ReadonlyArray<{ below: number; columns: number }> = [
  { below: 640, columns: 2 },
  { below: 1024, columns: 3 },
  { below: 1280, columns: 4 },
  { below: 1600, columns: 5 },
];
export const MAX_COLUMNS = 6;

export const columnCountForWidth = (width: number): number => {
  for (const bp of COLUMN_BREAKPOINTS) {
    if (width < bp.below) return bp.columns;
  }
  return MAX_COLUMNS;
};

/** Horizontal gap between columns: tighter on phones. */
export const gapForWidth = (width: number): number => (width < 640 ? 8 : 16);

/** Vertical gap between cards in a column. */
export const rowGapForWidth = (width: number): number => (width < 640 ? 14 : 20);

export const columnWidthFor = (containerWidth: number, columns: number, gap: number): number =>
  columns <= 0 ? 0 : Math.max(0, (containerWidth - gap * (columns - 1)) / columns);

/** Covers are cropped to between 4:3 landscape and 4:7 portrait so one photo can't dominate. */
export const MIN_ASPECT = 0.75;
export const MAX_ASPECT = 1.75;
/** Height/width used for text-only notes (no cover). */
export const TEXT_CARD_ASPECT = 1.25;

export const clampAspect = (ratio: number): number =>
  Number.isFinite(ratio) ? Math.min(MAX_ASPECT, Math.max(MIN_ASPECT, ratio)) : 1;

/** height / width of the media block for a cover (or the text-only fallback). */
export const coverAspect = (cover: { width: number; height: number } | null | undefined): number =>
  cover && cover.width > 0 && cover.height > 0
    ? clampAspect(cover.height / cover.width)
    : TEXT_CARD_ASPECT;

/** Rough number of title lines (1 or 2, the card clamps at 2). */
export const estimateTitleLines = (title: string, columnWidth: number, fontPx = 14): 1 | 2 => {
  const avgCharWidth = fontPx * 0.55;
  const charsPerLine = Math.max(1, Math.floor((columnWidth - 8) / avgCharWidth));
  return title.length > charsPerLine ? 2 : 1;
};

/** Height of the text block under a card's media: padding + title lines + author row. */
export const estimateCardTextHeight = (title: string, columnWidth: number): number =>
  8 + estimateTitleLines(title, columnWidth) * 20 + 6 + 20;

export interface Placement {
  /** Item indices per column, in feed order within each column. */
  columns: number[][];
  /** Resulting column heights. */
  heights: number[];
}

export const placeItems = <T>(
  items: readonly T[],
  columnCount: number,
  getHeight: (item: T, index: number) => number,
  rowGap = 0
): Placement => {
  const count = Math.max(1, Math.floor(columnCount));
  const columns: number[][] = Array.from({ length: count }, () => []);
  const heights: number[] = Array.from({ length: count }, () => 0);

  items.forEach((item, index) => {
    let target = 0;
    for (let c = 1; c < count; c += 1) {
      if (heights[c] < heights[target]) target = c;
    }
    const gap = columns[target].length > 0 ? rowGap : 0;
    heights[target] += gap + Math.max(0, getHeight(item, index));
    columns[target].push(index);
  });

  return { columns, heights };
};
