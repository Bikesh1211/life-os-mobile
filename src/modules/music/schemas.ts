import { z } from "zod";

const optionalString = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .or(z.literal("").transform(() => undefined));

export const CreateMusicMemorySchema = z.object({
  title: optionalString(200),
  contextText: z.string().min(1, "Context is required").max(5000),
  mood: optionalString(50),
  memoryDate: optionalString(64),
});

export const UpdateMusicMemorySchema = CreateMusicMemorySchema.partial();

export type CreateMusicMemoryFormValues = z.infer<
  typeof CreateMusicMemorySchema
>;
export type UpdateMusicMemoryFormValues = z.infer<
  typeof UpdateMusicMemorySchema
>;
