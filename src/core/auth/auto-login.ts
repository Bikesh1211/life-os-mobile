import { Env } from "@/core/config/env";
import { getSupabase, isSupabaseConfigured } from "@/core/supabase/client";

export type AutoLoginOutcome = "skipped" | "success" | "failed";

export async function tryDevAutoLogin(): Promise<AutoLoginOutcome> {
  if (!isSupabaseConfigured()) return "skipped";
  if (Env.appEnv !== "development") return "skipped";
  if (!Env.devEmail || !Env.devPassword) return "skipped";

  try {
    const { data, error } = await getSupabase().auth.signInWithPassword({
      email: Env.devEmail,
      password: Env.devPassword,
    });

    if (error || !data.session) return "failed";
    return "success";
  } catch {
    return "failed";
  }
}