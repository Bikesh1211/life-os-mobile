import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/**
 * Secure counterpart to `storage` for anything that must not sit in plain
 * AsyncStorage — tokens, session material, credentials.
 *
 * SecureStore has a hard ~2KB per-value limit on iOS, so values are
 * transparently chunked. On web SecureStore does not exist at all and we fall
 * back to localStorage, which is what the Supabase client already does.
 */

const CHUNK_SIZE = 1800;

const countKey = (key: string) => `${key}.chunks`;
const chunkKey = (key: string, i: number) => `${key}.chunk.${i}`;

const isWeb = Platform.OS === "web";

async function nativeRemove(key: string): Promise<void> {
  const countStr = await SecureStore.getItemAsync(countKey(key)).catch(
    () => null,
  );
  if (countStr !== null) {
    const count = Number.parseInt(countStr, 10);
    if (Number.isFinite(count)) {
      for (let i = 0; i < count; i += 1) {
        await SecureStore.deleteItemAsync(chunkKey(key, i)).catch(
          () => undefined,
        );
      }
    }
  }
  await SecureStore.deleteItemAsync(countKey(key)).catch(() => undefined);
  await SecureStore.deleteItemAsync(key).catch(() => undefined);
}

async function nativeGet(key: string): Promise<string | null> {
  const countStr = await SecureStore.getItemAsync(countKey(key)).catch(
    () => null,
  );
  if (countStr === null) return SecureStore.getItemAsync(key).catch(() => null);

  const count = Number.parseInt(countStr, 10);
  if (!Number.isFinite(count) || count <= 0) return null;

  const parts: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const part = await SecureStore.getItemAsync(chunkKey(key, i)).catch(
      () => null,
    );
    if (part === null) return null; // a missing chunk means the whole value is unusable
    parts.push(part);
  }
  return parts.join("");
}

async function nativeSet(key: string, value: string): Promise<void> {
  await nativeRemove(key);
  if (value.length <= CHUNK_SIZE) {
    await SecureStore.setItemAsync(key, value);
    return;
  }
  const chunks: string[] = [];
  for (let i = 0; i < value.length; i += CHUNK_SIZE) {
    chunks.push(value.slice(i, i + CHUNK_SIZE));
  }
  await SecureStore.setItemAsync(countKey(key), String(chunks.length));
  for (let i = 0; i < chunks.length; i += 1) {
    await SecureStore.setItemAsync(chunkKey(key, i), chunks[i]);
  }
}

export const secureStorage = {
  getItem: async (key: string): Promise<string | null> => {
    if (isWeb) {
      if (typeof window === "undefined") return null;
      return window.localStorage.getItem(key);
    }
    return nativeGet(key);
  },

  setItem: async (key: string, value: string): Promise<void> => {
    if (isWeb) {
      if (typeof window === "undefined") return;
      window.localStorage.setItem(key, value);
      return;
    }
    await nativeSet(key, value);
  },

  removeItem: async (key: string): Promise<void> => {
    if (isWeb) {
      if (typeof window === "undefined") return;
      window.localStorage.removeItem(key);
      return;
    }
    await nativeRemove(key);
  },
};
