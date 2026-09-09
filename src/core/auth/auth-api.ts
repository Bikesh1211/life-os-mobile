import { Env } from "@/core/config/env";
import {
  clearSession,
  getSessionToken,
  saveSession,
  type AuthUser,
} from "./session-store";

export type AuthResponse = {
  user: { id: string; email: string; fullName?: string | null; avatarUrl?: string | null };
  token: string;
};

function normalizeUser(raw: AuthResponse["user"]): AuthUser {
  return {
    id: raw.id,
    email: raw.email,
    fullName: raw.fullName ?? null,
    avatarUrl: raw.avatarUrl ?? null,
  };
}

async function parseError(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string; message?: string };
    return data.error ?? data.message ?? res.statusText;
  } catch {
    return res.statusText || "Request failed";
  }
}

export async function signInWithPassword(email: string, password: string): Promise<AuthUser> {
  const res = await fetch(`${Env.apiBaseUrl}/api/auth/sign-in`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim(), password }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  const data = (await res.json()) as AuthResponse;
  const user = normalizeUser(data.user);
  await saveSession(data.token, user);
  return user;
}

export async function signUpWithPassword(
  email: string,
  password: string,
  fullName?: string,
): Promise<AuthUser> {
  const res = await fetch(`${Env.apiBaseUrl}/api/auth/sign-up`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim(), password, fullName }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  const data = (await res.json()) as AuthResponse;
  const user = normalizeUser(data.user);
  await saveSession(data.token, user);
  return user;
}

export async function fetchSessionUser(): Promise<AuthUser | null> {
  const token = await getSessionToken();
  if (!token) return null;
  const res = await fetch(`${Env.apiBaseUrl}/api/auth/session`, {
    headers: { Cookie: `session_token=${token}` },
  });
  if (!res.ok) {
    if (res.status === 401) await clearSession();
    return null;
  }
  const data = (await res.json()) as { user: AuthResponse["user"] | null };
  if (!data.user) {
    await clearSession();
    return null;
  }
  const user = normalizeUser(data.user);
  await saveSession(token, user);
  return user;
}

export async function signOutRemote(): Promise<void> {
  const token = await getSessionToken();
  try {
    await fetch(`${Env.apiBaseUrl}/api/auth/sign-out`, {
      method: "POST",
      headers: token ? { Cookie: `session_token=${token}` } : {},
    });
  } catch {
  } finally {
    await clearSession();
  }
}

export async function requestPasswordReset(email: string): Promise<string> {
  const res = await fetch(`${Env.apiBaseUrl}/api/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim() }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  const data = (await res.json()) as { message?: string };
  return data.message ?? "If an account exists, a reset link was sent.";
}
