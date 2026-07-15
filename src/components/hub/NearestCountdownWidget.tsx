import dayjs from "dayjs";
import { Timer, ArrowRight } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useRouter } from "expo-router";

import { useNearestCountdown } from "@/modules/hub/queries";

import {
  HUB_RADIUS,
  HUB_SPACING,
  HUB_TYPOGRAPHY,
  useHubPalette,
} from "./theme";

type NearestCountdownWidgetProps = {
  delay?: number;
};

export function NearestCountdownWidget({
  delay = 0,
}: NearestCountdownWidgetProps) {
  const palette = useHubPalette();
  const router = useRouter();
  const query = useNearestCountdown();
  const event = query.data;

  const opacity = useSharedValue(0);
  const y = useSharedValue(8);
  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 320 }));
    y.value = withDelay(delay, withTiming(0, { duration: 320 }));
  }, [delay, opacity, y]);
  const fade = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: y.value }],
  }));

  if (query.isLoading) return null;
  if (!event) return null;

  const target = dayjs(event.targetDate ?? event.eventDate);
  const diff = Math.max(0, target.diff(dayjs(), "second"));
  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);

  return (
    <Animated.View
      style={[
        {
          marginHorizontal: HUB_SPACING.lg,
          borderRadius: HUB_RADIUS.lg,
          backgroundColor: palette.card,
          borderWidth: 1,
          borderColor: palette.cardBorder,
          padding: HUB_SPACING.md,
        },
        fade,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Upcoming: ${event.title}`}
        onPress={() => router.navigate(`/countdown/${event.id}` as never)}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: HUB_SPACING.sm,
          opacity: pressed ? 0.92 : 1,
        })}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: HUB_RADIUS.md,
            backgroundColor: `${palette.accent}22`,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Timer size={18} color={palette.accent} strokeWidth={2.25} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            style={{
              ...HUB_TYPOGRAPHY.label,
              color: palette.textMuted,
              textTransform: "uppercase",
            }}
          >
            Up Next
          </Text>
          <Text
            numberOfLines={1}
            style={{
              ...HUB_TYPOGRAPHY.bodyEmphasis,
              color: palette.textPrimary,
            }}
          >
            {event.title}
          </Text>
          <Text
            style={{
              ...HUB_TYPOGRAPHY.caption,
              color: palette.textMuted,
            }}
          >
            {days}d {hours}h remaining
          </Text>
        </View>
        <ArrowRight size={16} color={palette.textMuted} strokeWidth={2} />
      </Pressable>
    </Animated.View>
  );
}
