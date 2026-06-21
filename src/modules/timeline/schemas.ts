import { z } from "zod";

import {
  TIMELINE_CATEGORIES,
  TIMELINE_IMPORTANCES,
  TIMELINE_RECURRENCES,
} from "./types";

const optionalString = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .or(z.literal("").transform(() => undefined));

export const CreateTimelineEventSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: optionalString(2000),
  eventDate: z.string().min(1, "Event date is required"),
  category: z.enum(TIMELINE_CATEGORIES).optional(),
  importance: z.enum(TIMELINE_IMPORTANCES).optional(),
  recurrence: z.enum(TIMELINE_RECURRENCES).optional(),
  color: optionalString(7),
  icon: optionalString(50),
  isPinned: z.boolean().optional(),
  activityType: optionalString(100),
  tags: z.array(z.string().max(50)).max(20).optional(),
  startTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Invalid time format (HH:mm)")
    .optional(),
  endTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Invalid time format (HH:mm)")
    .optional(),
  durationMinutes: z.number().int().min(0).optional(),
  mood: z.number().int().min(1).max(5).optional(),
  energy: z.number().int().min(1).max(5).optional(),
  location: optionalString(200),
  linkedEntityId: z.string().optional(),
  linkedEntityType: optionalString(50),
});

export const UpdateTimelineEventSchema = CreateTimelineEventSchema.partial();

export type CreateTimelineEventFormValues = z.infer<
  typeof CreateTimelineEventSchema
>;
export type UpdateTimelineEventFormValues = z.infer<
  typeof UpdateTimelineEventSchema
>;
