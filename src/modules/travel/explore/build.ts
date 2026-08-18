import type { ArchiveRows, JournalRow, TripRow, VisitedRow, WishRow } from "./api";
import {
  byNewestExpedition,
  byNewestPlace,
  collectPhotos,
  computeStats,
  expeditionNumber,
  isImageSrc,
  iso,
  makeSlug,
  spanInDays,
  type Expedition,
  type ExpeditionPhoto,
  type ExploreStats,
  type ExploredPlace,
  type PlacePriority,
  type PlanningStatus,
  type TravelCategory,
  type TravelDifficulty,
} from "./expedition";

/**
 * The Adventure Archive, assembled on the device.
 *
 * The derivation is the web build's, moved from the server to the client for
 * the same reason the library's was: the phone reaches these records through
 * HTTP rather than SQL, and everything after the fetch is arithmetic on data
 * that is already in memory. Keeping it identical is what stops the archive
 * meaning one thing on a laptop and another in a pocket.
 *
 * There is no sample archive and that is deliberate. An expedition archive is a
 * record of where one person has actually been — inventing entries for it would
 * be inventing journeys. An unreachable API yields an empty archive that says
 * so.
 */

/** A travel journal, read as the written account of an expedition. */
export interface ArchiveStory {
  id: string;
  slug: string;
  title: string;
  href: string;
  description: string;
  location?: string;
  date?: string;
  mood?: string;
  content?: string;
  story?: string;
  coverImage?: string;
  tripId?: string;
  tripTitle?: string;
  tripSlug?: string;
}

export interface Archive {
  expeditions: Expedition[];
  places: ExploredPlace[];
  photos: ExpeditionPhoto[];
  stories: ArchiveStory[];
  stats: ExploreStats;
  /** True when the archive holds nothing yet. */
  empty: boolean;
}

export const EMPTY_ARCHIVE: Archive = {
  expeditions: [],
  places: [],
  photos: [],
  stories: [],
  stats: computeStats([], [], 0, 0),
  empty: true,
};

export function buildArchive(rows: ArchiveRows): Archive {
  const { trips, visited, wishlist, album, journals } = rows;

  /* Trip slugs first: places and stories both need to link to an expedition,
     and both need the same slug the expedition itself will carry. */
  const tripMeta = new Map(
    trips.map((t) => [t.id, { id: t.id, title: t.title, slug: makeSlug(t.title, t.id) }]),
  );

  const places = [
    ...visited.map((row) => toVisitedPlace(row, row.tripId ? tripMeta.get(row.tripId) : undefined)),
    ...wishlist.map(toPlannedPlace),
  ].sort(byNewestPlace);

  /* The written accounts. A journal linked to a trip is that expedition's
     story; an unlinked one is a story in its own right, and both are readable
     at the same route. */
  const stories: ArchiveStory[] = journals.map((j) => {
    const trip = j.tripId ? tripMeta.get(j.tripId) : undefined;
    const slug = makeSlug(j.title, j.id);
    return {
      id: j.id,
      slug,
      title: j.title,
      href: `/travel/explore/stories/${slug}`,
      description: firstLine(j.content ?? j.story ?? "") || (j.location ?? ""),
      location: j.location ?? undefined,
      date: iso(j.date),
      mood: j.mood ?? undefined,
      content: j.content ?? undefined,
      story: j.story ?? undefined,
      coverImage: isImageSrc(j.coverImage) ? j.coverImage : undefined,
      tripId: j.tripId ?? undefined,
      tripTitle: trip?.title,
      tripSlug: trip?.slug,
    };
  });

  const storyByTrip = new Map<string, ArchiveStory>();
  for (const story of stories) {
    if (story.tripId && !storyByTrip.has(story.tripId)) storyByTrip.set(story.tripId, story);
  }

  const journalsByTrip = new Map<string, JournalRow[]>();
  for (const j of journals) {
    if (!j.tripId) continue;
    const list = journalsByTrip.get(j.tripId);
    if (list) list.push(j);
    else journalsByTrip.set(j.tripId, [j]);
  }

  const photosByTrip = new Map<string, string[]>();
  for (const p of album) {
    if (!p.tripId || !isImageSrc(p.url)) continue;
    const list = photosByTrip.get(p.tripId);
    if (list) list.push(p.url);
    else photosByTrip.set(p.tripId, [p.url]);
  }

  /* Numbered oldest-first so `Expedition 001` is the first one taken and a new
     trip never renumbers the ones before it — then presented newest-first. */
  const chronological = trips
    .slice()
    .sort((a, b) =>
      (iso(a.startDate) ?? iso(a.createdAt) ?? "").localeCompare(
        iso(b.startDate) ?? iso(b.createdAt) ?? "",
      ),
    );

  const expeditions = chronological
    .map((trip, index) =>
      toExpedition(trip, {
        number: expeditionNumber(index),
        slug: tripMeta.get(trip.id)!.slug,
        places: places
          .filter((p) => p.tripId === trip.id)
          .sort((a, b) => (a.visitedAt ?? "").localeCompare(b.visitedAt ?? "")),
        journals: journalsByTrip.get(trip.id) ?? [],
        albumGallery: photosByTrip.get(trip.id) ?? [],
        storyHref: storyByTrip.get(trip.id)?.href,
      }),
    )
    .sort(byNewestExpedition);

  const albumPhotos: ExpeditionPhoto[] = album.map((p) => ({
    src: p.url,
    title: p.caption ?? undefined,
    location: p.location ?? undefined,
    date: iso(p.dateTaken),
    category: p.album ?? undefined,
  }));

  const photos = collectPhotos(expeditions, places, albumPhotos);

  return {
    expeditions,
    places,
    photos,
    stories,
    stats: computeStats(expeditions, places, photos.length, stories.length),
    empty: expeditions.length === 0 && places.length === 0,
  };
}

