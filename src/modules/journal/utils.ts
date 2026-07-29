import dayjs from "dayjs";

import { MOOD_COLORS, NO_MOOD_COLOR } from "./constants";
import type { JournalEntry, JournalStats, Mood } from "./types";

export function stripMarkdown(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .replace(/#{1,6}\s/g, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`{1,3}[^`]*`{1,3}/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[-*]\s/g, "")
    .replace(/[-*]\s\[\s\]\s/g, "")
    .replace(/\[x\]\s/gi, "")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

export function timeAgo(date: string | Date | null | undefined): string {
  if (!date) return "";
  const now = dayjs();
  const d = dayjs(date);
  const mins = now.diff(d, "minute");
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = now.diff(d, "hour");
  if (hours < 24) return `${hours}h ago`;
  const days = now.diff(d, "day");
  if (days < 7) return `${days}d ago`;
  return d.format("MMM D, YYYY");
}

export function formatDate(date: Date | string): string {
  return dayjs(date).format("ddd, MMM D, YYYY");
}

/** The long form used on reader pages and the calendar's day heading. */
export function formatLongDate(date: Date | string): string {
  return dayjs(date).format("dddd, MMMM D, YYYY");
}

export function formatScore(score: number | null | undefined): string {
  if (score == null) return "";
  return `${score}/10`;
}

/**
 * Every date-grouped view keys off the event date when the entry was
 * backdated, falling back to when it was written.
 */
export function entryDate(entry: Pick<JournalEntry, "eventDate" | "createdAt">): Date {
  return new Date(entry.eventDate ?? entry.createdAt);
}

export function entryDateKey(
  entry: Pick<JournalEntry, "eventDate" | "createdAt">,
): string {
  return dayjs(entryDate(entry)).format("YYYY-MM-DD");
}

/** True when the entry describes a day more than 24h from when it was written. */
export function isBackdated(entry: JournalEntry): boolean {
  if (!entry.eventDate) return false;
  const gap = Math.abs(
    new Date(entry.eventDate).getTime() - new Date(entry.createdAt).getTime(),
  );
  return gap > 86_400_000;
}

export function moodColor(mood: Mood | null | undefined): string {
  return mood ? MOOD_COLORS[mood] : NO_MOOD_COLOR;
}

export function wordCount(content: string | null | undefined): number {
  if (!content) return 0;
  return content.trim().split(/\s+/).filter(Boolean).length;
}

export function computeReadingTime(content: string | null | undefined): number {
  const words = wordCount(content);
  if (words === 0) return 0;
  return Math.max(1, Math.ceil(words / 200));
}

/**
 * Consecutive days ending today or yesterday. A gap of more than one day
 * resets the streak to zero, matching the web's `computeStreak`.
 */
export function computeStreak(dates: Date[]): number {
  if (dates.length === 0) return 0;

  const sorted = dates
    .map((d) => {
      const date = new Date(d);
      date.setHours(0, 0, 0, 0);
      return date;
    })
    .sort((a, b) => b.getTime() - a.getTime());

  const unique: Date[] = [];
  for (const date of sorted) {
    const prev = unique[unique.length - 1];
    if (!prev || date.getTime() !== prev.getTime()) unique.push(date);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dayMs = 1000 * 60 * 60 * 24;
  if (Math.floor((today.getTime() - unique[0].getTime()) / dayMs) > 1) return 0;

  let streak = 1;
  for (let i = 1; i < unique.length; i++) {
    const gap = Math.floor(
      (unique[i - 1].getTime() - unique[i].getTime()) / dayMs,
    );
    if (gap !== 1) break;
    streak++;
  }
  return streak;
}

/**
 * The web renders these from a server component; with no stats endpoint to
 * call, mobile derives the same numbers from the entries it already has.
 */
export function computeStats(entries: JournalEntry[]): JournalStats {
  const now = dayjs();

  const moodCounts = new Map<Mood, number>();
  const tagCounts = new Map<string, number>();
  let pinnedCount = 0;
  let thisMonth = 0;

  for (const entry of entries) {
    if (entry.isPinned) pinnedCount++;
    if (dayjs(entryDate(entry)).isSame(now, "month")) thisMonth++;
    if (entry.mood) moodCounts.set(entry.mood, (moodCounts.get(entry.mood) ?? 0) + 1);
    for (const tag of entry.tags ?? []) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }

  const moodDistribution = Array.from(moodCounts.entries())
    .map(([mood, count]) => ({ mood, count }))
    .sort((a, b) => b.count - a.count);

  const commonTags = Array.from(tagCounts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return {
    totalEntries: entries.length,
    streak: computeStreak(entries.map((e) => entryDate(e))),
    thisMonth,
    pinnedCount,
    moodDistribution,
    commonTags,
    topMood: moodDistribution[0] ?? null,
    topTag: commonTags[0] ?? null,
  };
}

/** Tag counts across every entry, highest first. */
export function tagCounts(entries: JournalEntry[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    for (const tag of entry.tags ?? []) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase();
}
