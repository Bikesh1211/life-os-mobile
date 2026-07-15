import dayjs from "dayjs";
import { CalendarDays } from "lucide-react-native";
import { useEffect } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useRouter } from "expo-router";

import { useUpcomingEvents } from "@/modules/hub/queries";

import {
  HUB_RADIUS,
  HUB_SPACING,
  HUB_TYPOGRAPHY,
  useHubPalette,
} from "./theme";

type CalendarWidgetProps = {
  delay?: number;
};

export function CalendarWidget({ delay = 560 }: CalendarWidgetProps) {
  const palette = useHubPalette();
  const router = useRouter();
  const query = useUpcomingEvents(5);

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

  const today = dayjs();
  const events = query.data ?? [];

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
              backgroundColor: `${palette.info}22`,
            }}
          >
            <CalendarDays
              size={16}
              color={palette.info}
              strokeWidth={2.5}
            />
          </View>
          <View>
            <Text
              style={{
                ...HUB_TYPOGRAPHY.headline,
                color: palette.textPrimary,
              }}
            >
              {today.format("dddd")}
            </Text>
            <Text
              style={{
                ...HUB_TYPOGRAPHY.caption,
                color: palette.textMuted,
              }}
            >
              {today.format("MMMM D, YYYY")}
            </Text>
          </View>
        </View>

        {query.isLoading ? (
          <ActivityIndicator size="small" color={palette.accent} />
        ) : events.length > 0 ? (
          <View style={{ gap: HUB_SPACING.sm }}>
            {events.slice(0, 3).map((event) => (
              <Pressable
                key={event.id}
                onPress={() =>
                  router.navigate(`/timeline/${event.id}` as never)
                }
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  gap: HUB_SPACING.sm,
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: palette.accent,
                  }}
                />
                <Text
                  numberOfLines={1}
                  style={{
                    ...HUB_TYPOGRAPHY.body,
                    color: palette.textPrimary,
                    flex: 1,
                    minWidth: 0,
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
                  {dayjs(event.eventDate).format("MMM D")}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <Text
            style={{
              ...HUB_TYPOGRAPHY.body,
              color: palette.textMuted,
            }}
          >
            No upcoming events
          </Text>
        )}
      </View>
    </Animated.View>
  );
}
