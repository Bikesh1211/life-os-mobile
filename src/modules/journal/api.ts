import { createApiClient, qs } from "@/core/api/client";

import type {
  CreateJournalInput,
  JournalCoverage,
  JournalEntry,
  JournalListParams,
  UpdateJournalInput,
} from "./types";

const request = createApiClient("journal");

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
