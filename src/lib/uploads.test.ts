import { describe, expect, it } from "vitest";

import { MAX_IMAGE_BYTES, validateImageFile } from "@/lib/uploads";

describe("validateImageFile", () => {
  it("accepts JPEG, PNG and WebP up to 10 MB", () => {
    expect(validateImageFile({ type: "image/jpeg", size: 1 })).toBeNull();
    expect(validateImageFile({ type: "image/png", size: MAX_IMAGE_BYTES })).toBeNull();
    expect(validateImageFile({ type: "image/webp", size: 500_000 })).toBeNull();
  });

  it("rejects other types and larger files", () => {
    expect(validateImageFile({ type: "image/gif", size: 1 })).toBe("type");
    expect(validateImageFile({ type: "image/heic", size: 1 })).toBe("type");
    expect(validateImageFile({ type: "", size: 1 })).toBe("type");
    expect(validateImageFile({ type: "image/jpeg", size: MAX_IMAGE_BYTES + 1 })).toBe("size");
  });
});
