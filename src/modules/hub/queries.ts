import dayjs from "dayjs";
import { useQuery } from "@tanstack/react-query";

import { notesApi } from "@/modules/notes/api";
import { timelineApi } from "@/modules/timeline/api";

import { flattenStoryCards, hubApi } from "./api";
import type { LifeStats, NoteStatsData } from "./types";

export const hubKeys = {
  all: ["hub"] as const,
  taskSummary: () => [...hubKeys.all, "taskSummary"] as const,
  habitSummary: () => [...hubKeys.all, "habitSummary"] as const,
  financeOverview: () => [...hubKeys.all, "financeOverview"] as const,
  openGoals: () => [...hubKeys.all, "openGoals"] as const,
  recentTasks: () => [...hubKeys.all, "recentTasks"] as const,
  story: (rangeDays: number) => [...hubKeys.all, "story", rangeDays] as const,
  nearestCountdown: () => [...hubKeys.all, "nearestCountdown"] as const,
  noteStats: () => [...hubKeys.all, "noteStats"] as const,
  lifeStats: () => [...hubKeys.all, "lifeStats"] as const,
  upcomingEvents: (limit: number) => [...hubKeys.all, "upcomingEvents", limit] as const,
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

export function useNearestCountdown() {
  return useQuery({
    queryKey: hubKeys.nearestCountdown(),
    queryFn: async ({ signal }) => {
      const events = await hubApi.countdownEvents(signal);
      const upcoming = events
        .filter((e) => !e.progress.isPast)
        .sort(
          (a, b) =>
            new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime(),
        );
      return upcoming.length > 0 ? upcoming[0] : null;
    },
    staleTime: 60_000,
  });
}

export function useNoteStats() {
  return useQuery({
    queryKey: hubKeys.noteStats(),
    queryFn: async ({ signal }) => {
      const notes = await notesApi.list({ limit: 100 }, signal);
      const data: NoteStatsData = {
        totalNotes: notes.length,
        recentNotes: notes
          .sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
          )
          .slice(0, 3)
          .map((n) => ({ id: n.id, title: n.title })),
      };
      return data;
    },
    staleTime: 30_000,
  });
}

export function useLifeStats() {
  return useQuery({
    queryKey: hubKeys.lifeStats(),
    queryFn: async ({ signal }) => {
      const events = await timelineApi.list(signal);
      const now = dayjs();
      let total = events.length,
        past = 0,
        future = 0,
        pinned = 0;
      for (const event of events) {
        const date = event.nextOccurrence ?? event.eventDate;
        if (dayjs(date).isAfter(now)) future++;
        else past++;
        if (event.isPinned) pinned++;
      }
      const data: LifeStats = { total, past, future, pinned };
      return data;
    },
    staleTime: 60_000,
  });
}

export function useUpcomingEvents(limit: number = 5) {
  return useQuery({
    queryKey: hubKeys.upcomingEvents(limit),
    queryFn: async ({ signal }) => {
      const events = await timelineApi.list(signal);
      const now = dayjs();
      return events
        .filter((e) => {
          const date = e.nextOccurrence ?? e.eventDate;
          return dayjs(date).isAfter(now) || dayjs(date).isSame(now, "day");
        })
        .sort((a, b) => {
          const aDate = a.nextOccurrence ?? a.eventDate;
          const bDate = b.nextOccurrence ?? b.eventDate;
          return dayjs(aDate).diff(dayjs(bDate));
        })
        .slice(0, limit);
    },
    staleTime: 60_000,
  });
}
