import { createApiClient, qs } from "@/core/api/client";

import type {
  CreateTimelineEventInput,
  StoryDay,
  StoryQueryParams,
  TimelineEventWithDuration,
  UpdateTimelineEventInput,
} from "./types";

const request = createApiClient("timeline");

export const timelineApi = {
  list: (signal?: AbortSignal) =>
    request<TimelineEventWithDuration[]>("/api/timeline", { signal }),

  get: (id: string, signal?: AbortSignal) =>
    request<TimelineEventWithDuration>(`/api/timeline/${id}`, { signal }),

  create: (data: CreateTimelineEventInput) =>
    request<TimelineEventWithDuration>("/api/timeline", {
      method: "POST",
      body: data,
    }),

  update: (id: string, data: UpdateTimelineEventInput) =>
    request<TimelineEventWithDuration>(`/api/timeline/${id}`, {
      method: "PUT",
      body: data,
    }),

  remove: (id: string) =>
    request<void>(`/api/timeline/${id}`, { method: "DELETE" }),

  story: (params: StoryQueryParams, signal?: AbortSignal) => {
    const search: Record<string, string | string[] | undefined> = {
      dateFrom: params.dateFrom,
      dateTo: params.dateTo,
      sources: params.sources,
      keyword: params.keyword,
    };
    return request<StoryDay[]>(`/api/timeline/story${qs(search)}`, { signal });
  },
};
