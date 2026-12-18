// Tiny in-page event bus so a like or delete in the note detail updates cards in the feed.

import type { LikeResult } from "@/types/note";

export type NoteEvent =
  | ({ type: "liked"; id: number } & LikeResult)
  | { type: "deleted"; id: number };

const listeners = new Set<(event: NoteEvent) => void>();

export const emitNoteEvent = (event: NoteEvent): void => {
  listeners.forEach((listener) => listener(event));
};

/** Returns an unsubscribe function. */
export const subscribeNoteEvents = (listener: (event: NoteEvent) => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
