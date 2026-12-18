// Image uploads for notes: validated in the browser, then POST /uploads (multipart).

// import lib
import { api } from "@/lib/axios";
import { USE_MOCKS } from "@/lib/env";

// import mocks
import { mockUpload } from "@/mocks/uploads";

// import types
import type { UploadResult } from "@/types/upload";

export const MAX_IMAGES = 9;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type ImageRejection = "type" | "size";

/** Why a file cannot be uploaded, or `null` if it can. */
export const validateImageFile = (file: Pick<File, "type" | "size">): ImageRejection | null => {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) return "type";
  if (file.size > MAX_IMAGE_BYTES) return "size";
  return null;
};

/**
 * POST /uploads with field `file`. The default JSON content type would make axios turn the
 * FormData into JSON, so the request sets multipart explicitly (the browser adds the boundary).
 */
export const uploadImage = async (
  file: File,
  {
    previewUrl = "",
    onProgress,
  }: { previewUrl?: string; onProgress?: (percent: number) => void } = {}
): Promise<UploadResult> => {
  if (USE_MOCKS) return mockUpload(file, previewUrl, onProgress);

  const body = new FormData();
  body.append("file", file);
  const { data } = await api.post<UploadResult>("/uploads", body, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 120_000,
    onUploadProgress: (event) => {
      if (event.total) onProgress?.(Math.round((event.loaded / event.total) * 100));
    },
  });
  return data;
};
