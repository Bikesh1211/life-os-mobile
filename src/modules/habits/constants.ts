import type { HabitCategory, HabitFrequency } from "./types";

export const CATEGORY_NAMES: Record<HabitCategory, string> = {
  health: "Health",
  fitness: "Fitness",
  reading: "Reading",
  learning: "Learning",
  productivity: "Productivity",
  mindfulness: "Mindfulness",
  finance: "Finance",
  social: "Social",
  creative: "Creative",
};

export const CATEGORY_COLORS: Record<HabitCategory, string> = {
  health: "#22c55e",
  fitness: "#f97316",
  reading: "#3b82f6",
  learning: "#a855f7",
  productivity: "#14b8a6",
  mindfulness: "#06b6d4",
  finance: "#eab308",
  social: "#ec4899",
  creative: "#ef4444",
};

export const FREQUENCY_NAMES: Record<HabitFrequency, string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
};

export const FREQUENCY_SHORT: Record<HabitFrequency, string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
};
