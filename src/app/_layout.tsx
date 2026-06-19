import "@/global.css";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { BottomNav } from "@/components/chrome/BottomNav";
import { DrawerContent } from "@/components/chrome/DrawerContent";
import { MobileDrawer } from "@/components/chrome/MobileDrawer";

export default function RootLayout() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#ffffff";

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <View
          style={{
            flex: 1,
            backgroundColor: bg,
          }}
          className={isDark ? "dark" : undefined}
        >
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="finance" />
            <Stack.Screen name="quick-note" />
            <Stack.Screen name="timeline" />
          </Stack>
          <BottomNav />
          <MobileDrawer>
            <DrawerContent />
          </MobileDrawer>
          <StatusBar style={isDark ? "light" : "dark"} />
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}