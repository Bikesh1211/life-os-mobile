import type { QueryClient } from "@tanstack/react-query";

import { getNetworkStatus } from "@/core/network/network.service";

export type SyncReason = "startup" | "reconnect" | "foreground" | "manual";

export type SyncPhase = "idle" | "syncing" | "synced" | "offline";

type SyncState = {
  phase: SyncPhase;
  pendingMutations: number;
  lastSyncedAt: number | null;
};

/** Foreground/reconnect events can arrive in bursts; don't sync on every one. */
const MIN_INTERVAL_MS = 30_000;

/** How long "Synced" stays on screen before the banner retires itself. */
const SYNCED_LINGER_MS = 2_000;

let state: SyncState = {
  phase: "idle",
  pendingMutations: 0,
  lastSyncedAt: null,
};

const listeners = new Set<() => void>();
let lastRunAt = 0;
let inFlight: Promise<void> | null = null;
let lingerTimer: ReturnType<typeof setTimeout> | null = null;

function setState(patch: Partial<SyncState>): void {
  const next = { ...state, ...patch };
  if (
    next.phase === state.phase &&
    next.pendingMutations === state.pendingMutations &&
    next.lastSyncedAt === state.lastSyncedAt
  ) {
    return;
  }
  state = next;
  for (const listener of listeners) listener();
}

export function getSyncState(): Readonly<SyncState> {
  return state;
}

export function subscribeToSync(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function countPausedMutations(queryClient: QueryClient): number {
  return queryClient
    .getMutationCache()
    .getAll()
    .filter((m) => m.state.isPaused).length;
}

/**
 * The single place synchronisation happens.
 *
 * Two steps, in order: replay anything the user did while offline, then
 * refresh what is both on screen and stale. Refetching *only* active+stale
 * queries is deliberate — blanket invalidation on every foreground would fire
 * dozens of requests for screens the user cannot even see.
 */
export async function syncNow(
  queryClient: QueryClient,
  reason: SyncReason,
): Promise<void> {
  if (getNetworkStatus().isOffline) {
    setState({ phase: "offline", pendingMutations: countPausedMutations(queryClient) });
    return;
  }

  const now = Date.now();
  if (reason !== "manual" && now - lastRunAt < MIN_INTERVAL_MS) return;
  if (inFlight) return inFlight;

  lastRunAt = now;
  const paused = countPausedMutations(queryClient);
  setState({ phase: "syncing", pendingMutations: paused });

  inFlight = (async () => {
    try {
      // Replay first: a queued create should land before the list refetches,
      // otherwise the refetch returns a list that is missing the new row and
      // overwrites the optimistic entry.
      if (paused > 0) await queryClient.resumePausedMutations();

      await queryClient.refetchQueries({ type: "active", stale: true });

      setState({
        phase: "synced",
        pendingMutations: countPausedMutations(queryClient),
        lastSyncedAt: Date.now(),
      });

      if (lingerTimer) clearTimeout(lingerTimer);
      lingerTimer = setTimeout(() => {
        if (state.phase === "synced") setState({ phase: "idle" });
      }, SYNCED_LINGER_MS);
    } catch {
      // A failed sync is not an error state the user needs to act on; the
      // individual queries carry their own error flags.
      setState({ phase: "idle", pendingMutations: countPausedMutations(queryClient) });
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}

/** Keeps the pending-mutation count fresh as mutations pause and resume. */
export function watchPendingMutations(queryClient: QueryClient): () => void {
  const update = () =>
    setState({ pendingMutations: countPausedMutations(queryClient) });
  update();
  return queryClient.getMutationCache().subscribe(update);
}
