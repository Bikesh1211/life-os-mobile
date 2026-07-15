import { FileText, ArrowRight } from "lucide-react-native";
import { useEffect } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useRouter } from "expo-router";

import { useNoteStats } from "@/modules/hub/queries";

import {
  HUB_RADIUS,
  HUB_SPACING,
  HUB_TYPOGRAPHY,
  useHubPalette,
} from "./theme";

type NotesWidgetProps = {
  delay?: number;
};

export function NotesWidget({ delay = 800 }: NotesWidgetProps) {
  const palette = useHubPalette();
  const router = useRouter();
  const query = useNoteStats();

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
              backgroundColor: `${palette.success}22`,
            }}
          >
            <FileText size={16} color={palette.success} strokeWidth={2.5} />
          </View>
          <View>
            <Text
              style={{
                ...HUB_TYPOGRAPHY.headline,
                color: palette.textPrimary,
              }}
            >
              Notes
            </Text>
            {query.data ? (
              <Text
                style={{
                  ...HUB_TYPOGRAPHY.caption,
                  color: palette.textMuted,
                }}
              >
                {query.data.totalNotes} total
              </Text>
            ) : null}
          </View>
          {query.isLoading ? (
            <ActivityIndicator size="small" color={palette.accent} />
          ) : null}
        </View>

        {query.isLoading ? null : query.data &&
          query.data.recentNotes.length > 0 ? (
          <View style={{ gap: HUB_SPACING.xs }}>
            {query.data.recentNotes.map((note) => (
              <Pressable
                key={note.id}
                onPress={() => router.navigate(`/notes/${note.id}` as never)}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    ...HUB_TYPOGRAPHY.body,
                    color: palette.textSecondary,
                  }}
                >
                  {note.title || "Untitled"}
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
            No notes yet
          </Text>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate("/notes" as never)}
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
            View all
          </Text>
          <ArrowRight size={12} color={palette.accent} strokeWidth={2.5} />
        </Pressable>
      </View>
    </Animated.View>
  );
}
