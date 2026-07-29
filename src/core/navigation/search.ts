import type { FlatNavItem } from "./registry";

export type SearchHit = {
  item: FlatNavItem;
  score: number;
  /** Indices in the label that matched, for highlighting. */
  matches: number[];
};

/**
 * Subsequence match: every character of `query` appears in `text` in order.
 * Returns the matched indices, tighter runs scoring higher, or null.
 */
function fuzzy(text: string, query: string): { score: number; matches: number[] } | null {
  const matches: number[] = [];
  let cursor = 0;
  let score = 0;
  let lastMatch = -1;

  for (const char of query) {
    const found = text.indexOf(char, cursor);
    if (found === -1) return null;
    matches.push(found);
    // Consecutive characters and word-starts are what people actually type.
    if (found === lastMatch + 1) score += 6;
    else if (found === 0 || text[found - 1] === " " || text[found - 1] === "-") {
      score += 4;
    } else score += 1;
    lastMatch = found;
    cursor = found + 1;
  }

  // Prefer shorter labels when the match quality is otherwise equal.
  return { score: score - text.length * 0.05, matches };
}

function indicesOf(text: string, query: string, from: number): number[] {
  return Array.from({ length: query.length }, (_, i) => from + i).filter(
    (i) => i < text.length,
  );
}

/**
 * Ranks navigation items against a query. Exact and prefix matches beat word
 * starts, which beat substrings, which beat alias hits and fuzzy matches — so
 * typing "jou" lands on Journal rather than something that merely contains it.
 */
export function searchNavItems(
  items: FlatNavItem[],
  rawQuery: string,
): SearchHit[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return items.map((item) => ({ item, score: 0, matches: [] }));

  const hits: SearchHit[] = [];

  for (const item of items) {
    const label = item.label.toLowerCase();
    const description = item.description.toLowerCase();

    if (label === query) {
      hits.push({ item, score: 1000, matches: indicesOf(label, query, 0) });
      continue;
    }

    if (label.startsWith(query)) {
      hits.push({ item, score: 900, matches: indicesOf(label, query, 0) });
      continue;
    }

    const wordStart = label
      .split(/[\s-]+/)
      .some((word) => word.startsWith(query));
    if (wordStart) {
      const at = label.indexOf(query);
      hits.push({ item, score: 750, matches: indicesOf(label, query, at) });
      continue;
    }

    const inLabel = label.indexOf(query);
    if (inLabel !== -1) {
      hits.push({ item, score: 600, matches: indicesOf(label, query, inLabel) });
      continue;
    }

    const aliasHit = item.keywords.some(
      (keyword) => keyword.includes(query) || query.includes(keyword),
    );
    if (aliasHit) {
      hits.push({ item, score: 450, matches: [] });
      continue;
    }

    if (description.includes(query)) {
      hits.push({ item, score: 300, matches: [] });
      continue;
    }

    const fuzzed = fuzzy(label, query);
    if (fuzzed) {
      hits.push({ item, score: 100 + fuzzed.score, matches: fuzzed.matches });
    }
  }

  return hits.sort(
    (a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label),
  );
}
