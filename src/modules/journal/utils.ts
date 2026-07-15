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

export function formatDate(date: Date): string {
  return dayjs(date).format("MMM D, YYYY");
}

export function formatScore(score: number | null | undefined): string {
  if (score == null) return "";
  return `${score}/10`;
}
