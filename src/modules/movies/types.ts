export const MEDIA_TYPES = ["movie", "tv"] as const;
export type MediaType = (typeof MEDIA_TYPES)[number];

export const WATCHLIST_STATUSES = [
  "plan_to_watch",
  "watching",
  "completed",
  "dropped",
  "rewatching",
] as const;
export type WatchlistStatus = (typeof WATCHLIST_STATUSES)[number];

export const WATCHLIST_PRIORITIES = ["low", "medium", "high"] as const;
export type WatchlistPriority = (typeof WATCHLIST_PRIORITIES)[number];

export const MEMORY_MOODS = [
  "happy",
  "sad",
  "nostalgic",
  "excited",
  "thoughtful",
  "inspired",
  "scared",
  "romantic",
  "funny",
  "bored",
] as const;
export type MemoryMood = (typeof MEMORY_MOODS)[number];

export type MovieMedia = {
  id: string;
  tmdbId: string;
  mediaType: MediaType;
  title: string;
  overview: string | null;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  genres: string[];
  voteAverage: number | null;
  runtime: number | null;
  episodeRuntime: number | null;
  seasons: number | null;
  episodes: number | null;
  createdAt: string;
  updatedAt: string;
};

export type MoviePerson = {
  id: string;
  tmdbId: string;
  name: string;
  profilePath: string | null;
  knownForDepartment: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MovieFavorite = {
  id: string;
  userId: string;
  mediaId: string;
  rewatchCount: number;
  personalNotes: string | null;
  addedAt: string;
};

export type MovieRating = {
  id: string;
  userId: string;
  mediaId: string;
  score: number;
  review: string | null;
  createdAt: string;
};

export type WatchlistItem = {
  id: string;
  userId: string;
  mediaId: string;
  status: WatchlistStatus;
  priority: WatchlistPriority | null;
  tags: string[];
  notes: string | null;
  reminder: string | null;
  currentSeason: number;
  currentEpisode: number;
  totalSeasons: number | null;
  totalEpisodes: number | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MovieMemory = {
  id: string;
  userId: string;
  mediaId: string | null;
  title: string | null;
  watchedWith: string | null;
  location: string | null;
  mood: MemoryMood | string | null;
  contextText: string;
  photoUrls: string[];
  ticketUrls: string[];
  screenshotUrls: string[];
  tags: string[];
  watchDate: string | null;
  linkedEventId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MovieQuote = {
  id: string;
  userId: string;
  mediaId: string | null;
  quote: string;
  character: string | null;
  timestamp: string | null;
  personalMeaning: string | null;
  isFavorite: boolean;
  createdAt: string;
};

export type MovieCollection = {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  coverUrl: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

export type MovieCollectionItem = {
  id: string;
  collectionId: string;
  mediaId: string;
  position: number;
  addedAt: string;
};

export type DashboardStats = {
  totalMemories: number;
  totalFavorites: number;
  totalWatchlist: number;
  totalWatched: number;
  totalRatings: number;
  totalQuotes: number;
  totalCollections: number;
  averageRating: number | null;
};

export type DashboardResponse = {
  stats: DashboardStats;
  recentMemories: Array<
    MovieMemory & {
      mediaTitle: string | null;
      mediaPosterUrl: string | null;
    }
  >;
  favorites: MovieFavorite[];
  watchlist: WatchlistItem[];
  memoriesPerMonth: Array<{ month: string; count: number }>;
};

export type SearchResult = {
  media: MovieMedia[];
  people: MoviePerson[];
};

export type OnThisDayEntry = {
  date: string;
  memories: MovieMemory[];
};
