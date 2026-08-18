import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import type { PersistQueryClientOptions } from "@tanstack/react-query-persist-client";
import type { Query, Mutation } from "@tanstack/react-query";

import { CACHE_BUSTER, PERSIST_MAX_AGE } from "./cache-policy";

const CACHE_KEY = "lifeos:query-cache";

/**
 * Writes are throttled: React Query would otherwise serialise the whole cache
 * on every single query update, which on a dashboard with ten concurrent
 * queries means ten full JSON.stringify passes in a burst.
 */
const THROTTLE_MS = 2_000;

export const queryPersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: CACHE_KEY,
  throttleTime: THROTTLE_MS,
});

/**
 * Opt a query out of disk persistence with
 * `meta: { persist: false }` — used for anything transient or sensitive that
 * should live in memory only.
 */
function shouldDehydrateQuery(query: Query): boolean {
  if (query.meta?.persist === false) return false;
  // Persisting an error or a never-resolved query would replay a broken state
  // into the next launch; only settled successes are worth keeping.
  return query.state.status === "success";
}

/**
 * Persisting paused mutations is what turns React Query's mutation cache into
 * a durable offline queue: a task created on the subway is still queued after
 * the app is force-quit and reopened.
 */
function shouldDehydrateMutation(mutation: Mutation): boolean {
  return mutation.state.isPaused;
}

export const persistOptions: Omit<PersistQueryClientOptions, "queryClient"> = {
  persister: queryPersister,
  maxAge: PERSIST_MAX_AGE,
  buster: CACHE_BUSTER,
  dehydrateOptions: {
    shouldDehydrateQuery,
    shouldDehydrateMutation,
  },
};

/** Drops the persisted cache. Called on sign-out so data never crosses users. */
export async function clearPersistedCache(): Promise<void> {
  try {
    await queryPersister.removeClient();
  } catch {
    await AsyncStorage.removeItem(CACHE_KEY).catch(() => undefined);
  }
}
