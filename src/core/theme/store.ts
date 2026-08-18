import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

import type { ThemeDepth, ThemeId } from "./types";

/**
 * How much of a context is applied.
 *
 *   full   the whole room. Its own ground, surfaces, ink, borders, accent and
 *          atmosphere, plus a band naming it — the treatment the reading room
 *          gets, given to every feature. The default, because it is the point.
 *   tint   the global movie theme keeps the palette; a context contributes only
 *          its accent and its texture.
 *   off    nothing at all.
 */
export type ContextMode = "full" | "tint" | "off";

/** How strongly the scene behind the interface is painted. */
export type BackgroundIntensity = "minimal" | "balanced" | "cinematic";

/**
 * Ambient effects: the drifting dust, and nothing else.
 *
 * Separate from intensity on purpose. Intensity is about how *present* the
 * environment is; this is about whether any of it moves. Someone can want a
 * fully cinematic room that holds perfectly still — motion sensitivity is not
 * the same preference as taste in decor.
 */
export type AmbientEffects = "subtle" | "off";

/**
 * Motion preference.
 *
 * `system` defers to the OS reduce-motion switch, which is the right default.
 * The explicit settings exist because that switch is a blunt, global instrument
 * — someone may want animation everywhere else and stillness here.
 */
export type MotionPreference = "system" | "full" | "reduced";

export interface ThemePrefs {
  themeId: ThemeId;
  depth: ThemeDepth;
  contextMode: ContextMode;
  intensity: BackgroundIntensity;
  ambient: AmbientEffects;
  motion: MotionPreference;
}

export const DEFAULT_PREFS: ThemePrefs = {
  themeId: "default",
  depth: "full",
  contextMode: "full",
  intensity: "balanced",
  ambient: "subtle",
  motion: "system",
};

/**
 * Somewhere to put a preference when there is nowhere to put a preference.
 *
 * The web build prerenders every route in Node, where AsyncStorage reaches for
 * `window.localStorage` and finds no window at all. A theme choice made during
 * a static render is meaningless anyway — nobody made it — so the honest answer
 * is to drop it rather than to crash the build over it.
 */
const NOWHERE: StateStorage = {
  getItem: async () => null,
  setItem: async () => undefined,
  removeItem: async () => undefined,
};

const DISK = typeof window === "undefined" ? NOWHERE : AsyncStorage;

interface ThemeStore extends ThemePrefs {
  /** False until the persisted preferences have been read back from disk. */
  hydrated: boolean;
  setTheme: (id: ThemeId) => void;
  setDepth: (depth: ThemeDepth) => void;
  setContextMode: (mode: ContextMode) => void;
  setIntensity: (intensity: BackgroundIntensity) => void;
  setAmbient: (ambient: AmbientEffects) => void;
  setMotion: (motion: MotionPreference) => void;
}

/**
 * The preferences, and nothing else.
 *
 * Deliberately not the resolved palette. What theme you picked is a stored
 * fact; what colour a card is on this screen is a function of that fact, the
 * route and the system scheme — and computing it here would mean the store had
 * to know about routing. `resolve.ts` owns that, and this owns six values.
 *
 * Persisted to AsyncStorage, which is already this app's disk: the query cache
 * uses it too, so a theme choice costs no new dependency and survives a cold
 * start the same way the data does.
 */
export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFS,
      hydrated: false,
      setTheme: (themeId) => set({ themeId }),
      setDepth: (depth) => set({ depth }),
      setContextMode: (contextMode) => set({ contextMode }),
      setIntensity: (intensity) => set({ intensity }),
      setAmbient: (ambient) => set({ ambient }),
      setMotion: (motion) => set({ motion }),
    }),
    {
      name: "lifeos-theme",
      storage: createJSONStorage(() => DISK),
      partialize: ({ themeId, depth, contextMode, intensity, ambient, motion }) => ({
        themeId,
        depth,
        contextMode,
        intensity,
        ambient,
        motion,
      }),
      onRehydrateStorage: () => (state) => {
        /* Marked on the store rather than tracked by a caller: the first paint
           happens before the read resolves, and a screen that wants to avoid
           flashing the default theme needs to be able to ask. */
        useThemeStore.setState({ hydrated: true });
        void state;
      },
    },
  ),
);
