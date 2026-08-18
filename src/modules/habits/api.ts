import { createApiClient } from "@/core/api/client";

import type {
  CreateCompletionInput,
  CreateHabitInput,
  Habit,
  HabitCompletion,
  UpdateHabitInput,
} from "./types";

const request = createApiClient("habits");

export const habitsApi = {
  list: (signal?: AbortSignal) =>
    request<Habit[]>("/api/habits", { signal }),

  get: (id: string, signal?: AbortSignal) =>
    request<Habit>(`/api/habits/${id}`, { signal }),

  create: (data: CreateHabitInput) =>
    request<Habit>("/api/habits", { method: "POST", body: data }),

  update: (id: string, data: UpdateHabitInput) =>
    request<Habit>(`/api/habits/${id}`, { method: "PATCH", body: data }),

  remove: (id: string) =>
    request<void>(`/api/habits/${id}`, { method: "DELETE" }),

  listCompletions: (habitId: string, signal?: AbortSignal) =>
    request<HabitCompletion[]>(`/api/habits/${habitId}/completions`, {
      signal,
    }),

  createCompletion: (
    habitId: string,
    data: CreateCompletionInput,
  ) =>
    request<HabitCompletion>(`/api/habits/${habitId}/completions`, {
      method: "POST",
      body: data,
    }),

  deleteCompletion: (habitId: string, completionId: string) =>
    request<void>(`/api/habits/${habitId}/completions/${completionId}`, {
      method: "DELETE",
    }),
};
