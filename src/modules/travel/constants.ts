import type { TripStatus, TripVisibleStatus } from "./types";

export const STATUS_NAMES: Record<TripVisibleStatus, string> = {
  planning: "Planning",
  booked: "Booked",
  in_progress: "In Progress",
  completed: "Completed",
};

export const CANCELLED_LABEL = "Cancelled";

export const STATUS_COLORS: Record<TripStatus, string> = {
  planning: "#9ca3af",
  booked: "#3b82f6",
  in_progress: "#f97316",
  completed: "#22c55e",
  cancelled: "#ef4444",
};

export const STATUS_ORDER: TripVisibleStatus[] = [
  "planning",
  "booked",
  "in_progress",
  "completed",
];
