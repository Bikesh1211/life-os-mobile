import { keepPreviousData } from "@tanstack/react-query";

/**
 * The app's cache policy in one place.
 *
 * `staleTime` decides how long cached data is served without a background
 * refetch. `gcTime` decides how long it survives in memory *and* on disk —
 * anything shorter than the time between app launches would defeat the
 * persister, so every tier keeps a long gcTime and varies only staleness.
 */

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** How long persisted cache stays valid across restarts before being dropped. */
export const PERSIST_MAX_AGE = 7 * DAY;

/** Bump to invalidate every persisted cache after a breaking shape change. */
export const CACHE_BUSTER = "v1";

export const CachePolicy = {
  /** Fast-moving counters and summaries: dashboard tiles, today's focus. */
  realtime: {
    staleTime: 30 * SECOND,
    gcTime: 7 * DAY,
  },
  /** The default for ordinary list/detail data: tasks, notes, goals, habits. */
  standard: {
    staleTime: 5 * MINUTE,
    gcTime: 7 * DAY,
  },
  /** Slow-moving data: analytics, statistics, recaps, aggregate reports. */
  reference: {
    staleTime: 30 * MINUTE,
    gcTime: 7 * DAY,
  },
  /** Effectively static per session: tags, categories, levels, config. */
  static: {
    staleTime: 24 * HOUR,
    gcTime: 7 * DAY,
  },
  /** Third-party catalogue data (TMDB) — immutable once fetched. */
  immutable: {
    staleTime: Infinity,
    gcTime: 7 * DAY,
  },
} as const;

export type CacheTier = keyof typeof CachePolicy;

/** Spread into a `useQuery` call: `...cache("standard")`. */
export function cache(tier: CacheTier) {
  return CachePolicy[tier];
}

/**
 * Keeps the previous result on screen while a *new key* loads.
 *
 * Only for list queries whose key carries filters or a search term: switching
 * a filter keeps the old rows visible instead of collapsing to a spinner.
 * Deliberately not a global default — on a detail query it would briefly show
 * the previously opened record, which reads as a bug.
 */
export function keepPrevious() {
  return { placeholderData: keepPreviousData };
}
