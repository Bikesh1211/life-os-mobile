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

export type JournalStats = {
  totalEntries: number;
  streak: number;
  moodDistribution: { mood: string | null; count: number }[];
  commonTags: { tag: string; count: number }[];
};

export type JournalCoverage = {
  year: number;
  month: number;
};

export const MoodSchema = z.enum(MOODS);
