import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cache } from "@/core/query/cache-policy";

import { disciplineApi, integrityApi } from "./api";
import type {
  CheckinInput,
  CommitmentListParams,
  CreateCommitmentInput,
  UpdateCommitmentInput,
} from "./types";

export const integrityKeys = {
  all: ["integrity"] as const,
  dashboard: () => [...integrityKeys.all, "dashboard"] as const,
  list: (params: CommitmentListParams) =>
    [...integrityKeys.all, "list", params] as const,
  commitment: (id: string) => [...integrityKeys.all, "commitment", id] as const,
  events: () => [...integrityKeys.all, "events"] as const,
  analytics: () => [...integrityKeys.all, "analytics"] as const,
};

export function useIntegrityDashboard() {
  return useQuery({
    queryKey: integrityKeys.dashboard(),
    queryFn: ({ signal }) => integrityApi.dashboard(signal),
    ...cache("standard"),
  });
}

export function useCommitments(params: CommitmentListParams = {}) {
  return useQuery({
    queryKey: integrityKeys.list(params),
    queryFn: ({ signal }) => integrityApi.list(params, signal),
    ...cache("standard"),
  });
}

export function useCommitmentEvents() {
  return useQuery({
    queryKey: integrityKeys.events(),
    queryFn: ({ signal }) => integrityApi.events(signal),
    ...cache("standard"),
  });
}

export function useIntegrityAnalytics() {
  return useQuery({
    queryKey: integrityKeys.analytics(),
    queryFn: ({ signal }) => integrityApi.analytics(true, signal),
    ...cache("standard"),
  });
}

function useInvalidateIntegrity() {
  const queryClient = useQueryClient();
  // Any write moves the score, the streak, the event log and the analytics.
  return () => queryClient.invalidateQueries({ queryKey: integrityKeys.all });
}

export function useCreateCommitment() {
  const invalidate = useInvalidateIntegrity();
  return useMutation({
    mutationFn: (data: CreateCommitmentInput) => integrityApi.create(data),
    onSuccess: invalidate,
  });
}

export function useUpdateCommitment() {
  const invalidate = useInvalidateIntegrity();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCommitmentInput }) =>
      integrityApi.update(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteCommitment() {
  const invalidate = useInvalidateIntegrity();
  return useMutation({
    mutationFn: (id: string) => integrityApi.remove(id),
    onSuccess: invalidate,
  });
}

// ── Discipline ──

export const disciplineKeys = {
  all: ["discipline"] as const,
  dashboard: () => [...disciplineKeys.all, "dashboard"] as const,
  excuses: () => [...disciplineKeys.all, "excuses"] as const,
};

export function useDisciplineDashboard() {
  return useQuery({
    queryKey: disciplineKeys.dashboard(),
    queryFn: ({ signal }) => disciplineApi.dashboard(signal),
    ...cache("standard"),
  });
}

export function useExcuseDistribution() {
  return useQuery({
    queryKey: disciplineKeys.excuses(),
    queryFn: ({ signal }) => disciplineApi.excuses(undefined, undefined, signal),
    ...cache("standard"),
  });
}

export function useSaveCheckin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CheckinInput) => disciplineApi.saveCheckin(data),
    onSuccess: () => {
      // The journal feeds the discipline score, so both caches go stale.
      queryClient.invalidateQueries({ queryKey: disciplineKeys.all });
      queryClient.invalidateQueries({ queryKey: integrityKeys.all });
    },
  });
}
