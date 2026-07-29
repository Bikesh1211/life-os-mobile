import type { Mood } from "./types";

export const ACCENT = "#3b82f6";

export const MOOD_NAMES: Record<Mood, string> = {
  happy: "Happy",
  sad: "Sad",
  neutral: "Neutral",
  anxious: "Anxious",
  stressed: "Stressed",
  motivated: "Motivated",
  excited: "Excited",
};

export const MOOD_EMOJIS: Record<Mood, string> = {
  happy: "😊",
  sad: "😢",
  neutral: "😐",
  anxious: "😰",
  stressed: "😫",
  motivated: "🔥",
  excited: "🎉",
};

export const MOOD_COLORS: Record<Mood, string> = {
  happy: "#eab308",
  sad: "#6366f1",
  neutral: "#9ca3af",
  anxious: "#f97316",
  stressed: "#ef4444",
  motivated: "#84cc16",
  excited: "#a855f7",
};

export const MOOD_ORDER: Mood[] = [
  "happy",
  "motivated",
  "excited",
  "neutral",
  "anxious",
  "stressed",
  "sad",
];

/** Colour used for entries with no mood, matching the web's grey dot. */
export const NO_MOOD_COLOR = "#9ca3af";

export const REFLECTION_SCORE_MIN = 1;
export const REFLECTION_SCORE_MAX = 10;

/** Index = score, so `SCORE_LABELS[7]` is the label for a 7/10. */
export const SCORE_LABELS = [
  "",
  "Terrible",
  "Rough",
  "Tough",
  "Okay",
  "Fine",
  "Decent",
  "Good",
  "Great",
  "Amazing",
  "Perfect",
];
