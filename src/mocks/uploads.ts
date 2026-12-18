// Mock uploads: progress is simulated and the "uploaded" URL is a local object URL.

import { registerMockUpload } from "@/mocks/notes";
import type { UploadResult } from "@/types/upload";

let counter = 0;

const imageSize = (url: string): Promise<{ width: number; height: number }> =>
  new Promise((resolve) => {
    // jsdom never loads images, so tests use the default size.
    if (process.env.VITEST || typeof window === "undefined" || !url) {
      resolve({ width: 1080, height: 1440 });
      return;
    }
    const img = new window.Image();
    img.onload = () =>
      resolve({ width: img.naturalWidth || 1080, height: img.naturalHeight || 1440 });
    img.onerror = () => resolve({ width: 1080, height: 1440 });
    img.src = url;
  });

export const mockUpload = async (
  file: File,
  previewUrl: string,
  onProgress?: (percent: number) => void
): Promise<UploadResult> => {
  const steps = process.env.VITEST ? 1 : 6;
  for (let i = 1; i <= steps; i += 1) {
    if (!process.env.VITEST) await new Promise((resolve) => setTimeout(resolve, 140));
    onProgress?.(Math.round((i / steps) * 100));
  }
  const { width, height } = await imageSize(previewUrl);
  const signed_id = `mock-upload-${(counter += 1)}`;
  registerMockUpload(signed_id, { url: previewUrl, width, height });
  return {
    signed_id,
    url: previewUrl,
    width,
    height,
    content_type: file.type,
    byte_size: file.size,
  };
};
