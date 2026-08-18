import type { QueryClient, QueryKey } from "@tanstack/react-query";

/**
 * Helpers for optimistic list mutations.
 *
 * The awkward part of optimistic updates in this app is that one entity is
 * cached under many keys: `["tasks","list",{status:"todo"}]`,
 * `["tasks","list",{priority:"p1"}]`, and so on — one per filter combination
 * the user has visited. Patching only the currently-visible key would leave
 * the others stale, so every helper here walks *all* cached list queries under
 * a prefix and applies the same edit.
 */

export type Identified = { id: string };

/** Marks a record that exists only locally until its mutation is replayed. */
export const TEMP_ID_PREFIX = "local-";

let tempCounter = 0;

export function createTempId(): string {
  tempCounter += 1;
  return `${TEMP_ID_PREFIX}${Date.now()}-${tempCounter}`;
}

export function isTempId(id: string): boolean {
  return id.startsWith(TEMP_ID_PREFIX);
}

type Snapshot = [QueryKey, unknown][];

/**
 * Stops in-flight refetches (which would otherwise land after the optimistic
 * write and clobber it) and captures the current cache for rollback.
 */
export async function cancelAndSnapshot(
  queryClient: QueryClient,
  prefix: QueryKey,
): Promise<Snapshot> {
  await queryClient.cancelQueries({ queryKey: prefix });
  return queryClient.getQueriesData({ queryKey: prefix });
}

export function restoreSnapshot(
  queryClient: QueryClient,
  snapshot: Snapshot | undefined,
): void {
  if (!snapshot) return;
  for (const [key, data] of snapshot) {
    queryClient.setQueryData(key, data);
  }
}

/**
 * Applies `updater` to every cached array under `prefix`. Non-array cache
 * entries (summaries, stats, detail records) are left untouched.
 */
export function patchLists<T>(
  queryClient: QueryClient,
  prefix: QueryKey,
  updater: (items: T[]) => T[],
): void {
  const entries = queryClient.getQueriesData<T[]>({ queryKey: prefix });
  for (const [key, data] of entries) {
    if (!Array.isArray(data)) continue;
    queryClient.setQueryData(key, updater(data));
  }
}

/** Prepends a provisional record to every cached list. */
export function insertIntoLists<T extends Identified>(
  queryClient: QueryClient,
  prefix: QueryKey,
  item: T,
): void {
  patchLists<T>(queryClient, prefix, (items) => [item, ...items]);
}

/** Merges a partial update into the matching record of every cached list. */
export function updateInLists<T extends Identified>(
  queryClient: QueryClient,
  prefix: QueryKey,
  id: string,
  patch: Partial<T>,
): void {
  patchLists<T>(queryClient, prefix, (items) =>
    items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
  );
}

/** Removes a record from every cached list. */
export function removeFromLists<T extends Identified>(
  queryClient: QueryClient,
  prefix: QueryKey,
  id: string,
): void {
  patchLists<T>(queryClient, prefix, (items) =>
    items.filter((item) => item.id !== id),
  );
}

/**
 * Swaps a provisional record for the server's version once a queued create is
 * replayed, so the row keeps its scroll position instead of disappearing and
 * reappearing at the top after the next refetch.
 */
export function replaceInLists<T extends Identified>(
  queryClient: QueryClient,
  prefix: QueryKey,
  tempId: string,
  actual: T,
): void {
  patchLists<T>(queryClient, prefix, (items) =>
    items.map((item) => (item.id === tempId ? actual : item)),
  );
}

/**
 * Invalidates without forcing an immediate network round trip while offline.
 * `refetchType: "none"` marks the data stale so it refreshes on the next
 * mount or reconnect, rather than firing a request that is certain to fail.
 */
export function invalidateQuietly(
  queryClient: QueryClient,
  prefix: QueryKey,
  isOnline: boolean,
): void {
  queryClient.invalidateQueries({
    queryKey: prefix,
    refetchType: isOnline ? "active" : "none",
  });
}
