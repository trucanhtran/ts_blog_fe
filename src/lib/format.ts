/**
 * Compact counts the way the wireframes show them: 856 → "856", 2400 → "2,4k" (vi) / "2.4k" (en),
 * 1_250_000 → "1,3tr" (vi) / "1.3M" (en).
 */
export const formatCount = (value: number, locale: string = "vi"): string => {
  const n = Math.max(0, Math.floor(value));
  if (n < 1000) return String(n);

  const isVi = locale.startsWith("vi");
  const [divisor, suffix] = n < 1_000_000 ? [1000, "k"] : [1_000_000, isVi ? "tr" : "M"];
  const scaled = n / divisor;
  const digits = scaled < 100 ? 1 : 0;
  const text = new Intl.NumberFormat(isVi ? "vi-VN" : "en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(Math.floor(scaled * 10 ** digits) / 10 ** digits);
  return `${text}${suffix}`;
};
