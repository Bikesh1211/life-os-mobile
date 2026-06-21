import dayjs from "dayjs";
import { History } from "lucide-react-native";
import { useEffect } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useRouter } from "expo-router";

import { STORY_SOURCE_META } from "@/modules/hub/types";
import { useStoryCards } from "@/modules/hub/queries";
import type { StoryCard } from "@/modules/timeline/types";

import {
  HUB_RADIUS,
  HUB_SPACING,
  HUB_TYPOGRAPHY,
  useHubPalette,
} from "./theme";

type LatestActivityListProps = {
  rangeDays?: number;
};

export function LatestActivityList({ rangeDays = 3 }: LatestActivityListProps) {
  const palette = useHubPalette();
  const router = useRouter();
  const query = useStoryCards(rangeDays);

  const opacity = useSharedValue(0);
  const y = useSharedValue(8);
  useEffect(() => {
    opacity.value = withDelay(520, withTiming(1, { duration: 320 }));
    y.value = withDelay(520, withTiming(0, { duration: 320 }));
  }, [opacity, y]);
  const fade = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: y.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          paddingHorizontal: HUB_SPACING.lg,
          paddingTop: HUB_SPACING.lg,
        },
        fade,
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingBottom: HUB_SPACING.sm,
        }}
      >
        <Text
          style={{
            ...HUB_TYPOGRAPHY.label,
            color: palette.textMuted,
            textTransform: "uppercase",
          }}
        >
          Latest Activity
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open full activity"
          onPress={() => router.navigate("/timeline?tab=story" as never)}
          hitSlop={6}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: palette.accent,
              includeFontPadding: false,
            }}
          >
            See all
          </Text>
        </Pressable>
      </View>

      <View
        style={{
          borderRadius: HUB_RADIUS.lg,
          backgroundColor: palette.card,
          borderWidth: 1,
          borderColor: palette.cardBorder,
          paddingVertical: HUB_SPACING.xs,
          overflow: "hidden",
        }}
      >
        {query.isLoading ? (
          <View
            style={{
              paddingVertical: HUB_SPACING.xl,
              alignItems: "center",
              justifyContent: "center",
              gap: HUB_SPACING.sm,
            }}
          >
            <ActivityIndicator size="small" color={palette.accent} />
            <Text
              style={{
                ...HUB_TYPOGRAPHY.caption,
                color: palette.textMuted,
              }}
            >
              Loading activity…
            </Text>
          </View>
        ) : query.cards.length === 0 ? (
          <EmptyState palette={palette} />
        ) : (
          query.cards.map((c, idx) => (
            <ActivityRow
              key={`${c.source}-${c.id}-${idx}`}
              card={c}
              palette={palette}
              isLast={idx === query.cards.length - 1}
          onPress={() => router.navigate("/timeline?tab=story" as never)}
            />
          ))
        )}
      </View>
    </Animated.View>
  );
}

type PaletteT = ReturnType<typeof useHubPalette>;

function EmptyState({ palette }: { palette: PaletteT }) {
  return (
    <View
      style={{
        paddingVertical: HUB_SPACING.lg,
        paddingHorizontal: HUB_SPACING.md,
        alignItems: "center",
        gap: HUB_SPACING.sm,
      }}
    >
      <History size={28} color={palette.textMuted} strokeWidth={1.5} />
      <Text
        style={{
          ...HUB_TYPOGRAPHY.bodyEmphasis,
          color: palette.textPrimary,
        }}
      >
        Nothing yet
      </Text>
      <Text
        style={{
          ...HUB_TYPOGRAPHY.caption,
          color: palette.textMuted,
          textAlign: "center",
        }}
      >
        Activity will appear here once you log journal, habits, or events.
      </Text>
    </View>
  );
}

function ActivityRow({
  card,
  palette,
  isLast,
  onPress,
}: {
  card: StoryCard;
  palette: PaletteT;
  isLast: boolean;
  onPress: () => void;
}) {
  const meta = STORY_SOURCE_META[card.source];
  const color = meta?.color ?? "#6b7280";
  const label = meta?.label ?? card.source;
  const rel = formatRelative(card.timestamp);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${card.title}, ${rel}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: HUB_SPACING.sm,
        paddingHorizontal: HUB_SPACING.md,
        paddingVertical: 10,
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: palette.divider,
        backgroundColor: pressed ? palette.divider : "transparent",
      })}
    >
      <View
        style={{
          width: 10,
          height: 10,
          borderRadius: 5,
          backgroundColor: color,
          marginLeft: 2,
        }}
      />
      <Text
        numberOfLines={1}
        style={{
          ...HUB_TYPOGRAPHY.bodyEmphasis,
          color: palette.textPrimary,
          flex: 1,
          minWidth: 0,
        }}
      >
        {card.title}
      </Text>
      <Text
        numberOfLines={1}
        style={{
          ...HUB_TYPOGRAPHY.caption,
          color: palette.textMuted,
        }}
      >
        {rel}
      </Text>
    </Pressable>
  );
}

function formatRelative(ts: string): string {
  const now = dayjs();
  const d = dayjs(ts);
  const diffMin = now.diff(d, "minute");
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m`;
  const diffH = now.diff(d, "hour");
  if (diffH < 24) return `${diffH}h`;
  const diffD = now.diff(d, "day");
  if (diffD === 1) return "yesterday";
  if (diffD < 7) return `${diffD}d`;
  return d.format("MMM D");
}
