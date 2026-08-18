import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cache } from "@/core/query/cache-policy";

import { strategyApi } from "./api";
import type { SectionContent, SectionType } from "./types";

export const strategyKeys = {
  all: ["strategy"] as const,
  sections: () => [...strategyKeys.all, "sections"] as const,
  versions: () => [...strategyKeys.all, "versions"] as const,
};

export function useStrategySections() {
  return useQuery({
    queryKey: strategyKeys.sections(),
    queryFn: ({ signal }) => strategyApi.all(signal),
    ...cache("standard"),
  });
}

export function useStrategyVersions() {
  return useQuery({
    queryKey: strategyKeys.versions(),
    queryFn: ({ signal }) => strategyApi.versions(signal),
    ...cache("standard"),
  });
}

function useInvalidateStrategy() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: strategyKeys.all });
}

export function useSaveSection() {
  const invalidate = useInvalidateStrategy();
  return useMutation({
    mutationFn: ({
      sectionType,
      content,
    }: {
      sectionType: SectionType;
      content: SectionContent;
    }) => strategyApi.save(sectionType, content),
    onSuccess: invalidate,
  });
}

export function useUpdateSection() {
  const invalidate = useInvalidateStrategy();
  return useMutation({
    mutationFn: ({
      sectionType,
      id,
      content,
    }: {
      sectionType: SectionType;
      id: string;
      content: SectionContent;
    }) => strategyApi.update(sectionType, id, content),
    onSuccess: invalidate,
  });
}

export function useDeleteSection() {
  const invalidate = useInvalidateStrategy();
  return useMutation({
    mutationFn: ({ sectionType, id }: { sectionType: SectionType; id: string }) =>
      strategyApi.remove(sectionType, id),
    onSuccess: invalidate,
  });
}

export function useSaveStrategyVersion() {
  const invalidate = useInvalidateStrategy();
  return useMutation({
    mutationFn: (summary?: string) => strategyApi.saveVersion(summary),
    onSuccess: invalidate,
  });
}

export function useRestoreStrategyVersion() {
  const invalidate = useInvalidateStrategy();
  return useMutation({
    mutationFn: (id: string) => strategyApi.restoreVersion(id),
    // Restoring replaces every section, so the whole cache is stale.
    onSuccess: invalidate,
  });
}
