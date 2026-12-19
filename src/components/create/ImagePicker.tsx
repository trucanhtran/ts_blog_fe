"use client";

// import next
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef, useState, type DragEvent } from "react";

// import component
import {
  AlertIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  PlusIcon,
  RetryIcon,
  UploadIcon,
} from "@/components/icons";

// import lib
import { cn } from "@/lib/cn";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGES } from "@/lib/uploads";

// import types
import type { UploadResult } from "@/types/upload";

export interface PickedImage {
  key: string;
  file: File;
  previewUrl: string;
  status: "uploading" | "done" | "error";
  progress: number;
  result?: UploadResult;
  error?: string;
}

export interface ImagePickerProps {
  images: PickedImage[];
  /** Validation messages for files that were not added. */
  rejections: string[];
  onAdd: (files: File[]) => void;
  onRemove: (key: string) => void;
  onMove: (key: string, direction: -1 | 1) => void;
  onRetry: (key: string) => void;
}

const ACCEPT = ACCEPTED_IMAGE_TYPES.join(",");

/** Drop zone + "Chọn từ máy", then ordered thumbnails (first = cover) with upload state. */
export const ImagePicker = ({
  images,
  rejections,
  onAdd,
  onRemove,
  onMove,
  onRetry,
}: ImagePickerProps) => {
  const t = useTranslations("create.images");
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const full = images.length >= MAX_IMAGES;

  const pick = () => input.current?.click();

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    if (full) return;
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (files.length > 0) onAdd(files);
  };

  return (
    <div className="flex flex-col gap-5">
      <div
        data-testid="dropzone"
        onClick={(event) => {
          if (event.target === event.currentTarget && !full) pick();
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!full) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex flex-col items-center justify-center gap-2.5 rounded-3xl border-2 border-dashed p-6 text-center transition-colors",
          images.length === 0 ? "min-h-[280px] md:min-h-[420px]" : "min-h-[200px]",
          dragging ? "border-brand-strong bg-tint" : "border-[#A8A29E] bg-[#FAFAF9]",
          full ? "cursor-default" : "cursor-pointer"
        )}
      >
        <span className="pointer-events-none flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-tint text-brand-strong">
          <UploadIcon size={28} />
        </span>
        <p className="pointer-events-none text-lg font-bold text-ink">
          {full ? t("full") : t("dropTitle")}
        </p>
        <p
          id="image-hint"
          className="pointer-events-none max-w-[340px] text-sm leading-[21px] text-muted"
        >
          {t("hint", { max: MAX_IMAGES })}
        </p>
        <button
          type="button"
          onClick={pick}
          disabled={full}
          aria-describedby="image-hint"
          className="mt-1.5 inline-flex h-11 shrink-0 items-center rounded-full border-2 border-ink px-5 text-sm font-bold text-ink hover:bg-white disabled:opacity-50"
        >
          {t("choose")}
        </button>
        <input
          ref={input}
          type="file"
          multiple
          accept={ACCEPT}
          tabIndex={-1}
          aria-hidden
          data-testid="image-input"
          className="sr-only"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            if (files.length > 0) onAdd(files);
          }}
        />
      </div>

      {rejections.length > 0 && (
        <ul
          role="alert"
          className="flex flex-col gap-1 rounded-2xl bg-tint px-4 py-3 text-sm font-semibold text-brand-deep"
        >
          {rejections.map((message, i) => (
            <li key={`${i}-${message}`}>{message}</li>
          ))}
        </ul>
      )}

      {images.length > 0 && (
        <div>
          <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-sm font-bold text-ink">
              {t("selected", { count: images.length, max: MAX_IMAGES })}
            </h2>
            <p className="text-[13px] text-muted">{t("coverHint")}</p>
          </div>
          <ol className="flex flex-wrap gap-3">
            {images.map((image, i) => {
              const label = i === 0 ? t("cover") : t("position", { n: i + 1 });
              return (
                <li key={image.key} className="flex w-24 flex-col items-center gap-1">
                  <div
                    className={cn(
                      "relative h-32 w-24 overflow-hidden rounded-xl bg-surface",
                      i === 0 && "ring-2 ring-brand ring-offset-2"
                    )}
                  >
                    {image.previewUrl && (
                      <Image
                        src={image.previewUrl}
                        alt={t("thumbAlt", { n: i + 1, name: image.file.name })}
                        fill
                        unoptimized
                        sizes="96px"
                        className="object-cover"
                      />
                    )}
                    <span
                      className={cn(
                        "absolute bottom-1.5 left-1.5 rounded-full px-[7px] py-0.5 text-[11px] font-bold",
                        i === 0 ? "bg-brand text-on-brand" : "bg-white/90 text-ink"
                      )}
                    >
                      {i === 0 ? t("cover") : i + 1}
                    </span>

                    {image.status === "uploading" && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-ink/55 px-2">
                        <div
                          role="progressbar"
                          aria-label={t("uploading", { name: image.file.name })}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={image.progress}
                          className="h-1.5 w-full overflow-hidden rounded-full bg-white/40"
                        >
                          <div
                            className="h-full rounded-full bg-brand transition-[width]"
                            style={{ width: `${image.progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold tabular-nums text-white">
                          {image.progress}%
                        </span>
                      </div>
                    )}

                    {image.status === "error" && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-ink/70 px-1 text-center text-white">
                        <AlertIcon size={20} />
                        <span className="text-[11px] font-semibold leading-tight">
                          {image.error ?? t("uploadError")}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRetry(image.key)}
                          aria-label={t("retryNamed", { name: image.file.name })}
                          className="flex h-11 items-center gap-1 rounded-full px-2 text-xs font-bold text-white hover:bg-white/15"
                        >
                          <RetryIcon size={14} />
                          {t("retry")}
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => onRemove(image.key)}
                      aria-label={t("remove", { label })}
                      className="absolute -right-1.5 -top-1.5 flex h-11 w-11 items-center justify-center"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-white">
                        <CloseIcon size={14} strokeWidth={3} />
                      </span>
                    </button>
                  </div>
                  <div className="flex">
                    <button
                      type="button"
                      onClick={() => onMove(image.key, -1)}
                      disabled={i === 0}
                      aria-label={t("moveLeft", { label })}
                      className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-surface disabled:opacity-30"
                    >
                      <ChevronLeftIcon size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMove(image.key, 1)}
                      disabled={i === images.length - 1}
                      aria-label={t("moveRight", { label })}
                      className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-surface disabled:opacity-30"
                    >
                      <ChevronRightIcon size={18} />
                    </button>
                  </div>
                </li>
              );
            })}
            {!full && (
              <li>
                <button
                  type="button"
                  onClick={pick}
                  className="flex h-32 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[#A8A29E] bg-white text-xs font-semibold text-muted hover:text-ink"
                >
                  <PlusIcon size={22} />
                  {t("add")}
                </button>
              </li>
            )}
          </ol>
        </div>
      )}
    </div>
  );
};

export default ImagePicker;
