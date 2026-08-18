import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cache } from "@/core/query/cache-policy";

import { knowledgeApi } from "./api";
import type {
  CreateKnowledgeInput,
  KnowledgeListParams,
  UpdateKnowledgeInput,
} from "./types";

export const knowledgeKeys = {
  all: ["knowledge"] as const,
  list: (params: KnowledgeListParams) =>
    [...knowledgeKeys.all, "list", params] as const,
  entry: (id: string) => [...knowledgeKeys.all, "entry", id] as const,
};

export function useKnowledgeEntries(params: KnowledgeListParams = {}) {
  return useQuery({
    queryKey: knowledgeKeys.list(params),
    queryFn: ({ signal }) => knowledgeApi.list(params, signal),
    ...cache("standard"),
  });
}

export function useKnowledgeEntry(id: string | null) {
  return useQuery({
    queryKey: id ? knowledgeKeys.entry(id) : ["knowledge", "entry", "idle"],
    queryFn: ({ signal }) =>
      id ? knowledgeApi.get(id, signal) : Promise.resolve(null),
    enabled: id !== null,
    ...cache("standard"),
  });
}

function useInvalidateKnowledge() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: knowledgeKeys.all });
  };
}

export function useCreateKnowledgeEntry() {
  const invalidate = useInvalidateKnowledge();
  return useMutation({
    mutationFn: (data: CreateKnowledgeInput) => knowledgeApi.create(data),
    onSuccess: invalidate,
  });
}

export function useUpdateKnowledgeEntry() {
  const invalidate = useInvalidateKnowledge();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateKnowledgeInput }) =>
      knowledgeApi.update(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteKnowledgeEntry() {
  const invalidate = useInvalidateKnowledge();
  return useMutation({
    mutationFn: (id: string) => knowledgeApi.remove(id),
    onSuccess: invalidate,
  });
}
