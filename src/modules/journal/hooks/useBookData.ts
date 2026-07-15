import { useCallback, useMemo } from "react";

import type { JournalEntry } from "../types";

type BookPageType =
  | { type: "entry"; date: string; dateLabel: string; entries: JournalEntry[] }
  | { type: "empty" };

function groupEntriesByDate(entries: JournalEntry[], sortOrder: "asc" | "desc"): BookPageType[] {
  if (entries.length === 0) return [{ type: "empty" }];

  const map = new Map<string, JournalEntry[]>();
  for (const entry of entries) {
    const d = new Date(entry.eventDate ?? entry.createdAt);
    const key = d.toISOString().slice(0, 10);
    const existing = map.get(key);
    if (existing) existing.push(entry);
    else map.set(key, [entry]);
  }

  const sorted = Array.from(map.entries()).sort(([a], [b]) =>
    sortOrder === "asc" ? a.localeCompare(b) : b.localeCompare(a),
  );

  return sorted.map(([date, dateEntries]) => ({
    type: "entry" as const,
    date,
    dateLabel: new Date(date + "T00:00:00").toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
    entries: dateEntries,
  }));
}

export function useBookData(entries: JournalEntry[], sortOrder: "asc" | "desc" = "asc") {
  const pages = useMemo(() => groupEntriesByDate(entries, sortOrder), [entries, sortOrder]);

  const jumpToDate = useCallback(
    (date: string): number => {
      return pages.findIndex((p) => p.type === "entry" && p.date === date);
    },
    [pages],
  );

  return { pages, jumpToDate };
}