/* ── Row → view model ────────────────────────────────────────────────────── */

function toVisitedPlace(
  row: VisitedRow,
  trip?: { id: string; title: string; slug: string },
): ExploredPlace {
  return {
    id: row.id,
    /* A visited row names a country, a city and optionally the specific spot.
       The most specific one that exists is the record's name; the rest is where
       it is. Falling back the other way would file every place in a city under
       the city's own name and make the archive unreadable. */
    name: row.place?.trim() || row.city,
    slug: makeSlug(row.place?.trim() || row.city, row.id),
    city: row.city,
    country: row.country,
    latitude: row.latitude ?? undefined,
    longitude: row.longitude ?? undefined,
    elevation: row.elevation ?? undefined,
    description: row.notes ?? undefined,
    notes: row.notes ?? undefined,
    mapsUrl: row.mapsUrl ?? undefined,
    visitedAt: iso(row.visitStart),
    status: "VISITED",
    category: (row.category as TravelCategory | null) ?? undefined,
    rating: row.rating ?? undefined,
    /* No tag column on a visited place, and no need for one: `activities` is
       already the list of what was done there, which is what the archive's tags
       are for. */
    tags: row.activities ?? [],
    coverImage: row.coverImage ?? undefined,
    gallery: row.gallery ?? [],
    isFavorite: Boolean(row.isFavorited),
    companions: row.companions ?? [],
    tripId: row.tripId ?? undefined,
    tripTitle: trip?.title,
    tripSlug: trip?.slug,
  };
}

/**
 * A wishlist row, read as a place.
 *
 * Its `status` follows `isVisited`, and that single field is the whole of
 * "completed destinations move into the visited archive": ticking a bucket-list
 * entry off takes it out of The Next Expeditions and puts it in the archive
 * proper, with no second record created and none to reconcile.
 *
 * The planning fields ride along either way. A destination that has been
 * reached still remembers why it was wanted and what season was chosen.
 */
