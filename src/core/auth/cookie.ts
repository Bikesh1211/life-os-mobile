import { getSessionToken } from "@/core/auth/session-store";

let cachedCookie: string | null = null;
let cachedAt = 0;
const CACHE_TTL_MS = 5 * 60 * 1000;

export async function getAuthCookieHeader(): Promise<string> {
  if (cachedCookie && Date.now() - cachedAt < CACHE_TTL_MS) {
    return cachedCookie;
  }
  const token = await getSessionToken();
  if (!token) {
    throw new Error("Not signed in. Please sign in to continue.");
  }
  cachedCookie = `session_token=${token}`;
  cachedAt = Date.now();
  return cachedCookie;
}

export function clearAuthCookieCache(): void {
  cachedCookie = null;
  cachedAt = 0;
}
