/** Cursor-paginated list envelope returned by the TS API. */
export interface Paginated<T> {
  data: T[];
  meta: {
    /** Opaque cursor for the next page; `null` when there are no more items. */
    next_cursor: string | null;
  };
}

/** Error bodies the API can return. */
export type ApiErrorBody = { error: string } | { errors: string[] };
