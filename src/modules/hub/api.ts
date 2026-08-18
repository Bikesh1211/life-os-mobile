import { createApiClient, qs } from "@/core/api/client";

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

const request = createApiClient("hub");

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
