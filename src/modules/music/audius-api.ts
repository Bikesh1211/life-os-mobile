const AUDIUS_BASE = "https://api.audius.co/v1";

let cachedEndpoint: string | null = null;

async function getEndpoint(): Promise<string> {
  if (cachedEndpoint) return cachedEndpoint;
  try {
    const res = await fetch(`${AUDIUS_BASE}/healthy`);
    const body = await res.json();
    cachedEndpoint = (body.data?.healthy as string | undefined) ?? AUDIUS_BASE;
  } catch {
    cachedEndpoint = AUDIUS_BASE;
  }
  return cachedEndpoint;
}

export type AudiusTrack = {
  id: string;
  title: string;
  userId: string;
  userName: string;
  genre: string;
  description: string | null;
  artwork: {
    "150x150": string;
    "480x480": string;
    "1000x1000": string;
  } | null;
  duration: number;
  playCount: number;
  releaseDate: string | null;
  streamUrl: string;
  downloadUrl: string | null;
};

export type AudiusUser = {
  id: string;
  name: string;
  handle: string;
  bio: string | null;
  profilePicture: {
    "150x150": string;
    "480x480": string;
    "1000x1000": string;
  } | null;
  followerCount: number;
  trackCount: number;
  albumCount: number;
};

export type AudiusPlaylist = {
  id: string;
  playlistName: string;
  description: string | null;
  artwork: {
    "150x150": string;
    "480x480": string;
    "1000x1000": string;
  } | null;
  trackCount: number;
  userId: string;
  userName: string;
};

function mapTrack(raw: Record<string, unknown>, streamUrl?: string): AudiusTrack {
  const id = String(raw.id);
  const user = raw.user as Record<string, unknown> | undefined;
  const art = raw.artwork as Record<string, string> | null | undefined;
  return {
    id,
    title: String(raw.title ?? "Unknown"),
    userId: String(user?.id ?? ""),
    userName: String(user?.name ?? user?.handle ?? raw.owner_id ?? "Unknown"),
    genre: String(raw.genre ?? ""),
    description: raw.description ? String(raw.description) : null,
    artwork: art && art["150x150"]
      ? {
          "150x150": art["150x150"],
          "480x480": art["480x480"] ?? art["150x150"],
          "1000x1000": art["1000x1000"] ?? art["480x480"] ?? art["150x150"],
        }
      : null,
    duration: Number(raw.duration ?? 0),
    playCount: Number(raw.play_count ?? raw.playCount ?? 0),
    releaseDate: raw.release_date ? String(raw.release_date) : null,
    streamUrl: streamUrl ?? `${AUDIUS_BASE}/tracks/${id}/stream`,
    downloadUrl: raw.download_url ? String(raw.download_url) : null,
  };
}

function mapUser(raw: Record<string, unknown>): AudiusUser {
  const id = String(raw.id);
  const pic = raw.profile_picture as Record<string, string> | null | undefined;
  return {
    id,
    name: String(raw.name ?? raw.handle ?? "Unknown"),
    handle: String(raw.handle ?? ""),
    bio: raw.bio ? String(raw.bio) : null,
    profilePicture: pic && pic["150x150"]
      ? {
          "150x150": pic["150x150"],
          "480x480": pic["480x480"] ?? pic["150x150"],
          "1000x1000": pic["1000x1000"] ?? pic["480x480"] ?? pic["150x150"],
        }
      : null,
    followerCount: Number(raw.follower_count ?? raw.followerCount ?? 0),
    trackCount: Number(raw.track_count ?? raw.trackCount ?? 0),
    albumCount: Number(raw.album_count ?? raw.albumCount ?? 0),
  };
}

async function fetchJson<T>(path: string): Promise<T> {
  const endpoint = await getEndpoint();
  const res = await fetch(`${endpoint}${path}`);
  if (!res.ok) throw new Error(`Audius API error ${res.status}: ${res.statusText}`);
  const body = await res.json();
  return body.data as T;
}

