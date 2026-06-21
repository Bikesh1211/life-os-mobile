import { useQuery } from "@tanstack/react-query";

import { flattenStoryCards, hubApi } from "./api";

export const hubKeys = {
  all: ["hub"] as const,
  taskSummary: () => [...hubKeys.all, "taskSummary"] as const,
  habitSummary: () => [...hubKeys.all, "habitSummary"] as const,
  financeOverview: () => [...hubKeys.all, "financeOverview"] as const,
  openGoals: () => [...hubKeys.all, "openGoals"] as const,
  recentTasks: () => [...hubKeys.all, "recentTasks"] as const,
  story: (rangeDays: number) => [...hubKeys.all, "story", rangeDays] as const,
};

export function useTaskSummary() {
  return useQuery({
    queryKey: hubKeys.taskSummary(),
    queryFn: ({ signal }) => hubApi.taskSummary(signal),
    staleTime: 30_000,
  });
}

export function useHabitSummary() {
  return useQuery({
    queryKey: hubKeys.habitSummary(),
    queryFn: ({ signal }) => hubApi.habitSummary(signal),
    staleTime: 30_000,
  });
}

export function useFinanceOverview() {
  return useQuery({
    queryKey: hubKeys.financeOverview(),
    queryFn: ({ signal }) => hubApi.financeOverview(signal),
    staleTime: 30_000,
  });
}

export function useOpenGoals() {
  return useQuery({
    queryKey: hubKeys.openGoals(),
    queryFn: ({ signal }) => hubApi.openGoals(signal),
    staleTime: 30_000,
  });
}

export function useRecentTasks() {
  return useQuery({
    queryKey: hubKeys.recentTasks(),
    queryFn: ({ signal }) => hubApi.recentTasks(signal),
    staleTime: 30_000,
  });
}

export function useStoryCards(rangeDays: number = 3) {
  const query = useQuery({
    queryKey: hubKeys.story(rangeDays),
    queryFn: ({ signal }) => hubApi.storyDays({ rangeDays }, signal),
    staleTime: 30_000,
  });
  const cards = query.data ? flattenStoryCards(query.data).slice(0, 5) : [];
  return { ...query, cards };
}
