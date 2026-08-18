import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { libraryApi } from "./api";
import { buildLibrary, withChapters } from "./build";
import { applyFilters, type LibraryEntry, type LibraryFilters, type LibraryKind } from "./entry";

export const libraryKeys = {
  all: ["library"] as const,
  rows: () => [...libraryKeys.all, "rows"] as const,
  chapters: (bookId: string) => [...libraryKeys.all, "chapters", bookId] as const,
};

/**
 * The whole library, assembled once.
 *
 * One query rather than one per shelf: every screen in the room needs the same
 * five lists — the entrance counts them, a shelf filters them, an entry page
 * looks one up and then asks the rest of them what it is related to — and five
 * separately-cached shelves would mean five loading states for one room.
 *
 * Fifteen minutes of freshness because writing is not a live feed. The cache is
 * persisted to disk with everything else, so a second visit opens instantly.
 */
export function useLibrary() {
  const query = useQuery({
    queryKey: libraryKeys.rows(),
    queryFn: ({ signal }) => libraryApi.rows(signal),
    staleTime: 15 * 60_000,
  });

  const entries = useMemo(
    () => (query.data ? buildLibrary(query.data) : []),
    [query.data],
  );

  return { ...query, entries };
}

/** Everything on one shelf, newest first. */
export function useShelf(kind: LibraryKind, filters: LibraryFilters = {}) {
  const { entries, ...rest } = useLibrary();
  const shelved = useMemo(
    () => applyFilters(entries.filter((entry) => entry.kind === kind), filters),
    [entries, kind, filters],
  );
  return { ...rest, entries: shelved };
}

/**
 * One entry, with its chapters if it has any.
 *
 * The chapter fetch is a second query keyed on the book, and it only runs for a
 * chaptered entry that actually has an id behind it — a journal entry carries
 * its whole prose in one field and has nothing to go and get.
 */
export function useEntry(kind: LibraryKind | undefined, slug: string | undefined) {
  const { entries, ...rest } = useLibrary();

  const entry = useMemo(
    () =>
      kind && slug
        ? entries.find((candidate) => candidate.kind === kind && candidate.slug === slug)
        : undefined,
    [entries, kind, slug],
  );

  const chaptered = entry?.source === "book";

  const chapters = useQuery({
    queryKey: libraryKeys.chapters(entry?.id ?? "none"),
    queryFn: ({ signal }) => libraryApi.chapters(entry!.id, signal),
    enabled: Boolean(chaptered && entry?.id),
    staleTime: 15 * 60_000,
  });

  const resolved: LibraryEntry | undefined = useMemo(() => {
    if (!entry) return undefined;
    if (!chaptered || !chapters.data) return entry;
    return withChapters(entry, chapters.data);
  }, [entry, chaptered, chapters.data]);

  return {
    ...rest,
    entry: resolved,
    /* The room can show the entry's cover and title while its chapters are
       still arriving, so this is reported separately from the room's own load. */
    chaptersLoading: chaptered && chapters.isLoading,
  };
}
