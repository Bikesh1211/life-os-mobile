import dayjs from "dayjs";
import { CalendarClock } from "lucide-react-native";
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

type ActivityWidgetProps = {
  delay?: number;
};

const IMPORTANCE_DOT: Record<string, string> = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#3b82f6",
  low: "#9ca3af",
};

export function ActivityWidget({ delay = 1040 }: ActivityWidgetProps) {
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
              backgroundColor: `${palette.accent}22`,
            }}
          >
            <CalendarClock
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
            Upcoming Timeline
          </Text>
        </View>

        {query.isLoading ? (
          <ActivityIndicator size="small" color={palette.accent} />
        ) : events.length > 0 ? (
          <View style={{ gap: HUB_SPACING.sm }}>
            {events.slice(0, 4).map((event) => {
              const dotColor =
                IMPORTANCE_DOT[event.importance] ?? palette.textMuted;
              return (
                <Pressable
                  key={event.id}
                  onPress={() =>
                    router.navigate(`/timeline/${event.id}` as never)
                  }
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    gap: HUB_SPACING.sm,
                    opacity: pressed ? 0.8 : 1,
                  })}
                >
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: dotColor,
                      marginTop: 5,
                    }}
                  />
                  <View style={{ flex: 1, minWidth: 0 }}>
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
                      {dayjs(event.eventDate).format("MMM D, YYYY")}
                      {event.startTime ? ` \u00B7 ${event.startTime}` : ""}
                    </Text>
                  </View>
                  <View
                    style={{
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      borderRadius: HUB_RADIUS.sm,
                      backgroundColor: palette.divider,
                      alignSelf: "flex-start",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: "700",
                        color: palette.textMuted,
                        textTransform: "capitalize",
                        includeFontPadding: false,
                      }}
                    >
                      {event.category}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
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
