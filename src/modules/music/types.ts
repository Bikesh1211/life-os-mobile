export const ENTITY_TYPES = ["track", "album", "artist", "genre", "decade"] as const;
export type EntityType = (typeof ENTITY_TYPES)[number];

export const MOODS = [
  "happy",
  "sad",
  "nostalgic",
  "excited",
  "thoughtful",
  "inspired",
  "calm",
  "energetic",
  "romantic",
  "angry",
  "anxious",
  "peaceful",
] as const;
export type Mood = (typeof MOODS)[number];

export type MusicArtist = {
  id: string;
  musicBrainzId: string | null;
  name: string;
  country: string | null;
  type: string | null;
  genres: string[];
  imageUrl: string | null;
  spotifyId: string | null;
  spotifyPopularity: number | null;
  createdAt: string;
  updatedAt: string;
};

export type MusicAlbum = {
  id: string;
  musicBrainzId: string | null;
  artistId: string;
  title: string;
  releaseDate: string | null;
  coverArtUrl: string | null;
  totalTracks: number | null;
  spotifyId: string | null;
  spotifyPopularity: number | null;
  label: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MusicTrack = {
  id: string;
  musicBrainzId: string | null;
  albumId: string | null;
  artistId: string;
  title: string;
  duration: number | null;
  trackNumber: number | null;
  isrc: string | null;
  spotifyUri: string | null;
  spotifyId: string | null;
  spotifyPopularity: number | null;
  explicit: boolean;
  previewUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ListeningHistoryEntry = {
  id: string;
  userId: string;
  trackId: string | null;
  artistName: string | null;
  trackName: string | null;
  listenedAt: string;
  duration: number | null;
  msPlayed: number | null;
  spotifyPlayId: string | null;
  sessionId: string | null;
  createdAt: string;
};

export type MusicJournalEntry = {
  id: string;
  userId: string;
  trackId: string | null;
  albumId: string | null;
  artistId: string | null;
  mood: string | null;
  journalEntry: string;
  photoUrls: string[];
  location: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MoodEntry = {
  id: string;
  userId: string;
  mood: string;
  note: string | null;
  date: string;
  createdAt: string;
};

export type MusicMemory = {
  id: string;
  userId: string;
  trackId: string | null;
  albumId: string | null;
  artistId: string | null;
  title: string | null;
  contextText: string;
  mood: string | null;
  photoUrls: string[];
  memoryDate: string | null;
  linkedEventId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MusicRating = {
  id: string;
  userId: string;
  entityType: EntityType;
  entityId: string;
  score: number;
  review: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MusicFavorite = {
  id: string;
  userId: string;
  entityType: EntityType;
  entityId: string;
  createdAt: string;
};

export type MusicCollection = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  coverArtUrl: string | null;
  isSmart: boolean;
  smartFilter: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type MusicCollectionItem = {
  id: string;
  collectionId: string;
  entityType: EntityType;
  entityId: string;
  position: number;
  createdAt: string;
};

export type LibraryEntry = {
  id: string;
  userId: string;
  trackId: string;
  addedAt: string;
  createdAt: string;
};

export type MusicNote = {
  id: string;
  userId: string;
  entityType: EntityType;
  entityId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type MusicGoalConfig = {
  id: string;
  userId: string;
  goalId: string;
  targetType: string;
  targetValue: string | null;
  targetCount: number | null;
  currentCount: number;
  createdAt: string;
  updatedAt: string;
};

export type MusicDashboardStats = {
  totalTracks: number;
  totalAlbums: number;
  totalArtists: number;
  totalMemories: number;
  totalJournalEntries: number;
  totalFavorites: number;
  totalRatings: number;
  totalCollections: number;
  totalListeningMinutes: number;
  totalMoods: number;
};

export type MusicDashboardResponse = {
  stats: MusicDashboardStats;
  recentMemories: Array<MusicMemory & { trackTitle: string | null; albumTitle: string | null; artistName: string | null; coverUrl: string | null }>;
  topArtists: MusicArtist[];
  recentJournal: MusicJournalEntry[];
  moodTrends: Array<{ date: string; mood: string; count: number }>;
};

export type MusicSearchResult = {
  tracks: MusicTrack[];
  albums: MusicAlbum[];
  artists: MusicArtist[];
};

export type OnThisDayMusicEntry = {
  date: string;
  entries: Array<{
    type: "memory" | "journal" | "history";
    id: string;
    title: string;
    subtitle: string | null;
    coverUrl: string | null;
  }>;
};

export type RecapResponse = {
  topTracks: Array<MusicTrack & { playCount: number }>;
  topArtists: Array<MusicArtist & { playCount: number }>;
  topGenres: Array<{ genre: string; count: number }>;
  topMoods: Array<{ mood: string; count: number }>;
  totalMinutes: number;
  periodStart: string;
  periodEnd: string;
};
