import { Platform } from "react-native";

import { getAuthCookieHeader } from "@/core/auth/cookie";
import { Env } from "@/core/config/env";

import type {
  CreateCompletionInput,
  CreateHabitInput,
  Habit,
  HabitCompletion,
  UpdateHabitInput,
} from "./types";

export class HabitsApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "HabitsApiError";
  }
}

function describeNetworkError(err: unknown): HabitsApiError {
  if (Platform.OS === "web" && err instanceof TypeError) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "this origin";
    return new HabitsApiError(
      `Request blocked before reaching ${Env.apiBaseUrl}. On web this is almost always CORS — the API must respond with Access-Control-Allow-Origin for ${origin}.`,
      0,
    );
  }
  return new HabitsApiError(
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
    throw new HabitsApiError(text || res.statusText, res.status);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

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
