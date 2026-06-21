import { z } from "zod";

import { TRIP_VISIBLE_STATUSES } from "./types";

const optionalString = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .or(z.literal("").transform(() => undefined));

export const CreateTripSchema = z.object({
  title: z.string().min(1, "Title is required").max(300),
  destination: z.string().min(1, "Destination is required").max(200),
  country: optionalString(100),
  startDate: optionalString(64),
  endDate: optionalString(64),
  status: z.enum(TRIP_VISIBLE_STATUSES).optional(),
});

export const UpdateTripSchema = CreateTripSchema.partial();

export type CreateTripFormValues = z.infer<typeof CreateTripSchema>;
export type UpdateTripFormValues = z.infer<typeof UpdateTripSchema>;
