import { describe, expect, it } from "vitest";

import { formatCount, formatRelativeTime } from "@/lib/format";

describe("formatCount", () => {
  it.each([
    [0, "vi", "0"],
    [856, "vi", "856"],
    [2400, "vi", "2,4k"],
    [2400, "en", "2.4k"],
    [5000, "vi", "5k"],
    [99_999, "vi", "99,9k"],
    [120_000, "vi", "120k"],
    [1_250_000, "vi", "1,2tr"],
    [1_250_000, "en", "1.2M"],
    [-3, "vi", "0"],
  ])("%i (%s) → %s", (value, locale, expected) => {
    expect(formatCount(value, locale)).toBe(expected);
  });
});

describe("formatRelativeTime", () => {
  const now = Date.UTC(2026, 11, 18, 12, 0, 0);
  const ago = (seconds: number) => new Date(now - seconds * 1000).toISOString();

  it("uses relative words for the last week", () => {
    expect(formatRelativeTime(ago(10), "vi", now)).toBe("bây giờ");
    expect(formatRelativeTime(ago(5 * 60), "vi", now)).toBe("5 phút trước");
    expect(formatRelativeTime(ago(3 * 3600), "en", now)).toBe("3 hours ago");
    expect(formatRelativeTime(ago(3 * 86400), "vi", now)).toBe("3 ngày trước");
  });

  it("falls back to a date, and to nothing for bad input", () => {
    expect(formatRelativeTime(ago(30 * 86400), "vi", now)).toBe("18/11/2026");
    expect(formatRelativeTime("not a date", "vi", now)).toBe("");
  });
});
