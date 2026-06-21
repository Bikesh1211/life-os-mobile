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
  isPrivate: boolean;
  eventDate: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type JournalListParams = {
  search?: string;
  mood?: Mood;
  sortBy?: "createdAt" | "updatedAt" | "title";
  sortOrder?: "asc" | "desc";
  limit?: number;
  offset?: number;
};

export type CreateJournalInput = {
  title: string;
  content?: string;
  mood?: Mood;
  reflectionScore?: number;
};

export type UpdateJournalInput = Partial<CreateJournalInput>;

export const MoodSchema = z.enum(MOODS);
