import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";

import { clearAuthCookieCache } from "@/core/auth/cookie";
import { clearPersistedCache } from "@/core/query/persister";
import { storage } from "@/core/storage/storage.service";
import { getSupabase, isSupabaseConfigured } from "@/core/supabase/client";

export type AuthStatus = "loading" | "authed" | "unauthed";

export type UseSessionResult = {
  session: Session | null;
  status: AuthStatus;
  signOut: () => Promise<void>;
  misconfigured: boolean;
};

export function useSession(): UseSessionResult {
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const queryClient = useQueryClient();
  const misconfigured = !isSupabaseConfigured();

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      console.warn(
        "[auth] Supabase env vars missing — set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY, then restart with `npx expo start -c`.",
      );
      setStatus("unauthed");
      return;
    }
    let subscription: { unsubscribe: () => void } | null = null;
    try {
      const { data } = getSupabase().auth.onAuthStateChange((_event, next) => {
        setSession(next);
        setStatus(next ? "authed" : "unauthed");
        clearAuthCookieCache();
      });
      subscription = data.subscription;
    } catch (e) {
      console.warn("[auth] Supabase init failed:", e);
      setStatus("unauthed");
    }
    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    await getSupabase().auth.signOut();
    clearAuthCookieCache();

    // Cached data outlives the session on disk, so it has to be destroyed
    // explicitly — otherwise the next account to sign in on this device would
    // see the previous user's tasks and notes hydrate before its own load.
    queryClient.clear();
    await clearPersistedCache();
    await storage.clearNamespace();
  }, [queryClient]);

  return { session, status, signOut, misconfigured };
}
