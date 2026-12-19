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

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * "5 phút trước" / "5 minutes ago" for the last week, then a short date ("18/12/2026").
 * `now` is injectable for tests.
 */
export const formatRelativeTime = (
  iso: string,
  locale: string = "vi",
  now: number = Date.now()
): string => {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "";
  const lang = locale.startsWith("vi") ? "vi-VN" : "en-US";
  const seconds = Math.round((time - now) / 1000);
  const abs = Math.abs(seconds);
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  if (abs < MINUTE) return rtf.format(0, "second");
  if (abs < HOUR) return rtf.format(Math.round(seconds / MINUTE), "minute");
  if (abs < DAY) return rtf.format(Math.round(seconds / HOUR), "hour");
  if (abs < 7 * DAY) return rtf.format(Math.round(seconds / DAY), "day");
  return new Intl.DateTimeFormat(lang, {
    day: "numeric",
    month: "numeric",
    year: "numeric",
  }).format(time);
};
