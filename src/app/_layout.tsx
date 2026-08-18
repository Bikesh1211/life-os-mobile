import "@/global.css";

import { useMemo } from "react";
import { View } from "react-native";
import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider,
} from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { getQueryClient } from "@/core/query/client";
import { CinematicBackground } from "@/core/theme/CinematicBackground";
import { ThemeBridge, useResolvedTheme } from "@/core/theme/runtime";

SplashScreen.preventAutoHideAsync();

/**
 * Everything below the theme.
 *
 * Split out of `RootLayout` because the bridge has to sit *above* whatever
 * reads it: React Navigation's theme, the status bar and the ground colour are
 * all resolved from the current room, and a component cannot read a provider it
 * is rendering.
 */
function ThemedShell() {
  const { tokens, scheme } = useResolvedTheme();
  const isDark = scheme === "dark";

  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: tokens.background,
        card: tokens.surface,
        text: tokens.textPrimary,
        border: tokens.border,
        primary: tokens.accent,
      },
    };
  }, [isDark, tokens]);

  return (
    <ThemeProvider value={navTheme}>
      <View style={{ flex: 1 }} className={isDark ? "dark" : undefined}>
        {/* Behind everything, and outside the navigator — a scene that
            re-mounted on every navigation would flicker on every navigation. */}
        <CinematicBackground />
        <Stack
          screenOptions={{
            headerShown: false,
            /* The scene shows through: an opaque screen background would paint
               over the room the moment the first route mounted. */
            contentStyle: { backgroundColor: "transparent" },
          }}
        >
          <Stack.Screen name="(app)" />
          <Stack.Screen name="(auth)" />
        </Stack>
        <StatusBar style={isDark ? "light" : "dark"} />
      </View>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const queryClient = useMemo(() => getQueryClient(), []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeBridge>
            <ThemedShell />
          </ThemeBridge>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
