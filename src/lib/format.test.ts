import { describe, expect, it } from "vitest";

import { formatCount } from "@/lib/format";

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
