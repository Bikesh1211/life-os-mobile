import { z } from "zod";

import {
  MEMORY_MOODS,
  WATCHLIST_PRIORITIES,
  WATCHLIST_STATUSES,
} from "./types";

const optionalString = (max: number) =>
  z.string().max(max).optional().or(z.literal("").transform(() => undefined));

const optionalDate = z
  .string()
  .optional()
  .or(z.literal("").transform(() => undefined));

const optionalStringArray = z
  .array(z.string().max(50))
  .max(20)
  .optional();

export const CreateMemorySchema = z.object({
  title: optionalString(200),
  mediaId: z.string().optional(),
  watchedWith: optionalString(200),
  location: optionalString(200),
  mood: z.enum(MEMORY_MOODS).optional().nullable(),
  contextText: z.string().min(1, "Description is required").max(5000),
  watchDate: optionalDate,
  tags: optionalStringArray,
  photoUrls: z.array(z.string().max(2000)).max(10).optional(),
  ticketUrls: z.array(z.string().max(2000)).max(10).optional(),
  screenshotUrls: z.array(z.string().max(2000)).max(10).optional(),
  linkedEventId: z.string().optional(),
});

export const UpdateMemorySchema = CreateMemorySchema.partial();

export const CreateRatingSchema = z.object({
  mediaId: z.string().min(1, "Pick a movie or show"),
  score: z.number().int().min(1).max(10),
  review: optionalString(2000),
});

export const UpdateRatingSchema = CreateRatingSchema.partial();

export const AddFavoriteSchema = z.object({
  mediaId: z.string().min(1, "Pick a movie or show"),
  personalNotes: optionalString(2000),
  rewatchCount: z.number().int().min(0).optional(),
});

export const UpdateFavoriteSchema = z.object({
  personalNotes: optionalString(2000),
  rewatchCount: z.number().int().min(0).optional(),
});

export const CreateWatchlistSchema = z.object({
  mediaId: z.string().min(1, "Pick a movie or show"),
  status: z.enum(WATCHLIST_STATUSES).optional(),
  priority: z.enum(WATCHLIST_PRIORITIES).optional(),
  notes: optionalString(2000),
  tags: optionalStringArray,
  currentSeason: z.number().int().min(1).optional(),
  currentEpisode: z.number().int().min(0).optional(),
  totalSeasons: z.number().int().min(0).optional(),
  totalEpisodes: z.number().int().min(0).optional(),
  reminder: optionalDate,
});

export const UpdateWatchlistSchema = CreateWatchlistSchema.partial();

export const CreateQuoteSchema = z.object({
  quote: z.string().min(1, "Quote is required").max(1000),
  mediaId: z.string().optional(),
  character: optionalString(200),
  timestamp: optionalString(50),
  personalMeaning: optionalString(2000),
  isFavorite: z.boolean().optional(),
});

export const UpdateQuoteSchema = CreateQuoteSchema.partial();

export const CreateCollectionSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  description: optionalString(2000),
  coverUrl: optionalString(2000),
  tags: optionalStringArray,
});

export const UpdateCollectionSchema = CreateCollectionSchema.partial();

export const AddCollectionItemSchema = z.object({
  collectionId: z.string().min(1),
  mediaId: z.string().min(1),
  position: z.number().int().min(0).optional(),
});
