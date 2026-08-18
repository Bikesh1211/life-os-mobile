import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cache } from "@/core/query/cache-policy";

import { feedbackApi } from "./api";
import type { SubmitFeedbackInput } from "./types";

export const feedbackKeys = {
  all: ["feedback"] as const,
  list: (limit: number, offset: number) =>
    [...feedbackKeys.all, "list", limit, offset] as const,
};

export function useFeedbackEntries(limit = 50, offset = 0) {
  return useQuery({
    queryKey: feedbackKeys.list(limit, offset),
    queryFn: ({ signal }) => feedbackApi.list(limit, offset, signal),
    ...cache("standard"),
  });
}

export function useSubmitFeedback() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: SubmitFeedbackInput) => feedbackApi.submit(data),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: feedbackKeys.all }),
  });
}
