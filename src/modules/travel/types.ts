import { z } from "zod";

export const TRIP_STATUSES = [
  "planning",
  "booked",
  "in_progress",
  "completed",
  "cancelled",
] as const;

export type TripStatus = (typeof TRIP_STATUSES)[number];

export const TRIP_VISIBLE_STATUSES = [
  "planning",
  "booked",
  "in_progress",
  "completed",
] as const;

export type TripVisibleStatus = (typeof TRIP_VISIBLE_STATUSES)[number];

export type Trip = {
  id: string;
  userId: string;
  title: string;
  destination: string;
  country: string | null;
  coverImage: string | null;
  startDate: string | null;
  endDate: string | null;
  status: TripStatus;
  budget: number | null;
  currency: string;
  travelers: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type TripListParams = {
  search?: string;
  status?: TripVisibleStatus;
  sortBy?: "createdAt" | "startDate" | "title";
  sortOrder?: "asc" | "desc";
  limit?: number;
  offset?: number;
};

export type CreateTripInput = {
  title: string;
  destination: string;
  country?: string;
  startDate?: string;
  endDate?: string;
  status?: TripVisibleStatus;
};

export type UpdateTripInput = Partial<CreateTripInput>;

export const TripStatusSchema = z.enum(TRIP_STATUSES);
