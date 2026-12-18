// After posting, the app returns to the feed and opens the new note there (as the modal),
// so "back" leads to the feed rather than to the filled-in form. Any soft navigation to
// /notes/:id is intercepted as a modal, so the form cannot simply push the note URL.

let pending: number | null = null;

export const setPendingNote = (id: number): void => {
  pending = id;
};

/** Returns the note to open (once) and clears it. */
export const takePendingNote = (): number | null => {
  const id = pending;
  pending = null;
  return id;
};
