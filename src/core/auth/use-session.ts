import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { fetchSessionUser, signOutRemote } from "@/core/auth/auth-api";
import { clearAuthCookieCache } from "@/core/auth/cookie";
import { getStoredUser, type AuthUser } from "@/core/auth/session-store";
import { clearPersistedCache } from "@/core/query/persister";
import { storage } from "@/core/storage/storage.service";

export type AuthStatus = "loading" | "authed" | "unauthed";

export type Session = {
  user: AuthUser;
};

export type UseSessionResult = {
  session: Session | null;
  user: AuthUser | null;
  status: AuthStatus;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

export function useSession(): UseSessionResult {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const queryClient = useQueryClient();

  const refresh = useCallback(async () => {
    const stored = await getStoredUser();
    if (stored) {
      setUser(stored);
      setStatus("authed");
    }
    const fresh = await fetchSessionUser().catch(() => null);
    if (fresh) {
      setUser(fresh);
      setStatus("authed");
      clearAuthCookieCache();
    } else if (!stored) {
      setUser(null);
      setStatus("unauthed");
    } else if (!fresh) {
      setUser(null);
      setStatus("unauthed");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await refresh();
      if (cancelled) return;
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const signOut = useCallback(async () => {
    await signOutRemote();
    clearAuthCookieCache();
    queryClient.clear();
    await clearPersistedCache();
    await storage.clearNamespace();
    setUser(null);
    setStatus("unauthed");
  }, [queryClient]);

  return {
    session: user ? { user } : null,
    user,
    status,
    signOut,
    refresh,
  };
}
