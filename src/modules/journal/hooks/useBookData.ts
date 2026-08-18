import { useQueryClient } from "@tanstack/react-query";

import { cache } from "@/core/query/cache-policy";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { journalApi } from "../api";
import { journalKeys, useJournalCoverage } from "../queries";
import type { JournalEntry } from "../types";
import { entryDateKey, formatLongDate } from "../utils";

export type BookPageData =
  | { type: "entry"; date: string; dateLabel: string; entries: JournalEntry[] }
  | { type: "empty" };

function groupByDate(entries: JournalEntry[]): BookPageData[] {
  const map = new Map<string, JournalEntry[]>();
  for (const entry of entries) {
    const key = entryDateKey(entry);
    const existing = map.get(key);
    if (existing) existing.push(entry);
    else map.set(key, [entry]);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, dateEntries]) => ({
      type: "entry" as const,
      date,
      dateLabel: formatLongDate(`${date}T00:00:00`),
      entries: dateEntries,
    }));
}

/**
 * Pages for the reader, backed by one year of entries at a time.
 *
 * Coverage tells us which years hold writing; the reader opens on the end of
 * the archive the sort order starts from and pulls neighbouring years in as the
 * reader approaches them, so paging never dead-ends mid-book.
 */
export function useBookData(sortOrder: "asc" | "desc") {
  const queryClient = useQueryClient();
  const coverage = useJournalCoverage();

  const [entriesByYear, setEntriesByYear] = useState<Map<number, JournalEntry[]>>(
    () => new Map(),
  );
  const [loadedYears, setLoadedYears] = useState<number[]>([]);
  const [loadingYear, setLoadingYear] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingYears = useRef(new Set<number>());

  const years = useMemo(() => {
    const unique = new Set((coverage.data ?? []).map((c) => c.year));
    return Array.from(unique).sort((a, b) => a - b);
  }, [coverage.data]);

  const loadYear = useCallback(
    async (year: number) => {
      if (pendingYears.current.has(year)) return;
      pendingYears.current.add(year);
      setLoadingYear(true);
      try {
        const entries = await queryClient.fetchQuery({
          queryKey: journalKeys.year(year, "asc"),
          queryFn: ({ signal }) =>
            journalApi.list(
              {
                dateFrom: `${year}-01-01T00:00:00.000Z`,
                dateTo: `${year}-12-31T23:59:59.999Z`,
                sortBy: "createdAt",
                sortOrder: "asc",
                limit: 500,
              },
              signal,
            ),
          ...cache("standard"),
        });
        setEntriesByYear((prev) => {
          const next = new Map(prev);
          next.set(year, entries);
          return next;
        });
        setLoadedYears((prev) =>
          prev.includes(year) ? prev : [...prev, year].sort((a, b) => a - b),
        );
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : `Failed to load ${year}`);
      } finally {
        pendingYears.current.delete(year);
        setLoadingYear(pendingYears.current.size > 0);
      }
    },
    [queryClient],
  );

  // Reversing the book changes which end it opens on, so drop what is loaded
  // and let the effect below pull the correct starting year. Year fetches are
  // sort-independent and cached, so this costs nothing on a flip back.
  const [lastSort, setLastSort] = useState(sortOrder);
  if (lastSort !== sortOrder) {
    setLastSort(sortOrder);
    setEntriesByYear(new Map());
    setLoadedYears([]);
  }

  // Open on whichever end of the archive this sort order starts from.
  useEffect(() => {
    if (years.length === 0) return;
    const first = sortOrder === "desc" ? years[years.length - 1] : years[0];
    if (loadedYears.includes(first) || pendingYears.current.has(first)) return;
    void loadYear(first);
  }, [years, sortOrder, loadedYears, loadYear]);

  const pages = useMemo(() => {
    const all = Array.from(entriesByYear.entries())
      .sort(([a], [b]) => a - b)
      .flatMap(([, entries]) => entries);
    const grouped = groupByDate(all);
    if (grouped.length === 0) return [{ type: "empty" as const }];
    return sortOrder === "asc" ? grouped : [...grouped].reverse();
  }, [entriesByYear, sortOrder]);

  /**
   * Pull in the next unloaded year in reading order once the reader is within
   * a few pages of the end of what is loaded.
   */
  const prefetchAround = useCallback(
    (pageIndex: number) => {
      if (years.length === 0 || loadedYears.length === 0) return;
      if (pageIndex < pages.length - 3) return;

      const next =
        sortOrder === "asc"
          ? years.find((y) => y > loadedYears[loadedYears.length - 1])
          : [...years].reverse().find((y) => y < loadedYears[0]);

      if (next !== undefined) void loadYear(next);
    },
    [years, loadedYears, pages.length, sortOrder, loadYear],
  );

  const jumpToDate = useCallback(
    (date: string) => pages.findIndex((p) => p.type === "entry" && p.date === date),
    [pages],
  );

  const hasMoreYears = useMemo(() => {
    if (loadedYears.length === 0) return years.length > 0;
    return sortOrder === "asc"
      ? years.some((y) => y > loadedYears[loadedYears.length - 1])
      : years.some((y) => y < loadedYears[0]);
  }, [years, loadedYears, sortOrder]);

  return {
    pages,
    loading: coverage.isLoading || (loadingYear && loadedYears.length === 0),
    loadingMore: loadingYear && loadedYears.length > 0,
    /** More writing exists beyond the pages currently built. */
    hasMoreYears,
    error: error ?? (coverage.error ? "Failed to load your journal" : null),
    jumpToDate,
    prefetchAround,
  };
}
