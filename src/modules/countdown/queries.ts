import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cache } from "@/core/query/cache-policy";

import { hubKeys } from "@/modules/hub/queries";
import { timelineKeys } from "@/modules/timeline/queries";

import { countdownApi } from "./api";
import type {
  CountdownListParams,
  CreateCountdownInput,
  UpdateCountdownInput,
} from "./types";

export const countdownKeys = {
  all: ["countdown"] as const,
  list: (params: CountdownListParams) =>
    [...countdownKeys.all, "list", params] as const,
  event: (id: string) => [...countdownKeys.all, "event", id] as const,
};

export function useCountdownEvents(params: CountdownListParams = {}) {
  return useQuery({
    queryKey: countdownKeys.list(params),
    queryFn: ({ signal }) => countdownApi.list(params, signal),
    ...cache("standard"),
  });
}

export function useCountdownEvent(id: string | null) {
  return useQuery({
    queryKey: id ? countdownKeys.event(id) : ["countdown", "event", "idle"],
    queryFn: ({ signal }) =>
      id ? countdownApi.get(id, signal) : Promise.resolve(null),
    enabled: id !== null,
    ...cache("standard"),
  });
}

function useInvalidateCountdown() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: countdownKeys.all });
    // The dashboard's "Up Next" widget reads countdown events too.
    queryClient.invalidateQueries({ queryKey: hubKeys.nearestCountdown() });
    // "Upcoming events" is now a view over the timeline list rather than its
    // own hub query, so that is the key to refresh.
    queryClient.invalidateQueries({ queryKey: timelineKeys.events() });
  };
}

export function useCreateCountdownEvent() {
  const invalidate = useInvalidateCountdown();
  return useMutation({
    mutationFn: (data: CreateCountdownInput) => countdownApi.create(data),
    onSuccess: invalidate,
  });
}

export function useUpdateCountdownEvent() {
  const invalidate = useInvalidateCountdown();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCountdownInput }) =>
      countdownApi.update(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteCountdownEvent() {
  const invalidate = useInvalidateCountdown();
  return useMutation({
    mutationFn: (id: string) => countdownApi.remove(id),
    onSuccess: invalidate,
  });
}
