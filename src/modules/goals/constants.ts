import type { GoalCategory, GoalStatus, GoalType } from "./types";

export const STATUS_NAMES: Record<GoalStatus, string> = {
  draft: "Draft",
  active: "Active",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const STATUS_COLORS: Record<GoalStatus, string> = {
  draft: "#9ca3af",
  active: "#3b82f6",
  completed: "#22c55e",
  cancelled: "#ef4444",
};

export const STATUS_ORDER: GoalStatus[] = [
  "draft",
  "active",
  "completed",
];

export const VISIBLE_STATUSES_FOR_FILTER: GoalStatus[] = [
  "draft",
  "active",
  "completed",
];

export const TYPE_NAMES: Record<GoalType, string> = {
  "short-term": "Short-term",
  "long-term": "Long-term",
};

export const TYPE_COLORS: Record<GoalType, string> = {
  "short-term": "#3b82f6",
  "long-term": "#a855f7",
};

export const CATEGORY_NAMES: Record<GoalCategory, string> = {
  personal: "Personal",
  career: "Career",
  education: "Education",
  health: "Health",
  finance: "Finance",
  relationships: "Relationships",
  business: "Business",
  creative: "Creative",
};

export const CATEGORY_COLORS: Record<GoalCategory, string> = {
  personal: "#a855f7",
  career: "#3b82f6",
  education: "#14b8a6",
  health: "#22c55e",
  finance: "#eab308",
  relationships: "#ec4899",
  business: "#6366f1",
  creative: "#ef4444",
};
