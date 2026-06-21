import type { MemoryMood, WatchlistPriority, WatchlistStatus } from "./types";

export const MEDIA_TYPE_NAMES: Record<string, string> = {
  movie: "Movie",
  tv: "TV Show",
};

export const WATCHLIST_STATUS_NAMES: Record<WatchlistStatus, string> = {
  plan_to_watch: "Plan to watch",
  watching: "Watching",
  completed: "Completed",
  dropped: "Dropped",
  rewatching: "Rewatching",
};

export const WATCHLIST_STATUS_COLORS: Record<WatchlistStatus, string> = {
  plan_to_watch: "#6b7280",
  watching: "#3b82f6",
  completed: "#22c55e",
  dropped: "#ef4444",
  rewatching: "#a855f7",
};

export const WATCHLIST_PRIORITY_NAMES: Record<WatchlistPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const WATCHLIST_PRIORITY_COLORS: Record<WatchlistPriority, string> = {
  low: "#6b7280",
  medium: "#3b82f6",
  high: "#ef4444",
};

export const MEMORY_MOOD_NAMES: Record<MemoryMood, string> = {
  happy: "Happy",
  sad: "Sad",
  nostalgic: "Nostalgic",
  excited: "Excited",
  thoughtful: "Thoughtful",
  inspired: "Inspired",
  scared: "Scared",
  romantic: "Romantic",
  funny: "Funny",
  bored: "Bored",
};

export const MEMORY_MOOD_COLORS: Record<MemoryMood, string> = {
  happy: "#eab308",
  sad: "#6366f1",
  nostalgic: "#a855f7",
  excited: "#f97316",
  thoughtful: "#0ea5e9",
  inspired: "#22c55e",
  scared: "#64748b",
  romantic: "#ec4899",
  funny: "#facc15",
  bored: "#9ca3af",
};

export const RATING_COLORS: Record<number, string> = {
  1: "#ef4444",
  2: "#f97316",
  3: "#f59e0b",
  4: "#eab308",
  5: "#84cc16",
  6: "#22c55e",
  7: "#14b8a6",
  8: "#0ea5e9",
  9: "#6366f1",
  10: "#a855f7",
};

export const SECTION_TABS = [
  { id: "index", label: "Dashboard", route: "/movies" },
  { id: "memories", label: "Memories", route: "/movies/memories" },
  { id: "favorites", label: "Favorites", route: "/movies/favorites" },
  { id: "watchlist", label: "Watchlist", route: "/movies/watchlist" },
  { id: "watched", label: "Watched", route: "/movies/watched" },
  { id: "ratings", label: "Ratings", route: "/movies/ratings" },
  { id: "quotes", label: "Quotes", route: "/movies/quotes" },
  { id: "collections", label: "Collections", route: "/movies/collections" },
  { id: "media", label: "My Media", route: "/movies/media" },
  { id: "discover", label: "Discover", route: "/movies/discover" },
  { id: "tv-shows", label: "TV Shows", route: "/movies/tv-shows" },
  { id: "anime", label: "Anime", route: "/movies/anime" },
  { id: "statistics", label: "Statistics", route: "/movies/statistics" },
] as const;
