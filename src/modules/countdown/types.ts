export const COUNTDOWN_CATEGORIES = [
  "football",
  "movies",
  "concerts",
  "travel",
  "retreats",
  "birthdays",
  "weddings",
  "festivals",
  "exams",
  "meetings",
  "product-launches",
  "holidays",
  "personal",
  "custom",
] as const;

export const COUNTDOWN_STATUSES = ["pending", "completed", "archived"] as const;

export const COUNTDOWN_RECURRENCES = ["none", "yearly"] as const;

export type CountdownCategory = (typeof COUNTDOWN_CATEGORIES)[number];
export type CountdownStatus = (typeof COUNTDOWN_STATUSES)[number];
export type CountdownRecurrence = (typeof COUNTDOWN_RECURRENCES)[number];

/** Server-computed remaining time, refreshed locally by `useCountdownTick`. */
export type CountdownProgress = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalDays: number;
  elapsedPercent: number;
  isComplete: boolean;
  isPast: boolean;
};

export type CountdownEvent = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  category: CountdownCategory;
  eventDate: string;
  eventTime: string | null;
  timezone: string | null;
  location: string | null;
  organizer: string | null;
  coverImage: string | null;
  bannerImage: string | null;
  color: string | null;
  icon: string | null;
  notes: string | null;
  isFavorited: boolean;
  isArchived: boolean;
  recurrence: CountdownRecurrence;
  createTimelineEvent: boolean;
  status: CountdownStatus;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  progress: CountdownProgress;
  /** Next occurrence for yearly events; equals `eventDate` otherwise. */
  targetDate: string;
};

export type CountdownListParams = {
  status?: CountdownStatus;
  limit?: number;
};

export type CreateCountdownInput = {
  title: string;
  eventDate: string;
  description?: string;
  category?: CountdownCategory;
  eventTime?: string;
  location?: string;
  organizer?: string;
  notes?: string;
  isFavorited?: boolean;
  isArchived?: boolean;
  recurrence?: CountdownRecurrence;
  createTimelineEvent?: boolean;
  status?: CountdownStatus;
};

export type UpdateCountdownInput = Partial<CreateCountdownInput>;

/**
 * Form state for the create/edit sheet. `eventDate` and `eventTime` are held
 * apart while editing so the two pickers stay independent; `toCountdownPayload`
 * merges them back into the single ISO timestamp the API expects.
 */
export type CountdownFormValues = {
  title: string;
  description: string;
  category: CountdownCategory;
  eventDate: string;
  /** `"HH:mm"`, or `""` for an all-day event. */
  eventTime: string;
  location: string;
  organizer: string;
  notes: string;
  recurrence: CountdownRecurrence;
  isFavorited: boolean;
};

/** UI-only filter; `upcoming`/`favorites` are derived client-side. */
export type CountdownFilter =
  | "upcoming"
  | "favorites"
  | "completed"
  | "archived"
  | "all";
