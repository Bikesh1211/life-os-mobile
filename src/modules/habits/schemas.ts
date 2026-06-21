import { z } from "zod";

import {
  HABIT_CATEGORIES,
  HABIT_FREQUENCIES,
} from "./types";

const optionalString = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .or(z.literal("").transform(() => undefined));

export const CreateHabitSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: optionalString(5000),
  category: z.enum(HABIT_CATEGORIES).optional(),
  frequency: z.enum(HABIT_FREQUENCIES).optional(),
});

export const UpdateHabitSchema = CreateHabitSchema.partial();

export const CreateCompletionSchema = z.object({
  completedDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  note: optionalString(2000),
});

export type CreateHabitFormValues = z.infer<typeof CreateHabitSchema>;
export type UpdateHabitFormValues = z.infer<typeof UpdateHabitSchema>;
