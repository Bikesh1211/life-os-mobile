import { createApiClient, qs } from "@/core/api/client";

import type {
  CreateTaskInput,
  Task,
  TaskListParams,
  TaskVisibleStatus,
  UpdateTaskInput,
} from "./types";

const request = createApiClient("tasks");

export const tasksApi = {
  list: (params: TaskListParams = {}, signal?: AbortSignal) =>
    request<Task[]>(`/api/tasks${qs({ ...params })}`, { signal }),

  get: (id: string, signal?: AbortSignal) =>
    request<Task>(`/api/tasks/${id}`, { signal }),

  create: (data: CreateTaskInput) =>
    request<Task>("/api/tasks", { method: "POST", body: data }),

  update: (id: string, data: UpdateTaskInput) =>
    request<Task>(`/api/tasks/${id}`, { method: "PATCH", body: data }),

  toggleStatus: (id: string, status: TaskVisibleStatus) =>
    request<Task>(`/api/tasks/${id}`, {
      method: "PATCH",
      body: { status },
    }),

  remove: (id: string) =>
    request<void>(`/api/tasks/${id}`, { method: "DELETE" }),
};
