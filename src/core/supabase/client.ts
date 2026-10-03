import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { Env } from "@/core/config/env";

const SECURE_STORE_CHUNK_SIZE = 1800;

let cached: SupabaseClient | null = null;

function chunkKey(key: string, index: number): string {
  return `${key}.chunk.${index}`;
}

function singleKey(key: string): string {
  return key;
}

function countKey(key: string): string {
  return `${key}.chunks`;
}

async function clearAllForms(key: string): Promise<void> {
  const countStr = await SecureStore.getItemAsync(countKey(key)).catch(() => null);
  if (countStr !== null) {
    const count = Number.parseInt(countStr, 10);
    if (Number.isFinite(count) && count > 0) {
      for (let i = 0; i < count; i += 1) {
        await SecureStore.deleteItemAsync(chunkKey(key, i)).catch(() => undefined);
      }
    }
  }
  await SecureStore.deleteItemAsync(countKey(key)).catch(() => undefined);
  await SecureStore.deleteItemAsync(singleKey(key)).catch(() => undefined);
}

async function readChunked(key: string): Promise<string | null> {
  const countStr = await SecureStore.getItemAsync(countKey(key)).catch(() => null);
  if (countStr === null) {
    return SecureStore.getItemAsync(singleKey(key));
  }
  const count = Number.parseInt(countStr, 10);
  if (!Number.isFinite(count) || count <= 0) return null;
  const parts: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const part = await SecureStore.getItemAsync(chunkKey(key, i));
    if (part === null) return null;
    parts.push(part);
  }
  return parts.join("");
}

async function writeChunked(key: string, value: string): Promise<void> {
  await clearAllForms(key);
  if (value.length <= SECURE_STORE_CHUNK_SIZE) {
    await SecureStore.setItemAsync(singleKey(key), value);
    return;
  }
  const chunks: string[] = [];
  for (let i = 0; i < value.length; i += SECURE_STORE_CHUNK_SIZE) {
    chunks.push(value.slice(i, i + SECURE_STORE_CHUNK_SIZE));
  }
  await SecureStore.setItemAsync(countKey(key), String(chunks.length));
  for (let i = 0; i < chunks.length; i += 1) {
    await SecureStore.setItemAsync(chunkKey(key, i), chunks[i]);
  }
}

const secureStoreAdapter = {
  getItem: (key: string) => readChunked(key),
  setItem: (key: string, value: string) => writeChunked(key, value),
  removeItem: (key: string) => clearAllForms(key),
};

const webStorageAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(key);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(key);
  },
};

const platformAwareStorage = {
  getItem: (key: string) =>
    Platform.OS === "web"
      ? webStorageAdapter.getItem(key)
      : secureStoreAdapter.getItem(key),
  setItem: (key: string, value: string) =>
    Platform.OS === "web"
      ? webStorageAdapter.setItem(key, value)
      : secureStoreAdapter.setItem(key, value),
  removeItem: (key: string) =>
    Platform.OS === "web"
      ? webStorageAdapter.removeItem(key)
      : secureStoreAdapter.removeItem(key),
};

export function isSupabaseConfigured(): boolean {
  return Env.isSupabaseConfigured;
}

export function getSupabase(): SupabaseClient {
  if (!Env.isSupabaseConfigured) {
    throw new Error(
      "Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and " +
        "EXPO_PUBLIC_SUPABASE_ANON_KEY in .env, then restart with `npx expo start -c`.",
    );
  }
  if (!cached) {
    cached = createClient(Env.supabaseUrl, Env.supabaseAnonKey, {
      auth: {
        storage: platformAwareStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }
  return cached;
}