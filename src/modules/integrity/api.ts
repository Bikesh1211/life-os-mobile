import { createApiClient, qs } from "@/core/api/client";

import type {
  CheckinInput,
  Commitment,
  CommitmentEvent,
  CommitmentListParams,
  CreateCommitmentInput,
  IntegrityAnalytics,
  DailyCheckin,
  DisciplineDashboard,
  ExcuseTagCount,
  IntegrityDashboard,
  UpdateCommitmentInput,
} from "./types";

const request = createApiClient("integrity");

export const integrityApi = {
  dashboard: (signal?: AbortSignal) =>
    request<IntegrityDashboard>("/api/integrity?view=dashboard", { signal }),

  list: (params: CommitmentListParams = {}, signal?: AbortSignal) =>
    request<Commitment[]>(`/api/integrity${qs({ ...params })}`, { signal }),

  get: (id: string, signal?: AbortSignal) =>
    request<Commitment>(`/api/integrity/${id}`, { signal }),

  create: (data: CreateCommitmentInput) =>
    request<Commitment>("/api/integrity", { method: "POST", body: data }),

  // `/api/integrity/[id]` exposes PUT, not PATCH.
  update: (id: string, data: UpdateCommitmentInput) =>
    request<Commitment>(`/api/integrity/${id}`, { method: "PUT", body: data }),

  remove: (id: string) =>
    request<void>(`/api/integrity/${id}`, { method: "DELETE" }),

  events: (signal?: AbortSignal) =>
    request<CommitmentEvent[]>("/api/integrity/events", { signal }),

  analytics: (withInsights = true, signal?: AbortSignal) =>
    request<IntegrityAnalytics>(
      `/api/integrity/analytics${qs({ insights: withInsights ? "true" : undefined })}`,
      { signal },
    ),
};

/**
 * `/api/discipline` is a second face on the same commitments store — the same
 * rows, scored and journalled differently.
 */
export const disciplineApi = {
  dashboard: (signal?: AbortSignal) =>
    request<DisciplineDashboard>("/api/discipline?view=dashboard", { signal }),

  checkin: (date: string, signal?: AbortSignal) =>
    request<DailyCheckin>(`/api/discipline/checkin${qs({ date })}`, { signal }),

  saveCheckin: (data: CheckinInput) =>
    request<DailyCheckin>("/api/discipline/checkin", {
      method: "POST",
      body: data,
    }),

  excuses: (dateFrom?: string, dateTo?: string, signal?: AbortSignal) =>
    request<ExcuseTagCount[]>(
      `/api/discipline/analytics${qs({ data: "excuses", dateFrom, dateTo })}`,
      { signal },
    ),

  /** Recomputes and stores today's discipline snapshot. */
  snapshot: () => request<unknown>("/api/discipline/snapshot", { method: "POST" }),
};
