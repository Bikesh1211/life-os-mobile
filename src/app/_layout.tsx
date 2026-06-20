import "@/global.css";

import { useMemo } from "react";
import { useColorScheme, View } from "react-native";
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

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const queryClient = useMemo(() => getQueryClient(), []);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#ffffff";

  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: bg,
        card: bg,
        text: isDark ? "#ffffff" : "#111827",
        border: isDark ? "rgba(255,255,255,0.05)" : "#e5e7eb",
      },
    };
  }, [isDark, bg]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider value={navTheme}>
            <View
              style={{
                flex: 1,
                backgroundColor: bg,
              }}
              className={isDark ? "dark" : undefined}
            >
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(app)" />
                <Stack.Screen name="(auth)" />
              </Stack>
              <StatusBar style={isDark ? "light" : "dark"} />
            </View>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}