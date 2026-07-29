import { z } from "zod";

export const MOODS = [
  "happy",
  "sad",
  "neutral",
  "anxious",
  "stressed",
  "motivated",
  "excited",
] as const;

export type Mood = (typeof MOODS)[number];

export type JournalEntry = {
  id: string;
  userId: string;
  title: string;
  content: string | null;
  mood: Mood | null;
  tags: string[];
  reflectionScore: number | null;
  isPinned: boolean;
  isPrivate: boolean;
  eventDate: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type JournalListParams = {
  search?: string;
  mood?: Mood;
  tags?: string[];
  dateFrom?: string;
  dateTo?: string;
  minScore?: number;
  maxScore?: number;
  sortBy?: "createdAt" | "updatedAt" | "title";
  sortOrder?: "asc" | "desc";
  limit?: number;
  offset?: number;
};

export type CreateJournalInput = {
  title: string;
  content?: string;
  mood?: Mood;
  tags?: string[];
  reflectionScore?: number;
  isPinned?: boolean;
  isPrivate?: boolean;
  eventDate?: string;
};

export type UpdateJournalInput = Partial<CreateJournalInput>;

/**
 * There is no `/api/journal/stats` route — the web app renders its stats from a
 * server component. Mobile derives the same numbers from the entry list.
 */
export type JournalStats = {
  totalEntries: number;
  streak: number;
  thisMonth: number;
  pinnedCount: number;
  moodDistribution: { mood: Mood | null; count: number }[];
  commonTags: { tag: string; count: number }[];
  topMood: { mood: Mood; count: number } | null;
  topTag: { tag: string; count: number } | null;
};

export type JournalCoverage = {
  year: number;
  month: number;
};

/** Mirrors the web sidebar's collection filters. */
export type JournalFilter = "all" | "pinned" | "private";

export type MoodFilter = "all" | Mood;

/** Everything the entry editor can change in one save. */
export type JournalFormValues = {
  title: string;
  content: string;
  mood: Mood | null;
  reflectionScore: number | null;
  tags: string[];
  isPinned: boolean;
  isPrivate: boolean;
  /** ISO timestamp. Backdating an entry drives every date-grouped view. */
  eventDate: string | null;
};

export const MoodSchema = z.enum(MOODS);
