import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cache } from "@/core/query/cache-policy";

import { timelineKeys } from "@/modules/timeline/queries";

import { journalApi } from "./api";
import type {
  CreateJournalInput,
  JournalListParams,
  UpdateJournalInput,
} from "./types";

export const journalKeys = {
  all: ["journal"] as const,
  list: (params: JournalListParams) =>
    [...journalKeys.all, "list", params] as const,
  entry: (id: string) => [...journalKeys.all, "entry", id] as const,
  coverage: () => [...journalKeys.all, "coverage"] as const,
  year: (year: number, sortOrder: "asc" | "desc") =>
    [...journalKeys.all, "year", year, sortOrder] as const,
};

export function useJournalEntries(params: JournalListParams = {}) {
  return useQuery({
    queryKey: journalKeys.list(params),
    queryFn: ({ signal }) => journalApi.list(params, signal),
    ...cache("standard"),
  });
}

export function useJournalEntry(id: string | null) {
  return useQuery({
    queryKey: id ? journalKeys.entry(id) : ["journal", "entry", "idle"],
    queryFn: ({ signal }) =>
      id ? journalApi.get(id, signal) : Promise.resolve(null),
    enabled: id !== null,
    ...cache("standard"),
  });
}

function useInvalidateJournal() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: journalKeys.all });
    // Creating an entry also writes a timeline event, which the Story tab reads.
    queryClient.invalidateQueries({ queryKey: timelineKeys.all });
  };
}

export function useCreateJournalEntry() {
  const invalidate = useInvalidateJournal();
  return useMutation({
    mutationFn: (data: CreateJournalInput) => journalApi.create(data),
    onSuccess: invalidate,
  });
}

export function useUpdateJournalEntry() {
  const invalidate = useInvalidateJournal();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateJournalInput }) =>
      journalApi.update(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteJournalEntry() {
  const invalidate = useInvalidateJournal();
  return useMutation({
    mutationFn: (id: string) => journalApi.remove(id),
    onSuccess: invalidate,
  });
}

export function useJournalCoverage() {
  return useQuery({
    queryKey: journalKeys.coverage(),
    queryFn: ({ signal }) => journalApi.coverage(signal),
    ...cache("standard"),
  });
}

/**
 * One year of entries at a time. The reader pages through decades of writing,
 * so it pulls a year on demand rather than the whole archive up front.
 */
export function useJournalYearEntries(
  year: number | null,
  sortOrder: "asc" | "desc" = "asc",
) {
  return useQuery({
    queryKey:
      year === null
        ? ["journal", "year", "idle"]
        : journalKeys.year(year, sortOrder),
    queryFn: ({ signal }) =>
      year === null
        ? Promise.resolve([])
        : journalApi.list(
            {
              dateFrom: `${year}-01-01T00:00:00.000Z`,
              dateTo: `${year}-12-31T23:59:59.999Z`,
              sortBy: "createdAt",
              sortOrder,
              limit: 500,
            },
            signal,
          ),
    enabled: year !== null,
    ...cache("standard"),
  });
}