function toPlannedPlace(row: WishRow): ExploredPlace {
  return {
    id: row.id,
    name: row.title,
    slug: makeSlug(row.title, row.id),
    city: row.city ?? "",
    country: row.country ?? "",
    latitude: row.latitude ?? undefined,
    longitude: row.longitude ?? undefined,
    description: row.description ?? undefined,
    notes: row.description ?? undefined,
    visitedAt: iso(row.visitedAt),
    status: row.isVisited ? "VISITED" : "WISHLIST",
    category: (row.category as TravelCategory | null) ?? undefined,
    tags: row.tags ?? [],
    coverImage: row.coverImage ?? undefined,
    gallery: [],
    isFavorite: Boolean(row.isFavorited),
    companions: [],
    why: row.whyVisit ?? row.inspirationalQuote ?? undefined,
    bestSeason: row.bestSeason ?? undefined,
    difficulty: (row.difficulty as TravelDifficulty | null) ?? undefined,
    priority: (row.priority as PlacePriority | null) ?? undefined,
    planningStatus: (row.planningStatus as PlanningStatus | null) ?? undefined,
    estimatedBudget: row.estimatedBudget ?? undefined,
    plannedYear: row.plannedYear ?? undefined,
  };
}

function toExpedition(
  row: TripRow,
  options: {
    number: string;
    slug: string;
    places: ExploredPlace[];
    journals: JournalRow[];
    albumGallery: string[];
    storyHref?: string;
  },
): Expedition {
  const { journals } = options;
  const startDate = iso(row.startDate);
  const endDate = iso(row.endDate);

  /* The trip's own gallery is its explicitly-filed images plus every photograph
     already filed against it in the album. Nobody should have to enter a URL
     twice for it to appear in both places. */
  const gallery = [...(row.gallery ?? []), ...options.albumGallery].filter(isImageSrc);

  return {
    id: row.id,
    number: options.number,
    title: row.title,
    slug: options.slug,
    destination: row.destination,
    country: row.country ?? undefined,
    description: row.notes ?? undefined,
    story: pick(journals.map((j) => j.story || j.content)),
    highlights: collect(journals.map((j) => j.favoriteMoment)),
    lessons: collect(journals.map((j) => j.lessonsLearned)),
    tips: collect(journals.map((j) => j.wouldDoAgain)),
    /* Field notes are the observations that were not prose: what was eaten and
       who was met. They are the lines someone wrote down at the time. */
    fieldNotes: collect(journals.flatMap((j) => [j.foodTried, j.peopleMet])),
    startDate,
    endDate,
    days: spanInDays(startDate, endDate),
    coverImage: isImageSrc(row.coverImage) ? row.coverImage : undefined,
    gallery: [...new Set(gallery)],
    category: (row.category as TravelCategory | null) ?? undefined,
    distanceKm: row.distanceKm ?? undefined,
    elevationM: row.elevationM ?? undefined,
    transportation: row.transportation ?? undefined,
    /* No companions column on a trip: the people are recorded against the
       places actually reached with them, so the expedition's party is the union
       of its legs rather than a third list to keep in step. */
    companions: [...new Set(options.places.flatMap((p) => p.companions))],
    difficulty: (row.difficulty as TravelDifficulty | null) ?? undefined,
    /* The day-by-day plan lives in `travel_trip_days`, which has no endpoint.
       An empty route is the honest answer; the screen omits the section rather
       than drawing a journey with no legs. */
    routeStops: [],
    places: options.places,
    featured: Boolean(row.featured),
    status: row.status ?? "completed",
    budget: row.budget ?? undefined,
    currency: row.currency ?? undefined,
    storyHref: options.storyHref,
  };
}

/* ── Small helpers ───────────────────────────────────────────────────────── */

function pick(values: (string | null | undefined)[]): string | undefined {
  for (const value of values) {
    if (value && value.trim()) return value;
  }
  return undefined;
}

function collect(values: (string | null | undefined)[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    const trimmed = value?.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

function firstLine(text: string): string {
  const line = text.split("\n").find((l) => l.trim());
  if (!line) return "";
  return line.trim().slice(0, 220);
}
