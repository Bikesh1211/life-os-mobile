import { z } from "zod";

export const TIMELINE_CATEGORIES = [
  "personal",
  "career",
  "education",
  "health",
  "finance",
  "travel",
  "relationships",
  "business",
  "entertainment",
  "custom",
] as const;

export type TimelineCategory = (typeof TIMELINE_CATEGORIES)[number];

export const TIMELINE_IMPORTANCES = [
  "critical",
  "high",
  "medium",
  "low",
] as const;

export type TimelineImportance = (typeof TIMELINE_IMPORTANCES)[number];

export const TIMELINE_RECURRENCES = [
  "none",
  "daily",
  "weekly",
  "monthly",
  "yearly",
] as const;

export type TimelineRecurrence = (typeof TIMELINE_RECURRENCES)[number];

export type TimelineEvent = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  eventDate: string;
  category: TimelineCategory;
  importance: TimelineImportance;
  recurrence: TimelineRecurrence;
  color: string | null;
  icon: string | null;
  isPinned: boolean;
  activityType: string | null;
  tags: string[] | null;
  startTime: string | null;
  endTime: string | null;
  durationMinutes: number | null;
  mood: number | null;
  energy: number | null;
  location: string | null;
  linkedEntityId: string | null;
  linkedEntityType: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type TimelineEventWithDuration = TimelineEvent & {
  duration: DurationBreakdown;
  nextOccurrence: string | null;
};

export type DurationBreakdown = {
  years: number;
  months: number;
  weeks: number;
  days: number;
  hours: number;
  minutes: number;
  totalDays: number;
  isPast: boolean;
};

export type CreateTimelineEventInput = {
  title: string;
  description?: string;
  eventDate: string;
  category?: TimelineCategory;
  importance?: TimelineImportance;
  recurrence?: TimelineRecurrence;
  color?: string;
  icon?: string;
  isPinned?: boolean;
  activityType?: string;
  tags?: string[];
  startTime?: string;
  endTime?: string;
  durationMinutes?: number;
  mood?: number;
  energy?: number;
  location?: string;
  linkedEntityId?: string;
  linkedEntityType?: string;
};

export type UpdateTimelineEventInput = Partial<CreateTimelineEventInput>;

export type StoryCardSource =
  | "journal"
  | "mood"
  | "habit"
  | "travel"
  | "timeline";

export type StoryCard = {
  id: string;
  source: StoryCardSource;
  type: string;
  title: string;
  description?: string;
  timestamp: string;
  date: string;
  metadata: Record<string, unknown>;
};

export type StoryDay = {
  date: string;
  cards: StoryCard[];
};

export type StoryQueryParams = {
  dateFrom: string;
  dateTo: string;
  sources?: StoryCardSource[];
  keyword?: string;
};

export const TIMELINE_TAB_IDS = [
  "today",
  "cards",
  "timeline",
  "calendar",
  "pinned",
  "insights",
  "story",
] as const;

export type TimelineTabId = (typeof TIMELINE_TAB_IDS)[number];

export const TimelineTabSchema = z.enum(
  TIMELINE_TAB_IDS as unknown as [TimelineTabId, ...TimelineTabId[]],
);

export type TimelineTab = {
  id: TimelineTabId;
  label: string;
};

export const TIMELINE_TABS: readonly TimelineTab[] = [
  { id: "story", label: "Story" },
  { id: "today", label: "Today" },
  { id: "cards", label: "Cards" },
  { id: "timeline", label: "Timeline" },
  { id: "calendar", label: "Calendar" },
  { id: "pinned", label: "Pinned" },
  { id: "insights", label: "Insights" },
] as const;

export const TIMELINE_DEFAULT_TAB: TimelineTabId = "today";
