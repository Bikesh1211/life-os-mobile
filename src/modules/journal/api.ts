import { Platform } from "react-native";

import { getAuthCookieHeader } from "@/core/auth/cookie";
import { Env } from "@/core/config/env";

import type {
  CreateJournalInput,
  JournalCoverage,
  JournalEntry,
  JournalListParams,
  UpdateJournalInput,
} from "./types";

export class JournalApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "JournalApiError";
  }
}

function describeNetworkError(err: unknown): JournalApiError {
  if (Platform.OS === "web" && err instanceof TypeError) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "this origin";
    return new JournalApiError(
      `Request blocked before reaching ${Env.apiBaseUrl}. On web this is almost always CORS — the API must respond with Access-Control-Allow-Origin for ${origin}.`,
      0,
    );
  }
  return new JournalApiError(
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
    throw new JournalApiError(text || res.statusText, res.status);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

function qs(params: Record<string, string | number | string[] | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    if (Array.isArray(value)) {
      if (value.length > 0) search.set(key, value.join(","));
    } else {
      search.set(key, String(value));
    }
  }
  const out = search.toString();
  return out ? `?${out}` : "";
}

export const journalApi = {
  list: (params: JournalListParams = {}, signal?: AbortSignal) =>
    request<JournalEntry[]>(`/api/journal${qs({ ...params })}`, { signal }),

  get: (id: string, signal?: AbortSignal) =>
    request<JournalEntry>(`/api/journal/${id}`, { signal }),

  create: (data: CreateJournalInput) =>
    request<JournalEntry>("/api/journal", { method: "POST", body: data }),

  // `/api/journal/[id]` exposes PUT, not PATCH — a PATCH here returns 405.
  update: (id: string, data: UpdateJournalInput) =>
    request<JournalEntry>(`/api/journal/${id}`, { method: "PUT", body: data }),

  remove: (id: string) =>
    request<void>(`/api/journal/${id}`, { method: "DELETE" }),

  /** Which year/month buckets hold entries — drives the reader's lazy loading. */
  coverage: (signal?: AbortSignal) =>
    request<JournalCoverage[]>("/api/journal/coverage", { signal }),
};
