import * as Haptics from "expo-haptics";
import {
  CircleDollarSign,
  FileText,
  Flame,
  ListTodo,
  NotebookPen,
  type LucideIcon,
} from "lucide-react-native";
import { useCallback, useEffect } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useRouter } from "expo-router";

import {
  HUB_RADIUS,
  HUB_SPACING,
  HUB_TYPOGRAPHY,
  useHubPalette,
} from "./theme";

type Action = {
  key: string;
  label: string;
  icon: LucideIcon;
  route: string;
  accent: string;
};

const ACTIONS: Action[] = [
  {
    key: "task",
    label: "Add Task",
    icon: ListTodo,
    route: "/tasks?focus=today&new=1",
    accent: "#3b82f6",
  },
  {
    key: "habit",
    label: "Add Habit",
    icon: Flame,
    route: "/habits?new=1",
    accent: "#f97316",
  },
  {
    key: "expense",
    label: "Log Expense",
    icon: CircleDollarSign,
    route: "/finance?new=1",
    accent: "#22c55e",
  },
  {
    key: "journal",
    label: "Journal",
    icon: NotebookPen,
    route: "/journal?new=1",
    accent: "#a855f7",
  },
  {
    key: "note",
    label: "Quick Note",
    icon: FileText,
    route: "/quick-note",
    accent: "#14b8a6",
  },
];

export function QuickActionsRow() {
  const palette = useHubPalette();
  const router = useRouter();

  return (
    <View style={{ paddingTop: HUB_SPACING.xs }}>
      <Text
        style={{
          ...HUB_TYPOGRAPHY.label,
          color: palette.textMuted,
          textTransform: "uppercase",
          paddingHorizontal: HUB_SPACING.lg,
          paddingBottom: HUB_SPACING.sm,
        }}
      >
        Quick Actions
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: HUB_SPACING.lg,
          gap: HUB_SPACING.sm,
        }}
      >
        {ACTIONS.map((a) => (
          <ActionButton
            key={a.key}
            action={a}
            palette={palette}
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.navigate(a.route as never);
            }}
          />
        ))}
      </ScrollView>
    </View>
  );
}

type PaletteT = ReturnType<typeof useHubPalette>;

function ActionButton({
  action,
  palette,
  onPress,
}: {
  action: Action;
  palette: PaletteT;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const handleIn = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability -- Reanimated shared value
    scale.value = withSpring(0.94, { stiffness: 320, damping: 18 });
  }, [scale]);
  const handleOut = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability -- Reanimated shared value
    scale.value = withSpring(1, { stiffness: 320, damping: 18 });
  }, [scale]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- Reanimated shared value
    opacity.value = withTiming(1, { duration: 240 });
  }, [opacity]);

  const Icon = action.icon;

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={action.label}
        onPress={onPress}
        onPressIn={handleIn}
        onPressOut={handleOut}
        style={{
          width: 92,
          borderRadius: HUB_RADIUS.lg,
          backgroundColor: palette.card,
          borderWidth: 1,
          borderColor: palette.cardBorder,
          paddingVertical: HUB_SPACING.md,
          paddingHorizontal: HUB_SPACING.sm,
          alignItems: "center",
          gap: HUB_SPACING.sm,
        }}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: HUB_RADIUS.md,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: `${action.accent}22`,
          }}
        >
          <Icon size={20} color={action.accent} strokeWidth={2.25} />
        </View>
        <Text
          numberOfLines={1}
          style={{
            fontSize: 12,
            fontWeight: "700",
            color: palette.textPrimary,
            textAlign: "center",
            includeFontPadding: false,
            lineHeight: 14,
          }}
        >
          {action.label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}
