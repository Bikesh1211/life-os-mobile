import dayjs from "dayjs";

import { TMDB_IMAGE_BASE_URL } from "./tmdb";

export function formatReleaseYear(date: string | null | undefined): string {
  if (!date) return "";
  return dayjs(date).format("YYYY");
}

export function formatReleaseDate(date: string | null | undefined): string {
  if (!date) return "";
  return dayjs(date).format("MMM D, YYYY");
}

export function formatWatchDate(date: string | null | undefined): string {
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

export function posterUrl(posterPath: string | null | undefined): string | null {
  if (!posterPath) return null;
  return `${TMDB_IMAGE_BASE_URL}/w185${posterPath}`;
}

export function backdropUrl(backdropPath: string | null | undefined): string | null {
  if (!backdropPath) return null;
  return `${TMDB_IMAGE_BASE_URL}/w780${backdropPath}`;
}

export function formatRuntime(minutes: number | null | undefined): string {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function formatRating(voteAverage: number | null | undefined): string {
  if (voteAverage == null) return "—";
  return voteAverage.toFixed(1);
}
