import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";

import { clearAuthCookieCache } from "@/core/auth/cookie";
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
  }, []);

  return { session, status, signOut };
}