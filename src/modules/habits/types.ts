import { z } from "zod";

export const HABIT_CATEGORIES = [
  "health",
  "fitness",
  "reading",
  "learning",
  "productivity",
  "mindfulness",
  "finance",
  "social",
  "creative",
] as const;

export type HabitCategory = (typeof HABIT_CATEGORIES)[number];

export const HABIT_FREQUENCIES = ["daily", "weekly", "monthly"] as const;
export type HabitFrequency = (typeof HABIT_FREQUENCIES)[number];

export type Habit = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  category: HabitCategory | null;
  frequency: HabitFrequency;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type HabitCompletion = {
  id: string;
  habitId: string;
  userId: string;
  completedDate: string;
  note: string | null;
  createdAt: string;
};

export type HabitListParams = {
  category?: HabitCategory | "all";
};

export type CreateHabitInput = {
  title: string;
  description?: string;
  category?: HabitCategory;
  frequency?: HabitFrequency;
};

export type UpdateHabitInput = Partial<CreateHabitInput>;

export type CreateCompletionInput = {
  completedDate: string;
  note?: string;
};

export const HabitCategorySchema = z.enum(HABIT_CATEGORIES);
