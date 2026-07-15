import { ChartBarIncreasing, Flame, ArrowRight } from "lucide-react-native";
import { useEffect } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useRouter } from "expo-router";

import { useHabitSummary } from "@/modules/hub/queries";

import {
  HUB_RADIUS,
  HUB_SPACING,
  HUB_TYPOGRAPHY,
  useHubPalette,
} from "./theme";

type WeeklyChartWidgetProps = {
  delay?: number;
};

export function WeeklyChartWidget({ delay = 680 }: WeeklyChartWidgetProps) {
  const palette = useHubPalette();
  const router = useRouter();
  const query = useHabitSummary();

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

  const data = query.data;
  const completionRatio =
    data && data.totalHabits > 0 ? data.completedToday / data.totalHabits : 0;

  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(
      delay + 120,
      withTiming(completionRatio, {
        duration: 800,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [completionRatio, delay, progress]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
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
            justifyContent: "space-between",
          }}
        >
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
                backgroundColor: `${palette.accent}22`,
              }}
            >
              <ChartBarIncreasing
                size={16}
                color={palette.accent}
                strokeWidth={2.5}
              />
            </View>
            <Text
              style={{
                ...HUB_TYPOGRAPHY.label,
                color: palette.textMuted,
                textTransform: "uppercase",
              }}
            >
              Habits
            </Text>
          </View>
          {query.isLoading ? (
            <ActivityIndicator size="small" color={palette.accent} />
          ) : null}
        </View>

        {query.isLoading ? null : data ? (
          <>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: HUB_SPACING.lg,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: HUB_SPACING.sm,
                }}
              >
                <Flame size={18} color={palette.streak} />
                <View>
                  <Text
                    style={{
                      ...HUB_TYPOGRAPHY.stat,
                      color: palette.textPrimary,
                    }}
                  >
                    {data.currentStreak}
                  </Text>
                  <Text
                    style={{
                      ...HUB_TYPOGRAPHY.caption,
                      color: palette.textMuted,
                    }}
                  >
                    day streak
                  </Text>
                </View>
              </View>
              <View
                style={{
                  width: 1,
                  height: 32,
                  backgroundColor: palette.divider,
                }}
              />
              <View>
                <Text
                  style={{
                    ...HUB_TYPOGRAPHY.stat,
                    color: palette.textPrimary,
                  }}
                >
                  {data.totalHabits}
                </Text>
                <Text
                  style={{
                    ...HUB_TYPOGRAPHY.caption,
                    color: palette.textMuted,
                  }}
                >
                  total habits
                </Text>
              </View>
              <View
                style={{
                  width: 1,
                  height: 32,
                  backgroundColor: palette.divider,
                }}
              />
              <View>
                <Text
                  style={{
                    ...HUB_TYPOGRAPHY.stat,
                    color: palette.textPrimary,
                  }}
                >
                  {data.longestStreak}
                </Text>
                <Text
                  style={{
                    ...HUB_TYPOGRAPHY.caption,
                    color: palette.textMuted,
                  }}
                >
                  best streak
                </Text>
              </View>
            </View>

            <View style={{ gap: 4 }}>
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
                  Today
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    color: palette.textPrimary,
                  }}
                >
                  {Math.round(completionRatio * 100)}%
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
                <Animated.View
                  style={[
                    {
                      height: "100%",
                      borderRadius: HUB_RADIUS.pill,
                      backgroundColor: palette.accent,
                    },
                    progressStyle,
                  ]}
                />
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.navigate("/habits" as never)}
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
                View all habits
              </Text>
              <ArrowRight size={12} color={palette.accent} strokeWidth={2.5} />
            </Pressable>
          </>
        ) : null}
      </View>
    </Animated.View>
  );
}
