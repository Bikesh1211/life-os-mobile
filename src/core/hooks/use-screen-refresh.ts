import { useCallback, useState } from "react";
import { useQueryClient, type QueryKey } from "@tanstack/react-query";

import { getNetworkStatus } from "@/core/network/network.service";

export type ScreenRefresh = {
  /** True only while the user is pulling to refresh. */
  refreshing: boolean;
  onRefresh: () => void;
};

/**
 * Pull-to-refresh that is honest about what it is doing.
 *
 * Screens used to bind `RefreshControl.refreshing` to a query's `isFetching`,
 * which meant every *background* revalidation rendered a pull-to-refresh
 * spinner — the app looked like it was blocking on the network even when it
 * was showing cached data. This tracks only user-initiated refreshes, so
 * background work stays invisible.
 *
 * Pass explicit keys to refresh a single domain; pass nothing to refresh every
 * query currently mounted on the screen.
 */
export function useScreenRefresh(keys?: readonly QueryKey[]): ScreenRefresh {
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);

    // Offline: there is nothing to fetch, and leaving the spinner up would
    // suggest otherwise. Cached data stays exactly as it is.
    if (getNetworkStatus().isOffline) {
      setRefreshing(false);
      return;
    }

    const work =
      keys && keys.length > 0
        ? Promise.all(
            keys.map((queryKey) => queryClient.refetchQueries({ queryKey })),
          )
        : queryClient.refetchQueries({ type: "active" });

    void work.finally(() => setRefreshing(false));
  }, [queryClient, keys]);

  return { refreshing, onRefresh };
}
