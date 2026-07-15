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

export type CountdownProgress = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalDays: number;
  elapsedPercent: number;
  isComplete: boolean;
  isPast: boolean;
};

export type CountdownEvent = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  eventDate: string;
  eventTime: string | null;
  color: string | null;
  icon: string | null;
  status: string;
  recurrence: string;
  progress: CountdownProgress;
  targetDate: string;
};

export type LifeStats = {
  total: number;
  past: number;
  future: number;
  pinned: number;
};

export type NoteStatsData = {
  totalNotes: number;
  recentNotes: { id: string; title: string }[];
};

export const QUOTES = [
  "The secret of getting ahead is getting started.",
  "Small steps lead to big changes.",
  "Focus on being productive instead of busy.",
  "Your habits shape your future.",
  "Progress, not perfection.",
  "One day or day one. You decide.",
  "Discipline is choosing between what you want now and what you want most.",
  "The best time to start was yesterday. The next best time is now.",
  "Success is the sum of small efforts repeated day in and day out.",
  "Don't watch the clock; do what it does. Keep going.",
  "Believe you can and you're halfway there.",
  "The only way to do great work is to love what you do.",
];
