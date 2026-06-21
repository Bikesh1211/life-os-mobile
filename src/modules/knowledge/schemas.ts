import { z } from "zod";

import { DIFFICULTIES } from "./types";

const optionalString = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .or(z.literal("").transform(() => undefined));

export const CreateKnowledgeSchema = z.object({
  title: z.string().min(1, "Title is required").max(300),
  subject: z.string().min(1, "Subject is required").max(100),
  dateLearned: z.string().min(1, "Date learned is required"),
  summary: optionalString(5000),
  detailedNotes: optionalString(50_000),
  difficultyLevel: z.enum(DIFFICULTIES).optional(),
});

export const UpdateKnowledgeSchema = CreateKnowledgeSchema.partial();

export type CreateKnowledgeFormValues = z.infer<typeof CreateKnowledgeSchema>;
export type UpdateKnowledgeFormValues = z.infer<typeof UpdateKnowledgeSchema>;
