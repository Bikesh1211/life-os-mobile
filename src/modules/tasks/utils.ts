import dayjs from "dayjs";

export function stripMarkdown(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .replace(/#{1,6}\s/g, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`{1,3}[^`]*`{1,3}/g, "")
    .replace(/\[([^\]]*)\]\([^\)]*\)/g, "$1")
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

export type DueState = "overdue" | "today" | "tomorrow" | "this_week" | "later" | null;

export function dueState(dueDate: string | null | undefined): DueState {
  if (!dueDate) return null;
  const now = dayjs().startOf("day");
  const d = dayjs(dueDate).startOf("day");
  const diff = d.diff(now, "day");
  if (diff < 0) return "overdue";
  if (diff === 0) return "today";
  if (diff === 1) return "tomorrow";
  if (diff <= 7) return "this_week";
  return "later";
}

export function formatDueDate(dueDate: string | null | undefined): string {
  if (!dueDate) return "";
  const d = dayjs(dueDate);
  const state = dueState(dueDate);
  switch (state) {
    case "overdue":
      return `${d.format("MMM D")} (overdue)`;
    case "today":
      return "Today";
    case "tomorrow":
      return "Tomorrow";
    default:
      return d.format("MMM D, YYYY");
  }
}
