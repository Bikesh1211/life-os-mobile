import { z } from "zod";

import {
  REFLECTION_SCORE_MAX,
  REFLECTION_SCORE_MIN,
} from "./constants";
import { MOODS } from "./types";

const optionalString = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .or(z.literal("").transform(() => undefined));

export const CreateJournalSchema = z.object({
  title: z.string().min(1, "Title is required").max(300),
  content: optionalString(50_000),
  mood: z.enum(MOODS).optional(),
  reflectionScore: z
    .number()
    .int()
    .min(REFLECTION_SCORE_MIN)
    .max(REFLECTION_SCORE_MAX)
    .optional(),
});

export const UpdateJournalSchema = CreateJournalSchema.partial();

export type CreateJournalFormValues = z.infer<typeof CreateJournalSchema>;
export type UpdateJournalFormValues = z.infer<typeof UpdateJournalSchema>;
