import NetInfo, { type NetInfoState } from "@react-native-community/netinfo";
import { onlineManager } from "@tanstack/react-query";

/**
 * One NetInfo subscription for the whole app.
 *
 * Components never call NetInfo directly — they read this snapshot through
 * `useNetworkStatus`, and TanStack Query reads it through `onlineManager`,
 * which is what makes queries pause instead of failing when the device drops
 * offline, and makes paused mutations resume when it comes back.
 */

export type NetworkStatus = {
  isOnline: boolean;
  isOffline: boolean;
  connectionType: string;
  /**
   * `null` while NetInfo is still probing. Distinguishing "unknown" from
   * "unreachable" matters at cold start: we optimistically assume reachable
   * so the first render is not gated on a reachability probe.
   */
  isInternetReachable: boolean | null;
};

const INITIAL: NetworkStatus = {
  isOnline: true,
  isOffline: false,
  connectionType: "unknown",
  isInternetReachable: null,
};

let snapshot: NetworkStatus = INITIAL;
const listeners = new Set<() => void>();
let unsubscribeNetInfo: (() => void) | null = null;

function toStatus(state: NetInfoState): NetworkStatus {
  // `isInternetReachable` is null until the first probe resolves; treating null
  // as offline would flash an offline banner on every cold start.
  const reachable = state.isInternetReachable;
  const isOnline = Boolean(state.isConnected) && reachable !== false;
  return {
    isOnline,
    isOffline: !isOnline,
    connectionType: state.type ?? "unknown",
    isInternetReachable: reachable,
  };
}

function emit(next: NetworkStatus): void {
  const changed =
    next.isOnline !== snapshot.isOnline ||
    next.connectionType !== snapshot.connectionType ||
    next.isInternetReachable !== snapshot.isInternetReachable;
  if (!changed) return;
  snapshot = next;
  for (const listener of listeners) listener();
}

/**
 * Starts the single NetInfo subscription and hands online state to TanStack
 * Query. Called once from the query provider; safe to call more than once.
 */
export function startNetworkMonitor(): () => void {
  if (unsubscribeNetInfo) return unsubscribeNetInfo;

  const netInfoUnsub = NetInfo.addEventListener((state) => {
    emit(toStatus(state));
  });

  // onlineManager drives query pausing/resuming and paused-mutation replay.
  // It owns the teardown of the listener it sets up, so nothing to unwind here.
  onlineManager.setEventListener((setOnline) =>
    NetInfo.addEventListener((state) => {
      const reachable = state.isInternetReachable;
      setOnline(Boolean(state.isConnected) && reachable !== false);
    }),
  );

  void NetInfo.fetch().then((state) => emit(toStatus(state)));

  unsubscribeNetInfo = () => {
    netInfoUnsub();
    unsubscribeNetInfo = null;
  };
  return unsubscribeNetInfo;
}

export function getNetworkStatus(): NetworkStatus {
  return snapshot;
}

export function subscribeToNetwork(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Fresh probe, for the moments where a stale snapshot would be wrong. */
export async function refreshNetworkStatus(): Promise<NetworkStatus> {
  try {
    const state = await NetInfo.fetch();
    emit(toStatus(state));
  } catch {
    // keep the last known snapshot
  }
  return snapshot;
}
