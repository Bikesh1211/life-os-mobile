function clean(value: string | undefined): string {
  const trimmed = value?.trim() ?? "";
  return trimmed;
}

const supabaseUrl = clean(process.env.EXPO_PUBLIC_SUPABASE_URL);
const supabaseAnonKey = clean(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY);

export const Env = {
  supabaseUrl: supabaseUrl || "https://invalid.supabase.co",
  supabaseAnonKey,
  apiBaseUrl:
    clean(process.env.EXPO_PUBLIC_API_BASE_URL) || "https://lifeos.linq.com.np",
  appEnv: clean(process.env.EXPO_PUBLIC_APP_ENV) || "production",
  devEmail: clean(process.env.EXPO_PUBLIC_DEV_EMAIL),
  devPassword: clean(process.env.EXPO_PUBLIC_DEV_PASSWORD),
  /** True only when real Supabase credentials are present (non-empty). */
  isSupabaseConfigured:
    supabaseUrl.length > 0 &&
    supabaseUrl !== "https://invalid.supabase.co" &&
    supabaseAnonKey.length > 0,
} as const;