import { z } from "zod";

import { ENTITY_TYPES, MOODS } from "./types";

const optionalString = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .or(z.literal("").transform(() => undefined));

const optionalDate = z
  .string()
  .optional()
  .or(z.literal("").transform(() => undefined));

export const CreateMemorySchema = z.object({
  title: optionalString(200),
  contextText: z.string().min(1, "Description is required").max(5000),
  trackId: z.string().optional(),
  albumId: z.string().optional(),
  artistId: z.string().optional(),
  mood: z.enum(MOODS).optional().nullable(),
  memoryDate: optionalDate,
  linkedEventId: z.string().optional(),
  photoUrls: z.array(z.string().max(2000)).max(10).optional(),
});

export const UpdateMemorySchema = CreateMemorySchema.partial();

export const CreateJournalSchema = z.object({
  journalEntry: z.string().min(1, "Journal entry is required").max(10000),
  trackId: z.string().optional(),
  albumId: z.string().optional(),
  artistId: z.string().optional(),
  mood: z.enum(MOODS).optional().nullable(),
  location: optionalString(200),
  photoUrls: z.array(z.string().max(2000)).max(10).optional(),
});

export const UpdateJournalSchema = CreateJournalSchema.partial();

export const CreateMoodSchema = z.object({
  mood: z.enum(MOODS),
  note: optionalString(500),
  date: optionalDate,
});

export const AddFavoriteSchema = z.object({
  entityType: z.enum(ENTITY_TYPES),
  entityId: z.string().min(1),
});

export const CreateRatingSchema = z.object({
  entityType: z.enum(ENTITY_TYPES),
  entityId: z.string().min(1),
  score: z.number().int().min(1).max(10),
  review: optionalString(2000),
});

export const UpdateRatingSchema = CreateRatingSchema.partial();

export const CreateCollectionSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: optionalString(2000),
  coverArtUrl: optionalString(2000),
  isSmart: z.boolean().optional(),
  smartFilter: z.string().optional(),
});

export const UpdateCollectionSchema = CreateCollectionSchema.partial();

export const AddCollectionItemSchema = z.object({
  collectionId: z.string().min(1),
  entityType: z.enum(ENTITY_TYPES),
  entityId: z.string().min(1),
  position: z.number().int().min(0).optional(),
});

export const CreateNoteSchema = z.object({
  entityType: z.enum(ENTITY_TYPES),
  entityId: z.string().min(1),
  content: z.string().min(1, "Note is required").max(5000),
});

export const UpdateNoteSchema = CreateNoteSchema.partial();

export const CreateGoalConfigSchema = z.object({
  goalId: z.string().min(1),
  targetType: z.string().min(1),
  targetValue: z.string().optional(),
  targetCount: z.number().int().min(0).optional(),
});

export const CreateHistorySchema = z.object({
  trackId: z.string().optional(),
  artistName: z.string().optional(),
  trackName: z.string().optional(),
  duration: z.number().int().min(0).optional(),
  msPlayed: z.number().int().min(0).optional(),
  listenedAt: optionalDate,
});
