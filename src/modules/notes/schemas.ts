import { z } from "zod";

import { NOTE_CATEGORIES } from "./types";

const optionalString = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .or(z.literal("").transform(() => undefined));

export const CreateNoteSchema = z.object({
  title: z.string().max(300).optional(),
  content: optionalString(50_000),
  category: z.enum(NOTE_CATEGORIES).optional(),
});

export const UpdateNoteSchema = CreateNoteSchema.partial();

export type CreateNoteFormValues = z.infer<typeof CreateNoteSchema>;
export type UpdateNoteFormValues = z.infer<typeof UpdateNoteSchema>;
