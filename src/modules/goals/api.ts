import { Platform } from "react-native";

import { getAuthCookieHeader } from "@/core/auth/cookie";
import { Env } from "@/core/config/env";

import type {
  CreateGoalInput,
  CreateMilestoneInput,
  Goal,
  Milestone,
  UpdateGoalInput,
  UpdateMilestoneInput,
} from "./types";

export class GoalsApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "GoalsApiError";
  }
}

function describeNetworkError(err: unknown): GoalsApiError {
  if (Platform.OS === "web" && err instanceof TypeError) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "this origin";
    return new GoalsApiError(
      `Request blocked before reaching ${Env.apiBaseUrl}. On web this is almost always CORS — the API must respond with Access-Control-Allow-Origin for ${origin}.`,
      0,
    );
  }
  return new GoalsApiError(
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
    throw new GoalsApiError(text || res.statusText, res.status);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

function qs(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    search.set(key, value);
  }
  const out = search.toString();
  return out ? `?${out}` : "";
}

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
