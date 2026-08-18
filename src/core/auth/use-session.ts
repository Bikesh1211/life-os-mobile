import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";

import { clearAuthCookieCache } from "@/core/auth/cookie";
import { clearPersistedCache } from "@/core/query/persister";
import { storage } from "@/core/storage/storage.service";
import { getSupabase } from "@/core/supabase/client";

export type AuthStatus = "loading" | "authed" | "unauthed";

export type UseSessionResult = {
  session: Session | null;
  status: AuthStatus;
  signOut: () => Promise<void>;
};

export function useSession(): UseSessionResult {
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const queryClient = useQueryClient();

  useEffect(() => {
    const { data } = getSupabase().auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setStatus(next ? "authed" : "unauthed");
      clearAuthCookieCache();
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    await getSupabase().auth.signOut();
    clearAuthCookieCache();

    // Cached data outlives the session on disk, so it has to be destroyed
    // explicitly — otherwise the next account to sign in on this device would
    // see the previous user's tasks and notes hydrate before its own load.
    queryClient.clear();
    await clearPersistedCache();
    await storage.clearNamespace();
  }, [queryClient]);

  return { session, status, signOut };
}
