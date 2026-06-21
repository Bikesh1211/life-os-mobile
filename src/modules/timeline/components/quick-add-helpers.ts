import {
  ACTIVITY_TYPE_SUGGESTIONS,
  ENERGY_EMOJIS,
  MOOD_EMOJIS,
} from "../constants";
import type { TimelineCategory } from "../types";
import { inferCategory } from "../utils";

const CATEGORY_TO_ACTIVITY: Record<TimelineCategory, string> = {
  personal: "personal",
  career: "career",
  education: "education",
  health: "health",
  finance: "finance",
  travel: "travel",
  relationships: "relationships",
  business: "business",
  entertainment: "entertainment",
  custom: "personal",
};

export function getActivitySuggestions(category: TimelineCategory): string[] {
  const key = CATEGORY_TO_ACTIVITY[category];
  return ACTIVITY_TYPE_SUGGESTIONS[key] ?? [];
}

export function inferTimelineCategory(title: string): TimelineCategory {
  const inferred = inferCategory(title);
  if (inferred === "food") return "personal";
  if (inferred === "personal") return "personal";
  return inferred as TimelineCategory;
}

export { MOOD_EMOJIS, ENERGY_EMOJIS };
