import type { EntityType, Mood } from "./types";

export const ENTITY_TYPE_NAMES: Record<EntityType, string> = {
  track: "Track",
  album: "Album",
  artist: "Artist",
  genre: "Genre",
  decade: "Decade",
};

export const MOOD_NAMES: Record<Mood, string> = {
  happy: "Happy",
  sad: "Sad",
  nostalgic: "Nostalgic",
  excited: "Excited",
  thoughtful: "Thoughtful",
  inspired: "Inspired",
  calm: "Calm",
  energetic: "Energetic",
  romantic: "Romantic",
  angry: "Angry",
  anxious: "Anxious",
  peaceful: "Peaceful",
};

export const MOOD_COLORS: Record<Mood, string> = {
  happy: "#eab308",
  sad: "#6366f1",
  nostalgic: "#a855f7",
  excited: "#f97316",
  thoughtful: "#0ea5e9",
  inspired: "#22c55e",
  calm: "#06b6d4",
  energetic: "#ef4444",
  romantic: "#ec4899",
  angry: "#dc2626",
  anxious: "#f59e0b",
  peaceful: "#14b8a6",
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
  { id: "index", label: "Dashboard", route: "/music" },
  { id: "memories", label: "Memories", route: "/music/memories" },
  { id: "journal", label: "Journal", route: "/music/journal" },
  { id: "mood", label: "Mood", route: "/music/mood" },
  { id: "favorites", label: "Favorites", route: "/music/favorites" },
  { id: "ratings", label: "Ratings", route: "/music/ratings" },
  { id: "library", label: "Library", route: "/music/library" },
  { id: "tracks", label: "Tracks", route: "/music/tracks" },
  { id: "albums", label: "Albums", route: "/music/albums" },
  { id: "artists", label: "Artists", route: "/music/artists" },
  { id: "collections", label: "Collections", route: "/music/collections" },
  { id: "history", label: "History", route: "/music/history" },
  { id: "timeline", label: "Timeline", route: "/music/timeline" },
  { id: "explore", label: "Explore", route: "/music/explore" },
  { id: "search", label: "Search", route: "/music/search" },
  { id: "recap", label: "Recap", route: "/music/recap" },
  { id: "goals", label: "Goals", route: "/music/goals" },
  { id: "analytics", label: "Analytics", route: "/music/analytics" },
] as const;
