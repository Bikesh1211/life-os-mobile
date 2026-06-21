import { z } from "zod";

import {
  GOAL_CATEGORIES,
  GOAL_STATUSES,
  GOAL_TYPES,
} from "./types";

const optionalString = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .or(z.literal("").transform(() => undefined));

export const CreateGoalSchema = z.object({
  title: z.string().min(1, "Title is required").max(300),
  description: optionalString(5000),
  type: z.enum(GOAL_TYPES).optional(),
  status: z.enum(GOAL_STATUSES).optional(),
  progress: z.number().int().min(0).max(100).optional(),
  deadline: optionalString(64),
  category: z.enum(GOAL_CATEGORIES).optional(),
});

export const UpdateGoalSchema = CreateGoalSchema.partial();

export const CreateMilestoneSchema = z.object({
  title: z.string().min(1, "Title is required").max(300),
});

export const UpdateMilestoneSchema = CreateMilestoneSchema.partial().extend({
  completed: z.boolean().optional(),
});

export type CreateGoalFormValues = z.infer<typeof CreateGoalSchema>;
export type UpdateGoalFormValues = z.infer<typeof UpdateGoalSchema>;
export type CreateMilestoneFormValues = z.infer<typeof CreateMilestoneSchema>;
