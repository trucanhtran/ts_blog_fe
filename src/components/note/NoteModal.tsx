"use client";

// import next
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, type ReactNode } from "react";

// import component
import { CloseIcon } from "@/components/icons";
import { NOTE_TITLE_ID } from "@/components/note/NoteDetailView";

// import lib
import { trapTabKey } from "@/lib/focus";

/**
 * Note detail over the feed (intercepted /notes/[id]). Esc, the close button and a click on
 * the backdrop go back in history, which also restores the feed's URL and scroll position.
 */
export const NoteModal = ({ children }: { children: ReactNode }) => {
  const t = useTranslations("detail");
  const router = useRouter();
  const dialog = useRef<HTMLDivElement>(null);

  const close = useCallback(() => router.back(), [router]);

  // Esc closes from anywhere (focus can fall back to <body>, e.g. after a button is
  // disabled). Nested dialogs call preventDefault() to keep the modal open.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) {
        event.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [close]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    dialog.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  return (
    <div
      data-testid="note-modal-backdrop"
      className="fixed inset-0 z-[60] overflow-y-auto bg-white md:bg-ink/60"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        className="flex min-h-full items-start justify-center md:items-center md:p-8"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div
          ref={dialog}
          role="dialog"
          aria-modal="true"
          aria-labelledby={NOTE_TITLE_ID}
          tabIndex={-1}
          onKeyDown={(event) => trapTabKey(event, dialog.current)}
          className="relative w-full max-w-[1080px] focus:outline-none"
        >
          <button
            type="button"
            onClick={close}
            aria-label={t("close")}
            className="absolute left-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-[0_2px_8px_rgba(31,31,31,.18)] hover:bg-white md:left-4 md:top-4"
          >
            <CloseIcon size={20} strokeWidth={2.5} />
          </button>
          {children}
        </div>
      </div>
    </div>
  );
};

export default NoteModal;
