import dayjs from "dayjs";

export function formatDeadline(deadline: string | null | undefined): string {
  if (!deadline) return "";
  return dayjs(deadline).format("MMM D, YYYY");
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return "";
  return dayjs(date).format("MMM D, YYYY");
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
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return d.format("MMM D, YYYY");
}
