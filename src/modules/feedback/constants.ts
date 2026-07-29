import type { FeedbackCategory } from "./types";

export const CATEGORY_LABELS: Record<FeedbackCategory, string> = {
  bug: "Bug",
  feature: "Feature",
  idea: "Idea",
  complaint: "Complaint",
  praise: "Praise",
  general: "General",
};

export const CATEGORY_COLORS: Record<FeedbackCategory, string> = {
  bug: "#ef4444",
  feature: "#3b82f6",
  idea: "#eab308",
  complaint: "#f97316",
  praise: "#22c55e",
  general: "#6b7280",
};

export const MESSAGE_MAX_LENGTH = 5000;
