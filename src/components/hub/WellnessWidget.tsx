import { Heart, ArrowRight } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useRouter } from "expo-router";

import {
  HUB_RADIUS,
  HUB_SPACING,
  HUB_TYPOGRAPHY,
  useHubPalette,
} from "./theme";

type WellnessWidgetProps = {
  delay?: number;
};

export function WellnessWidget({ delay = 920 }: WellnessWidgetProps) {
  const palette = useHubPalette();
  const router = useRouter();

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

  return (
    <Animated.View
      style={[
        {
          marginHorizontal: HUB_SPACING.lg,
          borderRadius: HUB_RADIUS.lg,
          backgroundColor: palette.card,
          borderWidth: 1,
          borderColor: palette.cardBorder,
          padding: HUB_SPACING.lg,
        },
        fade,
      ]}
    >
      <View style={{ gap: HUB_SPACING.md }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: HUB_SPACING.sm,
          }}
        >
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: HUB_RADIUS.sm,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: `${palette.danger}22`,
            }}
          >
            <Heart size={16} color={palette.danger} strokeWidth={2.5} />
          </View>
          <Text
            style={{
              ...HUB_TYPOGRAPHY.headline,
              color: palette.textPrimary,
            }}
          >
            Wellness
          </Text>
        </View>

        <View style={{ gap: HUB_SPACING.xs }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{
                ...HUB_TYPOGRAPHY.label,
                color: palette.textMuted,
                textTransform: "uppercase",
              }}
            >
              Overall
            </Text>
            <Text
              style={{
                ...HUB_TYPOGRAPHY.bodyEmphasis,
                color: palette.textMuted,
              }}
            >
              —
            </Text>
          </View>
          <View
            style={{
              height: 6,
              borderRadius: HUB_RADIUS.pill,
              overflow: "hidden",
              backgroundColor: palette.divider,
            }}
          >
            <View
              style={{
                height: "100%",
                width: "0%",
                borderRadius: HUB_RADIUS.pill,
                backgroundColor: palette.danger,
              }}
            />
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate("/health" as never)}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: palette.accent,
            }}
          >
            Check in
          </Text>
          <ArrowRight size={12} color={palette.accent} strokeWidth={2.5} />
        </Pressable>
      </View>
    </Animated.View>
  );
}
