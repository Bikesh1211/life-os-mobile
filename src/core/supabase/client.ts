import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { Env } from "@/core/config/env";

let cached: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!cached) {
    cached = createClient(Env.supabaseUrl, Env.supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }
  return cached;
}