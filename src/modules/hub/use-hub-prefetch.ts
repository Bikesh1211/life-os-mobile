import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { getNetworkStatus } from "@/core/network/network.service";
import { CachePolicy } from "@/core/query/cache-policy";
import { goalsApi } from "@/modules/goals/api";
import { goalsKeys } from "@/modules/goals/queries";
import { habitsApi } from "@/modules/habits/api";
import { habitsKeys } from "@/modules/habits/queries";
import { notesApi } from "@/modules/notes/api";
import { notesKeys } from "@/modules/notes/queries";
import { tasksApi } from "@/modules/tasks/api";
import { tasksKeys } from "@/modules/tasks/queries";

/**
 * The destinations the home screen's own tiles link to.
 *
 * Deliberately short. Prefetching everything would trade the dashboard's own
 * latency for screens the user may never open; these four are the ones the
 * hub links to directly, and each is a single list request.
 */
const TASK_LIST_PARAMS = {
  sortBy: "dueDate",
  sortOrder: "asc",
  limit: 100,
} as const;
const NOTE_LIST_PARAMS = { limit: 50 } as const;
const GOAL_LIST_PARAMS = {} as const;

/** Let the dashboard's own queries settle before spending bandwidth on these. */
const DELAY_MS = 1_200;

/**
 * Warms the caches for the screens most likely to be opened next.
 *
 * `prefetchQuery` is a no-op when the data is already fresh, so this costs
 * nothing on a warm cache — the common case once the persister has hydrated.
 */
export function useHubPrefetch(): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (getNetworkStatus().isOffline) return;

    const timer = setTimeout(() => {
      // Re-check: the user may have dropped connection during the delay.
      if (getNetworkStatus().isOffline) return;

      void queryClient.prefetchQuery({
        queryKey: tasksKeys.list(TASK_LIST_PARAMS),
        queryFn: ({ signal }) => tasksApi.list(TASK_LIST_PARAMS, signal),
        ...CachePolicy.standard,
      });
      void queryClient.prefetchQuery({
        queryKey: notesKeys.list(NOTE_LIST_PARAMS),
        queryFn: ({ signal }) => notesApi.list(NOTE_LIST_PARAMS, signal),
        ...CachePolicy.standard,
      });
      void queryClient.prefetchQuery({
        queryKey: goalsKeys.list(GOAL_LIST_PARAMS),
        queryFn: ({ signal }) => goalsApi.list(GOAL_LIST_PARAMS, signal),
        ...CachePolicy.standard,
      });
      void queryClient.prefetchQuery({
        queryKey: habitsKeys.list(),
        queryFn: ({ signal }) => habitsApi.list(signal),
        ...CachePolicy.standard,
      });
    }, DELAY_MS);

    return () => clearTimeout(timer);
  }, [queryClient]);
}
