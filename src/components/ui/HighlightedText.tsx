// import lib
import { highlightParts } from "@/lib/search";

/** `text` with every word of `query` in a <mark>, ignoring case and accents. */
export const HighlightedText = ({ text, query }: { text: string; query?: string }) => {
  if (!query?.trim()) return <>{text}</>;
  return (
    <>
      {highlightParts(text, query).map((part, i) =>
        part.match ? (
          <mark key={i} className="rounded bg-tint px-0.5 text-brand-deep">
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
    </>
  );
};

export default HighlightedText;
