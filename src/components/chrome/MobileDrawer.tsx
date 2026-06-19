import { useEffect, type ReactNode } from "react";
import { Pressable, StyleSheet, useColorScheme, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { useAppShellStore } from "@/core/stores/app-shell-store";

const DRAWER_WIDTH = 320;
const SPRING_OPEN = { stiffness: 300, damping: 30, mass: 0.8 };
const NAV_BG_LIGHT = "rgba(255, 255, 255, 0.92)";
const NAV_BG_DARK = "rgba(10, 10, 15, 0.92)";
const DIVIDER_LIGHT = "rgba(0, 0, 0, 0.08)";
const DIVIDER_DARK = "rgba(255, 255, 255, 0.06)";

export function MobileDrawer({ children }: { children: ReactNode }) {
  const open = useAppShellStore((s) => s.drawerOpen);
  const closeDrawer = useAppShellStore((s) => s.closeDrawer);
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = open
      ? withSpring(1, SPRING_OPEN)
      : withTiming(0, { duration: 180 });
  }, [open, progress]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  const panelStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: (progress.value - 1) * DRAWER_WIDTH,
      },
    ],
  }));

  if (!open) {
    return null;
  }

  return (
    <View
      style={[StyleSheet.absoluteFill, { pointerEvents: "box-none" }]}
      accessibilityViewIsModal
    >
      <AnimatedPressable
        accessibilityLabel="Close navigation menu"
        onPress={closeDrawer}
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: "rgba(0,0,0,0.5)" },
          backdropStyle,
        ]}
      />
      <Animated.View
        accessibilityLabel="Navigation menu"
        style={[
          {
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: DRAWER_WIDTH,
            maxWidth: "80%",
            backgroundColor: isDark ? NAV_BG_DARK : NAV_BG_LIGHT,
            borderRightWidth: 1,
            borderRightColor: isDark ? DIVIDER_DARK : DIVIDER_LIGHT,
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
            shadowColor: "#000",
            shadowOffset: { width: 4, height: 0 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 16,
          },
          panelStyle,
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);