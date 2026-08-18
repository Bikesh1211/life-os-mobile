import { createApiClient, qs } from "@/core/api/client";

import type {
  CreateGoalInput,
  CreateMilestoneInput,
  Goal,
  Milestone,
  UpdateGoalInput,
  UpdateMilestoneInput,
} from "./types";

const request = createApiClient("goals");

export const goalsApi = {
  list: (params: { status?: string; type?: string } = {}, signal?: AbortSignal) =>
    request<Goal[]>(`/api/goals${qs({ ...params })}`, { signal }),

  get: (id: string, signal?: AbortSignal) =>
    request<Goal>(`/api/goals/${id}`, { signal }),

  create: (data: CreateGoalInput) =>
    request<Goal>("/api/goals", { method: "POST", body: data }),

  update: (id: string, data: UpdateGoalInput) =>
    request<Goal>(`/api/goals/${id}`, { method: "PATCH", body: data }),

  remove: (id: string) =>
    request<void>(`/api/goals/${id}`, { method: "DELETE" }),

  listMilestones: (goalId: string, signal?: AbortSignal) =>
    request<Milestone[]>(`/api/goals/${goalId}/milestones`, { signal }),

  createMilestone: (goalId: string, data: CreateMilestoneInput) =>
    request<Milestone>(`/api/goals/${goalId}/milestones`, {
      method: "POST",
      body: data,
    }),

  updateMilestone: (
    goalId: string,
    milestoneId: string,
    data: UpdateMilestoneInput,
  ) =>
    request<Milestone>(
      `/api/goals/${goalId}/milestones/${milestoneId}`,
      { method: "PATCH", body: data },
    ),

  deleteMilestone: (goalId: string, milestoneId: string) =>
    request<void>(`/api/goals/${goalId}/milestones/${milestoneId}`, {
      method: "DELETE",
    }),
};
