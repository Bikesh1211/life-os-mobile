import { z } from "zod";

import { TASK_PRIORITIES, TASK_VISIBLE_STATUSES } from "./types";

const optionalString = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .or(z.literal("").transform(() => undefined));

export const CreateTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(500),
  description: optionalString(10_000),
  status: z.enum(TASK_VISIBLE_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  dueDate: optionalString(64),
});

export const UpdateTaskSchema = CreateTaskSchema.partial();

export type CreateTaskFormValues = z.infer<typeof CreateTaskSchema>;
export type UpdateTaskFormValues = z.infer<typeof UpdateTaskSchema>;
