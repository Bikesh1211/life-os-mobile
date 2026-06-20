import { Env } from "@/core/config/env";
import { getSupabase } from "@/core/supabase/client";

export type AutoLoginOutcome = "skipped" | "success" | "failed";

export async function tryDevAutoLogin(): Promise<AutoLoginOutcome> {
  if (Env.appEnv !== "development") return "skipped";
  if (!Env.devEmail || !Env.devPassword) return "skipped";

  const { data, error } = await getSupabase().auth.signInWithPassword({
    email: Env.devEmail,
    password: Env.devPassword,
  });

  if (error || !data.session) return "failed";
  return "success";
}