import dayjs from "dayjs";
import { useQuery } from "@tanstack/react-query";

import { cache } from "@/core/query/cache-policy";
import { notesApi } from "@/modules/notes/api";
import { notesKeys } from "@/modules/notes/queries";
import { timelineApi } from "@/modules/timeline/api";
import { timelineKeys } from "@/modules/timeline/queries";
import type {
  StoryCard,
  TimelineEventWithDuration,
} from "@/modules/timeline/types";
import type { Note } from "@/modules/notes/types";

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
};

/** Params the note-stats widget shares with any notes list using the same page size. */
const NOTE_STATS_PARAMS = { limit: 100 } as const;

export function useTaskSummary() {
  return useQuery({
    queryKey: hubKeys.taskSummary(),
    queryFn: ({ signal }) => hubApi.taskSummary(signal),
    ...cache("realtime"),
  });
}

export function useHabitSummary() {
  return useQuery({
    queryKey: hubKeys.habitSummary(),
    queryFn: ({ signal }) => hubApi.habitSummary(signal),
    ...cache("realtime"),
  });
}

export function useFinanceOverview() {
  return useQuery({
    queryKey: hubKeys.financeOverview(),
    queryFn: ({ signal }) => hubApi.financeOverview(signal),
    ...cache("realtime"),
  });
}

export function useOpenGoals() {
  return useQuery({
    queryKey: hubKeys.openGoals(),
    queryFn: ({ signal }) => hubApi.openGoals(signal),
    ...cache("realtime"),
  });
}

export function useRecentTasks() {
  return useQuery({
    queryKey: hubKeys.recentTasks(),
    queryFn: ({ signal }) => hubApi.recentTasks(signal),
    ...cache("realtime"),
  });
}

export function useStoryCards(rangeDays: number = 3) {
  const query = useQuery({
    queryKey: hubKeys.story(rangeDays),
    queryFn: ({ signal }) => hubApi.storyDays({ rangeDays }, signal),
    ...cache("realtime"),
    select: (days): StoryCard[] => flattenStoryCards(days).slice(0, 5),
  });
  return { ...query, cards: query.data ?? [] };
}

export function useNearestCountdown() {
  return useQuery({
    queryKey: hubKeys.nearestCountdown(),
    queryFn: ({ signal }) => hubApi.countdownEvents(signal),
    ...cache("realtime"),
    select: (events) => {
      const upcoming = events
        .filter((e) => !e.progress.isPast)
        .sort(
          (a, b) =>
            new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime(),
        );
      return upcoming.length > 0 ? upcoming[0] : null;
    },
  });
}

/**
 * The note-stats widget reads the same endpoint the Notes screen does, so it
 * reuses that module's query key. Sharing the key rather than inventing a
 * `hub` one means one request serves both, and a note edited on the Notes
 * screen updates this widget with no extra fetch.
 */
export function useNoteStats() {
  return useQuery({
    queryKey: notesKeys.list(NOTE_STATS_PARAMS),
    queryFn: ({ signal }) => notesApi.list(NOTE_STATS_PARAMS, signal),
    ...cache("realtime"),
    select: (notes: Note[]): NoteStatsData => ({
      totalNotes: notes.length,
      recentNotes: [...notes]
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        )
        .slice(0, 3)
        .map((n) => ({ id: n.id, title: n.title })),
    }),
  });
}

/**
 * `useLifeStats` and `useUpcomingEvents` are two views of one list.
 *
 * They previously each fetched `/api/timeline` under a different key, so
 * opening the home screen issued the same request twice. Both now sit on the
 * timeline module's key and differ only in `select`, which React Query
 * deduplicates into a single request whose result is also shared with the
 * Timeline screen.
 */
function useTimelineEventsShared<TSelected>(
  select: (events: TimelineEventWithDuration[]) => TSelected,
) {
  return useQuery({
    queryKey: timelineKeys.events(),
    queryFn: ({ signal }) => timelineApi.list(signal),
    ...cache("realtime"),
    select,
  });
}

export function useLifeStats() {
  return useTimelineEventsShared((events): LifeStats => {
    const now = dayjs();
    let past = 0;
    let future = 0;
    let pinned = 0;
    for (const event of events) {
      const date = event.nextOccurrence ?? event.eventDate;
      if (dayjs(date).isAfter(now)) future++;
      else past++;
      if (event.isPinned) pinned++;
    }
    return { total: events.length, past, future, pinned };
  });
}

export function useUpcomingEvents(limit: number = 5) {
  return useTimelineEventsShared((events) => {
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
  });
}
