export const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p";
export const TMDB_PROFILE_BASE_URL = "https://image.tmdb.org/t/p";

export function tmdbPosterUrl(
  path: string | null | undefined,
  size: "w92" | "w154" | "w185" | "w342" | "w500" | "original" = "w185",
): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
}

export function tmdbBackdropUrl(
  path: string | null | undefined,
  size: "w300" | "w780" | "w1280" | "original" = "w780",
): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
}

export function tmdbProfileUrl(
  path: string | null | undefined,
  size: "w45" | "w185" | "h632" | "original" = "w185",
): string | null {
  if (!path) return null;
  return `${TMDB_PROFILE_BASE_URL}/${size}${path}`;
}
