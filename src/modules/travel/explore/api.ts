import { createApiClient } from "@/core/api/client";

/**
 * The archive's reads.
 *
 * Five sources: trips, visited places, the wishlist and the photo album, plus
 * the travel *journals* for the written story. That last one is the connection
 * that matters and the reason nothing is duplicated — a trip's narrative lives
 * in exactly one place, and the archive links to it rather than holding a
 * second copy.
 *
 * The web build reads six tables on the server; the phone asks the endpoints
 * that already serve five of them. The sixth — `travel_trip_days` — has no
 * endpoint, so an expedition's day-by-day route is empty here and the screen
 * says so rather than inventing legs.
 *
 * Fields are optional throughout: these belong to a module that evolves on its
 * own schedule, and an archive that throws because a column was renamed would
 * lose the whole record of where somebody has been.
 */

const request = createApiClient("travel-explore");

export interface TripRow {
  id: string;
  title: string;
  destination: string;
  country?: string | null;
  notes?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  coverImage?: string | null;
  gallery?: string[] | null;
  category?: string | null;
  distanceKm?: number | null;
  elevationM?: number | null;
  transportation?: string | null;
  difficulty?: string | null;
  featured?: boolean | null;
  status?: string | null;
  budget?: number | null;
  currency?: string | null;
  createdAt?: string | null;
}

export interface VisitedRow {
  id: string;
  place?: string | null;
  city: string;
  country: string;
  latitude?: number | null;
  longitude?: number | null;
  elevation?: number | null;
  notes?: string | null;
  mapsUrl?: string | null;
  visitStart?: string | null;
  category?: string | null;
  rating?: number | null;
  activities?: string[] | null;
  coverImage?: string | null;
  gallery?: string[] | null;
  isFavorited?: boolean | null;
  companions?: string[] | null;
  tripId?: string | null;
}

export interface WishRow {
  id: string;
  title: string;
  city?: string | null;
  country?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  description?: string | null;
  visitedAt?: string | null;
  isVisited?: boolean | null;
  category?: string | null;
  tags?: string[] | null;
  coverImage?: string | null;
  isFavorited?: boolean | null;
  whyVisit?: string | null;
  inspirationalQuote?: string | null;
  bestSeason?: string | null;
  difficulty?: string | null;
  priority?: string | null;
  planningStatus?: string | null;
  estimatedBudget?: number | null;
  plannedYear?: number | null;
}

export interface PhotoRow {
  id: string;
  url: string;
  caption?: string | null;
  location?: string | null;
  dateTaken?: string | null;
  album?: string | null;
  tripId?: string | null;
}

export interface JournalRow {
  id: string;
  title: string;
  content?: string | null;
  story?: string | null;
  favoriteMoment?: string | null;
  lessonsLearned?: string | null;
  foodTried?: string | null;
  peopleMet?: string | null;
  wouldDoAgain?: string | null;
  location?: string | null;
  mood?: string | null;
  coverImage?: string | null;
  date?: string | null;
  tripId?: string | null;
  createdAt?: string | null;
}

export interface ArchiveRows {
  trips: TripRow[];
  visited: VisitedRow[];
  wishlist: WishRow[];
  album: PhotoRow[];
  journals: JournalRow[];
}

function listOf<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    for (const key of ["items", "data", "results"]) {
      const value = (payload as Record<string, unknown>)[key];
      if (Array.isArray(value)) return value as T[];
    }
  }
  return [];
}

/** One source, fetched defensively: a list that fails is empty, not fatal. */
async function source<T>(path: string, signal?: AbortSignal): Promise<T[]> {
  try {
    return listOf<T>(await request<unknown>(path, { signal }));
  } catch {
    return [];
  }
}

export const exploreApi = {
  rows: async (signal?: AbortSignal): Promise<ArchiveRows> => {
    const [trips, visited, wishlist, album, journals] = await Promise.all([
      source<TripRow>("/api/travel/trips", signal),
      source<VisitedRow>("/api/travel/visited", signal),
      source<WishRow>("/api/travel/wishlist", signal),
      source<PhotoRow>("/api/travel/photos", signal),
      source<JournalRow>("/api/travel/journals", signal),
    ]);
    return { trips, visited, wishlist, album, journals };
  },
};
