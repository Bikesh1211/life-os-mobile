import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  DEFAULT_READER_SETTINGS,
  READER_FONTS,
  READER_STORAGE_KEYS,
  READER_THEMES,
  type ReaderSettings,
  type ReaderTheme,
} from "../reader";

function parseStored(
  key: keyof ReaderSettings,
  raw: string | null,
): Partial<ReaderSettings> {
  if (raw === null) return {};
  switch (key) {
    case "theme":
      return raw in READER_THEMES ? { theme: raw as ReaderTheme } : {};
    case "fontId":
      return READER_FONTS.some((f) => f.id === raw) ? { fontId: raw } : {};
    case "sortOrder":
      return raw === "asc" || raw === "desc" ? { sortOrder: raw } : {};
    default: {
      const value = Number(raw);
      return Number.isFinite(value) ? { [key]: value } : {};
    }
  }
}

/**
 * Reader preferences, persisted the way the web reader persists them so the
 * chosen theme and type survive closing the book.
 */
export function useReaderSettings() {
  const [settings, setSettings] = useState<ReaderSettings>(
    DEFAULT_READER_SETTINGS,
  );
  const [hydrated, setHydrated] = useState(false);
  // Writes are skipped until hydration lands, otherwise the defaults would
  // overwrite what was stored before the read resolves.
  const hydratedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const keys = Object.keys(READER_STORAGE_KEYS) as (keyof ReaderSettings)[];

    void (async () => {
      let restored: Partial<ReaderSettings> = {};
      try {
        const pairs = await AsyncStorage.multiGet(
          keys.map((k) => READER_STORAGE_KEYS[k]),
        );
        pairs.forEach(([, raw], index) => {
          restored = { ...restored, ...parseStored(keys[index], raw) };
        });
      } catch {
        // Fall back to defaults if storage is unavailable.
      }
      if (cancelled) return;
      setSettings((prev) => ({ ...prev, ...restored }));
      hydratedRef.current = true;
      setHydrated(true);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const update = useCallback(<K extends keyof ReaderSettings>(
    key: K,
    value: ReaderSettings[K],
  ) => {
    setSettings((prev) => (prev[key] === value ? prev : { ...prev, [key]: value }));
    if (!hydratedRef.current) return;
    AsyncStorage.setItem(READER_STORAGE_KEYS[key], String(value)).catch(
      () => undefined,
    );
  }, []);

  return { settings, update, hydrated };
}
