import { useEffect, useState, type ReactNode } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";

import {
  getNetworkStatus,
  startNetworkMonitor,
  subscribeToNetwork,
} from "@/core/network/network.service";
import { registerMutationDefaults } from "@/core/offline/mutation-registry";
import { syncNow, watchPendingMutations } from "@/core/offline/sync.service";

import { getQueryClient } from "./client";
import { persistOptions } from "./persister";

// Started at module scope so the very first query already sees a real
// connectivity reading rather than the optimistic default. It is a process-wide
// singleton and idempotent, so there is nothing for a component to own.
startNetworkMonitor();

/**
 * Owns the query client and everything that keeps it in step with the device.
 *
 * `PersistQueryClientProvider` restores the last session's cache before the
 * tree below it renders anything, which is what turns a cold start from
 * "spinner, then content" into "content, then a quiet background refresh".
 */
export function QueryProvider({ children }: { children: ReactNode }) {
  // Built once, in a state initialiser rather than an effect, so mutation
  // defaults exist before the persister rehydrates any paused mutation.
  const [queryClient] = useState(() => {
    const client = getQueryClient();
    registerMutationDefaults(client);
    return client;
  });

  useEffect(() => {
    const unwatch = watchPendingMutations(queryClient);

    // React Native has no window focus event; foregrounding is the equivalent
    // moment to check whether what's on screen has gone stale.
    let previous: AppStateStatus = AppState.currentState;
    const subscription = AppState.addEventListener("change", (next) => {
      const returning = previous.match(/inactive|background/) && next === "active";
      previous = next;
      if (returning) void syncNow(queryClient, "foreground");
    });

    // React Query resumes paused mutations on reconnect by itself; this listener
    // exists so the sync banner reflects that work instead of it happening
    // invisibly, and so stale on-screen queries refresh in the same pass.
    let wasOnline = getNetworkStatus().isOnline;
    const unsubscribeNetwork = subscribeToNetwork(() => {
      const { isOnline } = getNetworkStatus();
      const reconnected = !wasOnline && isOnline;
      wasOnline = isOnline;
      if (reconnected) void syncNow(queryClient, "manual");
    });

    return () => {
      unwatch();
      unsubscribeNetwork();
      subscription.remove();
    };
  }, [queryClient]);

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={persistOptions}
      onSuccess={() => {
        // Cache is on screen; now replay anything queued offline and refresh
        // whatever the restored data made stale.
        void queryClient.resumePausedMutations().then(() => {
          void syncNow(queryClient, "startup");
        });
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
