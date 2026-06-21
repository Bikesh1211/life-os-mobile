import type { NoteCategory, NotePriority, NoteStatus } from "./types";

export const CATEGORY_COLORS: Record<NoteCategory, string> = {
  personal: "#a855f7",
  work: "#3b82f6",
  study: "#14b8a6",
  ideas: "#eab308",
  journal: "#ec4899",
};

export const CATEGORY_NAMES: Record<NoteCategory, string> = {
  personal: "Personal",
  work: "Work",
  study: "Study",
  ideas: "Ideas",
  journal: "Journal",
};

export const PRIORITY_COLORS: Record<NotePriority, string> = {
  low: "#9ca3af",
  medium: "#3b82f6",
  high: "#ef4444",
};

export const STATUS_COLORS: Record<NoteStatus, string> = {
  draft: "#9ca3af",
  published: "#22c55e",
  archived: "#f97316",
};
