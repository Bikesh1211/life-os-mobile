import { Platform } from "react-native";

import { getAuthCookieHeader } from "@/core/auth/cookie";
import { Env } from "@/core/config/env";

import type { Goal } from "@/modules/goals/types";
import type {
  StoryCard,
  StoryDay,
} from "@/modules/timeline/types";
import type { Task } from "@/modules/tasks/types";
import type { CountdownEvent } from "./types";

export type HabitSummary = {
  totalHabits: number;
  completedToday: number;
  pendingToday: number;
  currentStreak: number;
  longestStreak: number;
};

export type TaskSummary = {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
};

export type GoalsSummary = {
  total: number;
  active: number;
  completed: number;
};

export type FinanceSummary = {
  monthlySpending: number;
  monthlyIncome: number;
  savingsRate: number;
  averageDailySpend: number;
  transactionCount: number;
};

export type FinanceOverviewResponse = {
  summary: {
    monthlySpending?: number | string;
    monthlyIncome?: number | string;
    savingsRate?: number | string;
    averageDailySpend?: number | string;
    transactionCount?: number;
  };
};

export class HubApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "HubApiError";
  }
}

function describeNetworkError(err: unknown): HubApiError {
  if (Platform.OS === "web" && err instanceof TypeError) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "this origin";
    return new HubApiError(
      `Request blocked before reaching ${Env.apiBaseUrl}. On web this is almost always CORS — the API must respond with Access-Control-Allow-Origin for ${origin}.`,
      0,
    );
  }
  return new HubApiError(
    err instanceof Error ? err.message : "Network error",
    0,
  );
}

async function request<T>(
  path: string,
  options: { signal?: AbortSignal } = {},
): Promise<T> {
  const cookie = await getAuthCookieHeader();
  const url = `${Env.apiBaseUrl}${path}`;
  let res: Response;
  try {
    res = await fetch(url, {
      method: "GET",
      headers: { Cookie: cookie },
      signal: options.signal,
    });
  } catch (err) {
    throw describeNetworkError(err);
  }
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new HubApiError(text || res.statusText, res.status);
  }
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

export const hubApi = {
  taskSummary: (signal?: AbortSignal) =>
    request<TaskSummary>(`/api/tasks/summary`, { signal }),

  habitSummary: (signal?: AbortSignal) =>
    request<HabitSummary>(`/api/habits/analytics/summary`, { signal }),

  financeOverview: (signal?: AbortSignal) =>
    request<FinanceOverviewResponse>(`/api/expenses/overview`, { signal }),

  openGoals: (signal?: AbortSignal) =>
    request<Goal[]>(`/api/goals${qs({ status: "active" })}`, { signal }),

  recentTasks: (signal?: AbortSignal) =>
    request<Task[]>(`/api/tasks${qs({ limit: 50 })}`, { signal }),

  storyDays: (params: { rangeDays?: number } = {}, signal?: AbortSignal) =>
    request<StoryDay[]>(
      `/api/timeline/story${qs({ range: params.rangeDays ?? 3 })}`,
      { signal },
    ),

  countdownEvents: (signal?: AbortSignal) =>
    request<CountdownEvent[]>("/api/countdown?status=pending", { signal }),
};

export function flattenStoryCards(days: StoryDay[]): StoryCard[] {
  const out: StoryCard[] = [];
  for (const day of days) {
    for (const card of day.cards) out.push(card);
  }
  return out.sort((a, b) => {
    const ta = new Date(a.timestamp).getTime();
    const tb = new Date(b.timestamp).getTime();
    return tb - ta;
  });
}
