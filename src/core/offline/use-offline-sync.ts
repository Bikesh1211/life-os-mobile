import { useCallback, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useNetworkStatus } from "@/core/network/use-network-status";

import { getSyncState, subscribeToSync, syncNow } from "./sync.service";

export type OfflineSyncView = {
  isOnline: boolean;
  /** Actions taken offline that have not reached the server yet. */
  pendingMutations: number;
  isSyncing: boolean;
  /** True briefly after a successful sync, to acknowledge the reconnect. */
  justSynced: boolean;
  /** Force a sync now, ignoring the usual throttle. */
  sync: () => void;
};

/**
 * Everything the UI needs to talk about connectivity, in one subscription.
 */
export function useOfflineSync(): OfflineSyncView {
  const { isOnline } = useNetworkStatus();
  const queryClient = useQueryClient();

  const state = useSyncExternalStore(
    subscribeToSync,
    getSyncState,
    getSyncState,
  );

  const sync = useCallback(() => {
    void syncNow(queryClient, "manual");
  }, [queryClient]);

  return {
    isOnline,
    pendingMutations: state.pendingMutations,
    isSyncing: state.phase === "syncing",
    justSynced: state.phase === "synced",
    sync,
  };
}
