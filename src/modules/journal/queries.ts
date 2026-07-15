import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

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
};

export function useJournalEntries(params: JournalListParams = {}) {
  return useQuery({
    queryKey: journalKeys.list(params),
    queryFn: ({ signal }) => journalApi.list(params, signal),
    staleTime: 30_000,
  });
}

export function useJournalEntry(id: string | null) {
  return useQuery({
    queryKey: id ? journalKeys.entry(id) : ["journal", "entry", "idle"],
    queryFn: ({ signal }) =>
      id ? journalApi.get(id, signal) : Promise.resolve(null),
    enabled: id !== null,
    staleTime: 30_000,
  });
}

function useInvalidateJournal() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: journalKeys.all });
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

export function useJournalStats() {
  return useQuery({
    queryKey: [...journalKeys.all, "stats"],
    queryFn: ({ signal }) => journalApi.stats(signal),
    staleTime: 60_000,
  });
}

export function useJournalCoverage() {
  return useQuery({
    queryKey: [...journalKeys.all, "coverage"],
    queryFn: ({ signal }) => journalApi.coverage(signal),
    staleTime: 60_000,
  });
}

export function useJournalYearEntries(year: number, sortOrder: "asc" | "desc" = "asc") {
  return useQuery({
    queryKey: [...journalKeys.all, "year", year, sortOrder],
    queryFn: ({ signal }) =>
      journalApi.list(
        {
          dateFrom: `${year}-01-01T00:00:00.000Z`,
          dateTo: `${year}-12-31T23:59:59.999Z`,
          sortBy: "createdAt",
          sortOrder,
          limit: 500,
        },
        signal,
      ),
    staleTime: 60_000,
  });
}
