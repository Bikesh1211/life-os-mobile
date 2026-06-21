import { Platform } from "react-native";

import { getAuthCookieHeader } from "@/core/auth/cookie";
import { Env } from "@/core/config/env";

import type {
  CreateTimelineEventInput,
  StoryDay,
  StoryQueryParams,
  TimelineEventWithDuration,
  UpdateTimelineEventInput,
} from "./types";

export class TimelineApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "TimelineApiError";
  }
}

function describeNetworkError(err: unknown): TimelineApiError {
  if (Platform.OS === "web" && err instanceof TypeError) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "this origin";
    return new TimelineApiError(
      `Request blocked before reaching ${Env.apiBaseUrl}. On web this is almost always CORS — the API must respond with Access-Control-Allow-Origin for ${origin}.`,
      0,
    );
  }
  return new TimelineApiError(
    err instanceof Error ? err.message : "Network error",
    0,
  );
}

async function request<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: unknown;
    signal?: AbortSignal;
  } = {},
): Promise<T> {
  const { method = "GET", body, signal } = options;

  const cookie = await getAuthCookieHeader();

  const url = `${Env.apiBaseUrl}${path}`;
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Cookie: cookie,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    throw describeNetworkError(err);
  }

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new TimelineApiError(text || res.statusText, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

function qs(params: Record<string, string | string[] | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    if (Array.isArray(value)) {
      if (value.length === 0) continue;
      search.set(key, value.join(","));
    } else {
      search.set(key, String(value));
    }
  }
  const out = search.toString();
  return out ? `?${out}` : "";
}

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
