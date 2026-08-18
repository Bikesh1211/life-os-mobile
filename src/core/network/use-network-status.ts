import { useSyncExternalStore } from "react";

import {
  getNetworkStatus,
  subscribeToNetwork,
  type NetworkStatus,
} from "./network.service";

/**
 * Reads the shared network snapshot. Backed by `useSyncExternalStore`, so a
 * component only re-renders when the connection actually changes — not on
 * every NetInfo event.
 */
export function useNetworkStatus(): NetworkStatus {
  return useSyncExternalStore(
    subscribeToNetwork,
    getNetworkStatus,
    getNetworkStatus,
  );
}

/** Narrow subscription for the common case, to avoid object-identity churn. */
export function useIsOnline(): boolean {
  return useSyncExternalStore(
    subscribeToNetwork,
    () => getNetworkStatus().isOnline,
    () => true,
  );
}
