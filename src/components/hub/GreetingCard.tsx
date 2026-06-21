import dayjs from "dayjs";
import { Flame } from "lucide-react-native";
import { useEffect, useMemo } from "react";
import { Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { useSession } from "@/core/auth/use-session";
import {
  GREETING_LINES,
  MOTIVATIONAL_LINES,
  getGreetingBucket,
} from "@/modules/hub/types";
import { useHabitSummary } from "@/modules/hub/queries";

import {
  HUB_RADIUS,
  HUB_SPACING,
  HUB_TYPOGRAPHY,
  useHubPalette,
} from "./theme";

type GreetingCardProps = {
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

export function GreetingCard({ delay = 0 }: GreetingCardProps) {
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

  const now = useMemo(() => new Date(), []);
  const bucket = useMemo(() => getGreetingBucket(now), [now]);
  const name = useMemo(() => deriveName(session), [session]);

  const greetingLine = GREETING_LINES[bucket];
  const motivation = MOTIVATIONAL_LINES[bucket];

  const today = dayjs(now);
  const dateLabel = today.format("dddd, MMMM D");
  const dateShort = today.format("ddd");
  const dateNum = today.format("D");

  const streak =
    habits.data && habits.data.currentStreak > 0
      ? habits.data.currentStreak
      : null;

  return (
    <Animated.View style={animatedStyle}>
      <View
        style={{
          paddingHorizontal: HUB_SPACING.lg,
          paddingVertical: HUB_SPACING.md,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: HUB_SPACING.lg,
          }}
        >
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={{
                ...HUB_TYPOGRAPHY.greeting,
                color: palette.textPrimary,
              }}
              numberOfLines={1}
            >
              {greetingLine}
              {name ? (
                <Text
                  style={{
                    ...HUB_TYPOGRAPHY.greeting,
                    color: palette.accent,
                  }}
                >
                  {`, ${name}`}
                </Text>
              ) : null}
              <Text style={{ fontSize: 22 }}> {"\u{1F44B}"}</Text>
            </Text>
            <Text
              style={{
                ...HUB_TYPOGRAPHY.body,
                color: palette.textSecondary,
                marginTop: 2,
              }}
              numberOfLines={1}
            >
              {motivation}
            </Text>
          </View>
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
              width: 56,
              height: 56,
              borderRadius: HUB_RADIUS.md,
              backgroundColor: palette.card,
              borderWidth: 1,
              borderColor: palette.cardBorder,
            }}
          >
            <Text
              style={{
                fontSize: 10,
                fontWeight: "700",
                color: palette.textMuted,
                letterSpacing: 0.6,
                textTransform: "uppercase",
                lineHeight: 12,
                includeFontPadding: false,
              }}
            >
              {dateShort}
            </Text>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "800",
                color: palette.textPrimary,
                lineHeight: 22,
                includeFontPadding: false,
              }}
            >
              {dateNum}
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: HUB_SPACING.sm,
            marginTop: HUB_SPACING.md,
            flexWrap: "wrap",
          }}
        >
          <Text
            style={{
              ...HUB_TYPOGRAPHY.caption,
              color: palette.textMuted,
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
                gap: 4,
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: HUB_RADIUS.pill,
                backgroundColor: palette.card,
                borderWidth: 1,
                borderColor: palette.cardBorder,
              }}
            >
              <Flame size={12} color={palette.streak} />
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 11,
                  fontWeight: "700",
                  color: palette.textPrimary,
                  includeFontPadding: false,
                  lineHeight: 14,
                }}
              >
                {streak}d streak
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Animated.View>
  );
}
