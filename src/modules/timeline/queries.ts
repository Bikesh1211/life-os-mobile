import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { timelineApi } from "./api";
import type {
  CreateTimelineEventInput,
  StoryQueryParams,
  UpdateTimelineEventInput,
} from "./types";

export const timelineKeys = {
  all: ["timeline"] as const,
  events: () => [...timelineKeys.all, "events"] as const,
  event: (id: string) => [...timelineKeys.all, "event", id] as const,
  story: (params: StoryQueryParams) =>
    [...timelineKeys.all, "story", params] as const,
};

export function useTimelineEvents() {
  return useQuery({
    queryKey: timelineKeys.events(),
    queryFn: ({ signal }) => timelineApi.list(signal),
    staleTime: 60 * 1000,
  });
}

export function useTimelineStory(params: StoryQueryParams | null) {
  return useQuery({
    queryKey: params ? timelineKeys.story(params) : ["timeline", "story", "idle"],
    queryFn: ({ signal }) =>
      params ? timelineApi.story(params, signal) : Promise.resolve([]),
    enabled: params !== null,
    staleTime: 60 * 1000,
  });
}

function useInvalidateTimeline() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: timelineKeys.all });
  };
}

export function useCreateTimelineEvent() {
  const invalidate = useInvalidateTimeline();
  return useMutation({
    mutationFn: (data: CreateTimelineEventInput) => timelineApi.create(data),
    onSuccess: invalidate,
  });
}

export function useUpdateTimelineEvent() {
  const invalidate = useInvalidateTimeline();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateTimelineEventInput;
    }) => timelineApi.update(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteTimelineEvent() {
  const invalidate = useInvalidateTimeline();
  return useMutation({
    mutationFn: (id: string) => timelineApi.remove(id),
    onSuccess: invalidate,
  });
}
