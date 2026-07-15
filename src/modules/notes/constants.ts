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

export const NOTE_COLOR_VALUES: Record<string, string> = {
  red: "#fef2f2",
  orange: "#fff7ed",
  yellow: "#fefce8",
  green: "#f0fdf4",
  teal: "#f0fdfa",
  blue: "#eff6ff",
  darkblue: "#e8eaf6",
  purple: "#faf5ff",
  pink: "#fdf2f8",
  brown: "#faf5eb",
  gray: "#f9fafb",
};

export const NOTE_COLOR_BORDERS: Record<string, string> = {
  red: "#fecaca",
  orange: "#fed7aa",
  yellow: "#fef08a",
  green: "#bbf7d0",
  teal: "#99f6e4",
  blue: "#bfdbfe",
  darkblue: "#c5cae9",
  purple: "#e9d5ff",
  pink: "#fbcfe8",
  brown: "#e6ccb2",
  gray: "#e5e7eb",
};

export const NOTE_COLOR_NAMES: Record<string, string> = {
  red: "Red",
  orange: "Orange",
  yellow: "Yellow",
  green: "Green",
  teal: "Teal",
  blue: "Blue",
  darkblue: "Dark Blue",
  purple: "Purple",
  pink: "Pink",
  brown: "Brown",
  gray: "Gray",
};
