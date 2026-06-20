export const Env = {
  supabaseUrl:
    process.env.EXPO_PUBLIC_SUPABASE_URL ?? "https://invalid.supabase.co",
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "",
  apiBaseUrl:
    process.env.EXPO_PUBLIC_API_BASE_URL ?? "https://lifeos.linq.com.np",
  appEnv: process.env.EXPO_PUBLIC_APP_ENV ?? "production",
  devEmail: process.env.EXPO_PUBLIC_DEV_EMAIL ?? "",
  devPassword: process.env.EXPO_PUBLIC_DEV_PASSWORD ?? "",
} as const;