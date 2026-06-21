import dayjs from "dayjs";

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds) return "";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function formatReleaseYear(date: string | null | undefined): string {
  if (!date) return "";
  return dayjs(date).format("YYYY");
}

export function formatMemoryDate(date: string | null | undefined): string {
  if (!date) return "";
  return dayjs(date).format("MMM D, YYYY");
}

export function formatRelativeTime(date: string | Date | null | undefined): string {
  if (!date) return "";
  const now = dayjs();
  const d = dayjs(date);
  const diffMin = now.diff(d, "minute");
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = now.diff(d, "hour");
  if (diffH < 24) return `${diffH}h ago`;
  const diffD = now.diff(d, "day");
  if (diffD === 1) return "yesterday";
  if (diffD < 30) return `${diffD}d ago`;
  if (diffD < 365) return `${Math.floor(diffD / 30)}mo ago`;
  return d.format("MMM D, YYYY");
}

export function formatMinutes(minutes: number | null | undefined): string {
  if (minutes == null) return "0m";
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