export const audiusApi = {
  searchTracks: async (query: string, limit = 20): Promise<AudiusTrack[]> => {
    const data = await fetchJson<Record<string, unknown>[]>(
      `/tracks/search?query=${encodeURIComponent(query)}&limit=${limit}`,
    );
    return data.map((t) => mapTrack(t));
  },

  searchUsers: async (query: string, limit = 20): Promise<AudiusUser[]> => {
    const data = await fetchJson<Record<string, unknown>[]>(
      `/users/search?query=${encodeURIComponent(query)}&limit=${limit}`,
    );
    return data.map((u) => mapUser(u));
  },

  searchPlaylists: async (query: string, limit = 20): Promise<AudiusPlaylist[]> => {
    const data = await fetchJson<Record<string, unknown>[]>(
      `/playlists/search?query=${encodeURIComponent(query)}&limit=${limit}`,
    );
    return data.map((p) => ({
      id: String(p.id),
      playlistName: String(p.playlist_name ?? p.playlistName ?? "Unknown"),
      description: p.description ? String(p.description) : null,
      artwork: (() => {
        const art = p.artwork as Record<string, string> | null | undefined;
        return art && art["150x150"]
          ? {
              "150x150": art["150x150"],
              "480x480": art["480x480"] ?? art["150x150"],
              "1000x1000": art["1000x1000"] ?? art["480x480"] ?? art["150x150"],
            }
          : null;
      })(),
      trackCount: Number(p.track_count ?? p.trackCount ?? 0),
      userId: String(p.user_id ?? p.userId ?? ""),
      userName: String(
        (p.user as Record<string, unknown> | undefined)?.name ??
          (p.user as Record<string, unknown> | undefined)?.handle ??
          p.owner_id ??
          "Unknown",
      ),
    }));
  },

  trendingTracks: async (genre?: string, limit = 20): Promise<AudiusTrack[]> => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (genre) params.set("genre", genre);
    const data = await fetchJson<Record<string, unknown>[]>(`/tracks/trending?${params}`);
    return data.map((t) => mapTrack(t));
  },

  getTrack: async (trackId: string): Promise<AudiusTrack> => {
    const data = await fetchJson<Record<string, unknown>>(`/tracks/${trackId}`);
    return mapTrack(data);
  },

  getTrackStreamUrl: (trackId: string): string => {
    return `${AUDIUS_BASE}/tracks/${trackId}/stream`;
  },

  getUserTracks: async (userId: string, limit = 20): Promise<AudiusTrack[]> => {
    const data = await fetchJson<Record<string, unknown>[]>(
      `/users/${userId}/tracks?limit=${limit}`,
    );
    return data.map((t) => mapTrack(t));
  },

  getUser: async (userId: string): Promise<AudiusUser> => {
    const data = await fetchJson<Record<string, unknown>>(`/users/${userId}`);
    return mapUser(data);
  },

  getPlaylist: async (playlistId: string): Promise<AudiusPlaylist> => {
    const data = await fetchJson<Record<string, unknown>>(`/playlists/${playlistId}`);
    return {
      id: String(data.id),
      playlistName: String(data.playlist_name ?? data.playlistName ?? "Unknown"),
      description: data.description ? String(data.description) : null,
      artwork: (() => {
        const art = data.artwork as Record<string, string> | null | undefined;
        return art && art["150x150"]
          ? {
              "150x150": art["150x150"],
              "480x480": art["480x480"] ?? art["150x150"],
              "1000x1000": art["1000x1000"] ?? art["480x480"] ?? art["150x150"],
            }
          : null;
      })(),
      trackCount: Number(data.track_count ?? data.trackCount ?? 0),
      userId: String(data.user_id ?? data.userId ?? ""),
      userName: String(
        (data.user as Record<string, unknown> | undefined)?.name ??
          (data.user as Record<string, unknown> | undefined)?.handle ??
          data.owner_id ??
          "Unknown",
      ),
    };
  },

  getPlaylistTracks: async (playlistId: string, limit = 100): Promise<AudiusTrack[]> => {
    const data = await fetchJson<Record<string, unknown>[]>(
      `/playlists/${playlistId}/tracks?limit=${limit}`,
    );
    return data.map((t) => mapTrack(t));
  },
};
