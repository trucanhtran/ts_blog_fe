// import next
import { useTranslations } from "next-intl";

const HEIGHTS = [1.4, 1.1, 1.65, 1.25, 1.5, 1.2, 1.75, 1.3, 1.1, 1.45];

/** Placeholder grid while the first page loads. */
export const FeedSkeleton = () => {
  const t = useTranslations("common");

  return (
    <div role="status" className="columns-2 gap-2 sm:columns-3 sm:gap-4 lg:columns-4 xl:columns-5">
      <span className="sr-only">{t("loading")}</span>
      {HEIGHTS.map((h, i) => (
        <div key={i} aria-hidden className="mb-3.5 break-inside-avoid sm:mb-5">
          <div
            className="rounded-xl bg-surface motion-safe:animate-pulse md:rounded-2xl"
            style={{ aspectRatio: `1 / ${h}` }}
          />
          <div className="mt-2 h-3.5 w-4/5 rounded bg-surface motion-safe:animate-pulse" />
          <div className="mt-2 h-3 w-1/2 rounded bg-surface motion-safe:animate-pulse" />
        </div>
      ))}
    </div>
  );
};

export default FeedSkeleton;
