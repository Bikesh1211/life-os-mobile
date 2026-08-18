import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * The single place the app is allowed to touch AsyncStorage.
 *
 * Everything is namespaced under `lifeos:` so a `clearNamespace()` during
 * sign-out cannot wipe unrelated keys (Supabase's own web fallback storage,
 * for instance), and every read is failure-tolerant: a corrupt or
 * half-written value degrades to `null` rather than throwing into a render.
 */

const NAMESPACE = "lifeos:";

function namespaced(key: string): string {
  return key.startsWith(NAMESPACE) ? key : `${NAMESPACE}${key}`;
}

export const storage = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(namespaced(key));
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(namespaced(key), JSON.stringify(value));
    } catch {
      // A full disk must not break a user action; the value is simply not cached.
    }
  },

  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(namespaced(key));
    } catch {
      // ignore
    }
  },

  /** Raw string access, for consumers that persist their own encoding. */
  async getString(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(namespaced(key));
    } catch {
      return null;
    }
  },

  async setString(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(namespaced(key), value);
    } catch {
      // ignore
    }
  },

  /** Removes every `lifeos:`-prefixed key. Used on sign-out. */
  async clearNamespace(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const ours = keys.filter((k) => k.startsWith(NAMESPACE));
      if (ours.length > 0) await AsyncStorage.multiRemove(ours);
    } catch {
      // ignore
    }
  },
};

export const StorageKeys = {
  queryCache: "query-cache",
  recentRoutes: "recent-routes",
  readerSettings: "reader-settings",
} as const;
