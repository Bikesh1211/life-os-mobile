import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useColorScheme as useSystemColorScheme } from "react-native";
import { usePathname } from "expo-router";

import { resolveTheme, DEFAULT_DARK, type ResolvedTheme } from "./resolve";
import { useThemeStore } from "./store";
import type { ThemeScheme, ThemeTokens } from "./types";

/**
 * The bridge.
 *
 * The web repaints an entire application by redefining a handful of CSS custom
 * properties, because every call site was already asking a variable what colour
 * it is. React Native has no such indirection — a style wants a literal — so
 * this is the equivalent, built out of the two things RN does give us.
 *
 *   `P`      a module-level palette object every screen reads at *render* time,
 *            which is the late binding a CSS variable has for free.
 *   the hook the screens all call `useColorScheme()`, so pointing that at this
 *            provider means a theme change re-renders every one of them, and
 *            each re-render reads the fresh `P`.
 *
 * Together those two are why no screen needed a provider prop, a context read
 * or a rewrite of its styles: the literals became token lookups and the hook
 * they already called started telling the truth.
 */

/**
 * The live palette.
 *
 * Mutated in place rather than replaced so a screen can capture `P` in a
 * closure — a `StyleSheet.create` at module scope, a callback held across
 * renders — and still be reading the current room. Replacing the object would
 * leave those references pointing at whichever theme happened to be active when
 * the module first loaded.
 */
export const P: ThemeTokens & { isDark: boolean } = {
  ...DEFAULT_DARK,
  isDark: true,
};

function publish(tokens: ThemeTokens, scheme: ThemeScheme) {
  Object.assign(P, tokens, { isDark: scheme === "dark" });
}

const ThemeContext = createContext<ResolvedTheme | null>(null);

/**
 * Resolves the theme for the current route and publishes it.
 *
 * The assignment happens in the render body, not in an effect: children render
 * after their parent and before any effect runs, so an effect would leave the
 * first frame of every navigation painted in the *previous* room's colours.
 */
export function ThemeBridge({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const system = useSystemColorScheme();
  const themeId = useThemeStore((s) => s.themeId);
  const contextMode = useThemeStore((s) => s.contextMode);

  const resolved = useMemo(
    () =>
      resolveTheme({
        pathname,
        themeId,
        contextMode,
        systemScheme: system === "dark" ? "dark" : "light",
      }),
    [pathname, themeId, contextMode, system],
  );

  publish(resolved.tokens, resolved.scheme);

  return <ThemeContext.Provider value={resolved}>{children}</ThemeContext.Provider>;
}

/**
 * Everything about the current room: its tokens, its scheme, its atmosphere,
 * and which context it is — for the band, the scene and the settings preview.
 */
export function useResolvedTheme(): ResolvedTheme {
  const value = useContext(ThemeContext);
  if (value) return value;
  /* Outside the provider — a preview rendered in isolation, or a test. The
     application's own dark palette is a truthful answer and not a crash. */
  return {
    scheme: "dark",
    tokens: DEFAULT_DARK,
    atmosphere: { family: "deep", light: DEFAULT_DARK.accent, fill: DEFAULT_DARK.accent, edge: DEFAULT_DARK.accent, grain: 0.014 },
    contextIsRoom: false,
  };
}

/**
 * The scheme the *theme* is in, which is not always the one the OS is in.
 *
 * A drop-in replacement for React Native's hook of the same name, and the
 * reason the existing screens follow a movie theme without being rewritten:
 * picking Dune makes this return "light" on a phone in dark mode, because Dune
 * is a lit room and every `isDark ?` branch in the app should agree with it.
 */
export function useColorScheme(): ThemeScheme {
  return useResolvedTheme().scheme;
}

/** The resolved tokens on their own, for screens that only want colours. */
export function useThemeTokens(): ThemeTokens {
  return useResolvedTheme().tokens;
}

/**
 * Subscribes a screen to the theme without asking it for a value.
 *
 * For the screens that read their colours from `P` and never branch on light
 * versus dark. `P` is a plain object, so nothing about touching it tells React
 * that this component should paint again — this call is what does, and it is
 * named for that job rather than dressed up as a value nobody uses.
 */
export function useThemePaint(): void {
  useResolvedTheme();
}
