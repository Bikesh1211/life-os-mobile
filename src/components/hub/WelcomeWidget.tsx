import dayjs from "dayjs";
import { Flame, Sparkles } from "lucide-react-native";
import { useEffect, useMemo } from "react";
import { Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { useSession } from "@/core/auth/use-session";
import { useHabitSummary } from "@/modules/hub/queries";
import { QUOTES, getGreetingBucket } from "@/modules/hub/types";

import {
  HUB_RADIUS,
  HUB_SPACING,
  useHubPalette,
} from "./theme";

type WelcomeWidgetProps = {
  delay?: number;
};

function deriveName(
  session: ReturnType<typeof useSession>["session"],
): string | null {
  const meta = (session?.user?.user_metadata ?? {}) as Record<string, unknown>;
  if (typeof meta.full_name === "string" && meta.full_name.trim().length > 0) {
    return meta.full_name.split(/\s+/)[0];
  }
  if (typeof meta.name === "string" && meta.name.trim().length > 0) {
    return meta.name.split(/\s+/)[0];
  }
  if (session?.user?.email) {
    const local = session.user.email.split("@")[0];
    if (local && local.length > 0) return local;
  }
  return null;
}

function getGreeting(): string {
  const bucket = getGreetingBucket();
  if (bucket === "morning") return "Good morning";
  if (bucket === "afternoon") return "Good afternoon";
  return "Good evening";
}

function getDailyQuote(): string {
  const dayNum = dayjs().diff(dayjs().startOf("year"), "day");
  return QUOTES[Math.abs(dayNum) % QUOTES.length];
}

export function WelcomeWidget({ delay = 0 }: WelcomeWidgetProps) {
  const palette = useHubPalette();
  const { session } = useSession();
  const habits = useHabitSummary();
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(8);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 320 }));
    translateY.value = withDelay(delay, withTiming(0, { duration: 320 }));
  }, [delay, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const name = useMemo(() => deriveName(session), [session]);
  const greeting = getGreeting();
  const quote = getDailyQuote();

  const today = dayjs();
  const dateLabel = today.format("dddd, MMMM D");

  const streak =
    habits.data && habits.data.currentStreak > 0
      ? habits.data.currentStreak
      : null;

  return (
    <Animated.View style={animatedStyle}>
      <View
        style={{
          marginHorizontal: HUB_SPACING.lg,
          borderRadius: HUB_RADIUS.lg,
          backgroundColor: palette.accentStrong,
          padding: HUB_SPACING.lg,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            top: -60,
            right: -40,
            width: 160,
            height: 160,
            borderRadius: 80,
            backgroundColor: "rgba(255,255,255,0.08)",
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: -50,
            left: -30,
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: "rgba(255,255,255,0.06)",
          }}
        />
        <View style={{ gap: HUB_SPACING.xs }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: HUB_SPACING.sm,
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: "600",
                color: "rgba(255,255,255,0.85)",
              }}
            >
              {greeting}
              {name ? `, ${name}` : ""}
            </Text>
            <Text style={{ fontSize: 14 }}>{"\u{2728}"}</Text>
          </View>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "700",
              color: "#ffffff",
              lineHeight: 26,
              letterSpacing: -0.3,
            }}
          >
            {quote}
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: HUB_SPACING.sm,
              marginTop: 4,
            }}
          >
            <Sparkles size={12} color="rgba(255,255,255,0.6)" />
            <Text
              style={{
                fontSize: 12,
                color: "rgba(255,255,255,0.7)",
              }}
              numberOfLines={1}
            >
              {dateLabel}
            </Text>
            {streak !== null ? (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 3,
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                  borderRadius: HUB_RADIUS.pill,
                  backgroundColor: "rgba(255,255,255,0.15)",
                }}
              >
                <Flame size={10} color="#fbbf24" />
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "700",
                    color: "#ffffff",
                    includeFontPadding: false,
                  }}
                >
                  {streak}d
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </Animated.View>
  );
}
