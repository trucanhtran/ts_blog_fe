// Accent-insensitive matching for search results, the same way the API matches:
// case and Vietnamese diacritics are ignored ("da lat" matches "Đà Lạt").

/** Lower case without diacritics; đ becomes d. */
export const foldText = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLocaleLowerCase("vi");

/** The words of a query, as the API splits them (at most 5). */
export const searchTerms = (query: string): string[] =>
  foldText(query).trim().split(/\s+/).filter(Boolean).slice(0, 5);

/** True when every word of the query appears in `text`. */
export const matchesQuery = (text: string, query: string): boolean => {
  const terms = searchTerms(query);
  const folded = foldText(text);
  return terms.length > 0 && terms.every((term) => folded.includes(term));
};

export interface TextPart {
  text: string;
  match: boolean;
}

/**
 * Split `text` into matching and non-matching runs for every word of `query`, keeping the
 * original characters (with their accents): highlight("Đà Lạt", "da lat") marks both words.
 */
export const highlightParts = (text: string, query: string): TextPart[] => {
  const terms = searchTerms(query);
  if (terms.length === 0 || !text) return text ? [{ text, match: false }] : [];

  // Fold one character at a time, so positions in the folded text map back to `text`.
  const chars = Array.from(text);
  let folded = "";
  const origin: number[] = []; // folded index -> index in chars
  chars.forEach((char, i) => {
    for (const unit of foldText(char)) {
      folded += unit;
      origin.push(i);
    }
  });

  const marked = new Array<boolean>(chars.length).fill(false);
  for (const term of terms) {
    let from = folded.indexOf(term);
    while (from !== -1) {
      for (let k = from; k < from + term.length; k += 1) marked[origin[k]] = true;
      from = folded.indexOf(term, from + term.length);
    }
  }

  const parts: TextPart[] = [];
  chars.forEach((char, i) => {
    const last = parts[parts.length - 1];
    if (last && last.match === marked[i]) last.text += char;
    else parts.push({ text: char, match: marked[i] });
  });
  return parts;
};
