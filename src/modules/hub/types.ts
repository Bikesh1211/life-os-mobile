import type { StoryCardSource } from "@/modules/timeline/types";

export type StorySourceMeta = {
  label: string;
  color: string;
  route: string;
};

export const STORY_SOURCE_META: Record<StoryCardSource, StorySourceMeta> = {
  journal: { label: "Journal", color: "#8b5cf6", route: "/journal" },
  mood: { label: "Mood", color: "#ec4899", route: "/journal" },
  habit: { label: "Habit", color: "#14b8a6", route: "/habits" },
  travel: { label: "Travel", color: "#f97316", route: "/travel" },
  timeline: { label: "Timeline", color: "#3b82f6", route: "/timeline" },
};

export type GreetingBucket = "morning" | "afternoon" | "evening" | "night";

export function getGreetingBucket(date: Date = new Date()): GreetingBucket {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
}

export const GREETING_LINES: Record<GreetingBucket, string> = {
  morning: "Good morning",
  afternoon: "Good afternoon",
  evening: "Good evening",
  night: "Good night",
};

export const MOTIVATIONAL_LINES: Record<GreetingBucket, string> = {
  morning: "Ready to make today productive?",
  afternoon: "Stay focused on what matters",
  evening: "Wrap up the day's work",
  night: "Wind down with a quick review",
};
