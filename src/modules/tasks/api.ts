import { Platform } from "react-native";

import { getAuthCookieHeader } from "@/core/auth/cookie";
import { Env } from "@/core/config/env";

import type {
  CreateTaskInput,
  Task,
  TaskListParams,
  TaskVisibleStatus,
  UpdateTaskInput,
} from "./types";

export class TasksApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "TasksApiError";
  }
}

function describeNetworkError(err: unknown): TasksApiError {
  if (Platform.OS === "web" && err instanceof TypeError) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "this origin";
    return new TasksApiError(
      `Request blocked before reaching ${Env.apiBaseUrl}. On web this is almost always CORS — the API must respond with Access-Control-Allow-Origin for ${origin}.`,
      0,
    );
  }
  return new TasksApiError(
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
    throw new TasksApiError(text || res.statusText, res.status);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

function qs(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    search.set(key, String(value));
  }
  const out = search.toString();
  return out ? `?${out}` : "";
}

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
