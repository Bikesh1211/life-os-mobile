import { Env } from "@/core/config/env";
import { getSupabase, isSupabaseConfigured } from "@/core/supabase/client";

const MAX_CHUNK_SIZE = 3180;

let cachedCookie: string | null = null;
let cachedAt = 0;
const CACHE_TTL_MS = 50 * 60 * 1000;

function getProjectRef(): string {
  try {
    const url = new URL(Env.supabaseUrl);
    const firstLabel = url.hostname.split(".")[0];
    return firstLabel;
  } catch {
    return "";
  }
}

function toBase64Url(value: string): string {
  const utf8 = unescape(encodeURIComponent(value));
  const b64 = btoa(utf8);
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function buildCookieValue(session: {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  expires_at?: number;
  token_type?: string;
  user?: unknown;
}): string {
  const payload = {
    access_token: session.access_token,
    token_type: session.token_type ?? "bearer",
    expires_in: session.expires_in,
    expires_at: session.expires_at,
    refresh_token: session.refresh_token,
    user: session.user,
  };
  const json = JSON.stringify(payload);
  return `base64-${toBase64Url(json)}`;
}

function chunkCookieHeader(cookieKey: string, value: string): string {
  if (value.length <= MAX_CHUNK_SIZE) {
    return `${cookieKey}=${value}`;
  }
  const parts: string[] = [];
  for (let i = 0; i < value.length; i += MAX_CHUNK_SIZE) {
    parts.push(`${cookieKey}.${parts.length}=${value.slice(i, i + MAX_CHUNK_SIZE)}`);
  }
  return parts.join("; ");
}

export async function getAuthCookieHeader(): Promise<string> {
  if (!isSupabaseConfigured()) {
    throw new Error("Not signed in. Please sign in to continue.");
  }
  if (cachedCookie && Date.now() - cachedAt < CACHE_TTL_MS) {
    return cachedCookie;
  }

  const { data, error } = await getSupabase().auth.getSession();
  if (error || !data.session) {
    throw new Error("Not signed in. Please sign in to continue.");
  }

  const projectRef = getProjectRef();
  const cookieKey = projectRef
    ? `sb-${projectRef}-auth-token`
    : "sb-auth-token";
  const value = buildCookieValue(data.session);
  cachedCookie = chunkCookieHeader(cookieKey, value);
  cachedAt = Date.now();
  return cachedCookie;
}

export function clearAuthCookieCache(): void {
  cachedCookie = null;
  cachedAt = 0;
}