import {
  Check,
  CircleAlert,
  Clock,
  Play,
  Trash2,
  TriangleAlert,
  Upload,
  X,
} from "lucide-react-native";
import type { ComponentType } from "react";

import type {
  CommitmentCategory,
  CommitmentEventType,
  CommitmentStatus,
  Difficulty,
  Priority,
  RepeatRule,
} from "./types";

export const STATUS_LABELS: Record<CommitmentStatus, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed_unverified: "Completed",
  completed_verified: "Verified",
  failed: "Failed",
  missed: "Missed",
  cancelled: "Cancelled",
};

export const STATUS_COLORS: Record<CommitmentStatus, string> = {
  pending: "#eab308",
  in_progress: "#3b82f6",
  completed_unverified: "#14b8a6",
  completed_verified: "#22c55e",
  failed: "#ef4444",
  missed: "#6b7280",
  cancelled: "#6b7280",
};

export const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  easy: "#22c55e",
  medium: "#eab308",
  hard: "#f97316",
  extreme: "#ef4444",
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  extreme: "Extreme",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: "#6b7280",
  medium: "#3b82f6",
  high: "#ef4444",
};

export const CATEGORY_LABELS: Record<CommitmentCategory, string> = {
  personal: "Personal",
  career: "Career",
  health: "Health",
  finance: "Finance",
  relationships: "Relationships",
  education: "Education",
  creative: "Creative",
  other: "Other",
};

export const REPEAT_LABELS: Record<RepeatRule, string> = {
  none: "One-time",
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
};

type IconType = ComponentType<{ size?: number; color?: string }>;

export const EVENT_ICONS: Record<string, IconType> = {
  created: Clock,
  started: Play,
  progress_updated: Clock,
  evidence_uploaded: Upload,
  completed: Check,
  failed: X,
  missed: X,
  cancelled: Trash2,
  reminder_sent: Clock,
  milestone_reached: CircleAlert,
};

export const FALLBACK_EVENT_ICON: IconType = Clock;

export const EVENT_COLORS: Record<CommitmentEventType, string> = {
  created: "#6b7280",
  started: "#3b82f6",
  progress_updated: "#eab308",
  evidence_uploaded: "#14b8a6",
  completed: "#22c55e",
  failed: "#ef4444",
  missed: "#ef4444",
  cancelled: "#6b7280",
  reminder_sent: "#eab308",
  milestone_reached: "#8b5cf6",
};

export const INSIGHT_COLORS = {
  positive: "#22c55e",
  negative: "#ef4444",
  info: "#3b82f6",
} as const;

export const INSIGHT_ICONS: Record<string, IconType> = {
  positive: Check,
  negative: TriangleAlert,
  info: CircleAlert,
};

/** Green above 80, amber above 50, red below — the web's score banding. */
export function scoreColor(score: number): string {
  if (score >= 80) return "#22c55e";
  if (score >= 50) return "#eab308";
  return "#ef4444";
}

export function eventTitle(eventType: string): string {
  return eventType
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/** The seven levels of the discipline ladder, in ascending score order. */
export const DISCIPLINE_LEVELS = [
  { level: 1, title: "Beginner", minScore: 0 },
  { level: 2, title: "Consistent", minScore: 30 },
  { level: 3, title: "Focused", minScore: 50 },
  { level: 4, title: "Disciplined", minScore: 65 },
  { level: 5, title: "Iron Mind", minScore: 78 },
  { level: 6, title: "Elite Performer", minScore: 88 },
  { level: 7, title: "Life Master", minScore: 95 },
] as const;

/** How much each pillar contributes to the discipline score. */
export const SCORE_WEIGHTS: Record<string, number> = {
  commitments: 0.3,
  habits: 0.15,
  tasks: 0.15,
  sleep: 0.1,
  exercise: 0.1,
  journaling: 0.1,
  goals: 0.1,
};

export const SUB_SCORE_LABELS: Record<string, string> = {
  commitments: "Commitments",
  habits: "Habits",
  tasks: "Tasks",
  sleep: "Sleep",
  exercise: "Exercise",
  journaling: "Journaling",
  goals: "Goals",
};

export function excuseTagLabel(tag: string): string {
  return tag.replace(/-/g, " ");
}
