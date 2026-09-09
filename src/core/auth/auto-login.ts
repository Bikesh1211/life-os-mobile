import { Env } from "@/core/config/env";
import { signInWithPassword } from "@/core/auth/auth-api";

export type AutoLoginOutcome = "skipped" | "success" | "failed";

export async function tryDevAutoLogin(): Promise<AutoLoginOutcome> {
  if (Env.appEnv !== "development") return "skipped";
  if (!Env.devEmail || !Env.devPassword) return "skipped";
  try {
    await signInWithPassword(Env.devEmail, Env.devPassword);
    return "success";
  } catch {
    return "failed";
  }
}
