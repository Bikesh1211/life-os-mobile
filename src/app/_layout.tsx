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
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { QueryProvider } from "@/core/query/QueryProvider";

SplashScreen.preventAutoHideAsync().catch(() => undefined);

// setOptions is only supported in development builds — calling it in Expo Go
// logs a warning, so guard it.
try {
  SplashScreen.setOptions({ duration: 250, fade: true });
} catch {
  // Expo Go: ignore, splash options come from app.json plugin config.
}

export default function RootLayout() {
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
        <QueryProvider>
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
        </QueryProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}