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

export type MusicMemoryListParams = {
  query?: string;
  sortBy?: "newest" | "oldest";
  limit?: number;
  offset?: number;
};

export type CreateMusicMemoryInput = {
  title?: string;
  contextText: string;
  mood?: string;
  memoryDate?: string;
};

export type UpdateMusicMemoryInput = Partial<CreateMusicMemoryInput>;
