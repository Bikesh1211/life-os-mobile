import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "life-os:recent-routes";
const MAX_RECENTS = 6;

/**
 * The last handful of destinations opened from search, so the palette is useful
 * before a single character is typed.
 */
export function useRecentRoutes() {
  const [recents, setRecents] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (cancelled || !raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setRecents(parsed.filter((r): r is string => typeof r === "string"));
        }
      } catch {
        // An unreadable list just means no recents.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const remember = useCallback((route: string) => {
    setRecents((prev) => {
      const next = [route, ...prev.filter((r) => r !== route)].slice(
        0,
        MAX_RECENTS,
      );
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(
        () => undefined,
      );
      return next;
    });
  }, []);

  return { recents, remember };
}
