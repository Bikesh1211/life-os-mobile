import { useEffect } from "react";
import { ActivityIndicator, Text, useColorScheme, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useOfflineSync } from "@/core/offline/use-offline-sync";

/**
 * A one-line strip under the nav bar. It appears only when there is something
 * true to say — offline, replaying queued work, or just finished — and
 * collapses to zero height the rest of the time so it never costs layout on a
 * healthy connection.
 */
export function OfflineBanner() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { isOnline, pendingMutations, isSyncing, justSynced } = useOfflineSync();

  const message = !isOnline
    ? pendingMutations > 0
      ? `Offline · ${pendingMutations} change${pendingMutations === 1 ? "" : "s"} will sync`
      : "You're offline · showing saved data"
    : isSyncing
      ? pendingMutations > 0
        ? `Syncing ${pendingMutations} change${pendingMutations === 1 ? "" : "s"}…`
        : "Syncing…"
      : justSynced
        ? "Back online · synced"
        : null;

  const visible = message !== null;

  const height = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    height.value = withTiming(visible ? 28 : 0, { duration: 180 });
    opacity.value = withTiming(visible ? 1 : 0, { duration: 180 });
  }, [visible, height, opacity]);

  const style = useAnimatedStyle(() => ({
    height: height.value,
    opacity: opacity.value,
  }));

  const tone = !isOnline
    ? { bg: isDark ? "rgba(245,158,11,0.16)" : "#fef3c7", fg: isDark ? "#fcd34d" : "#92400e" }
    : justSynced
      ? { bg: isDark ? "rgba(34,197,94,0.16)" : "#dcfce7", fg: isDark ? "#4ade80" : "#166534" }
      : { bg: isDark ? "rgba(59,130,246,0.16)" : "#dbeafe", fg: isDark ? "#60a5fa" : "#1e40af" };

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={[
        {
          overflow: "hidden",
          backgroundColor: tone.bg,
          justifyContent: "center",
        },
        style,
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          paddingHorizontal: 16,
        }}
      >
        {isSyncing ? <ActivityIndicator size="small" color={tone.fg} /> : null}
        <Text
          numberOfLines={1}
          style={{ fontSize: 12, fontWeight: "600", color: tone.fg }}
        >
          {message ?? ""}
        </Text>
      </View>
    </Animated.View>
  );
}
