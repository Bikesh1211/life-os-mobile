import dayjs from "dayjs";
import {
  Coins,
  Flame,
  ListTodo,
  Target,
  type LucideIcon,
} from "lucide-react-native";
import { useEffect, useMemo } from "react";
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

import {
  useFinanceOverview,
  useHabitSummary,
  useOpenGoals,
  useTaskSummary,
} from "@/modules/hub/queries";
import { formatCurrency } from "@/modules/finance/format";

import {
  HUB_RADIUS,
  HUB_SPACING,
  HUB_TYPOGRAPHY,
  useHubPalette,
} from "./theme";

type CardSpec = {
  key: string;
  label: string;
  route: string;
  icon: LucideIcon;
  accent: string;
  delay: number;
};

const CARDS: CardSpec[] = [
  {
    key: "tasks",
    label: "Tasks",
    route: "/tasks",
    icon: ListTodo,
    accent: "#3b82f6",
    delay: 240,
  },
  {
    key: "habits",
    label: "Habits",
    route: "/habits",
    icon: Flame,
    accent: "#f97316",
    delay: 300,
  },
  {
    key: "goals",
    label: "Goals",
    route: "/goals",
    icon: Target,
    accent: "#a855f7",
    delay: 360,
  },
  {
    key: "finance",
    label: "Finance",
    route: "/finance/transactions",
    icon: Coins,
    accent: "#22c55e",
    delay: 420,
  },
];

type LifeOverviewGridProps = {
  refreshControl?: React.ReactElement;
};

export function LifeOverviewGrid(_props: LifeOverviewGridProps) {
  const palette = useHubPalette();
  const router = useRouter();
  const tasks = useTaskSummary();
  const habits = useHabitSummary();
  const goals = useOpenGoals();
  const finance = useFinanceOverview();

  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        gap: HUB_SPACING.md,
        paddingHorizontal: HUB_SPACING.lg,
      }}
    >
      <OverviewCard
        spec={CARDS[0]}
        palette={palette}
        router={router}
        loading={tasks.isLoading}
        error={tasks.isError}
        primary={
          tasks.data ? String(tasks.data.total) : "—"
        }
        secondary={
          tasks.data
            ? `${tasks.data.todo} todo · ${tasks.data.inProgress} in progress · ${tasks.data.done} done`
            : "Tap to view"
        }
      />
      <OverviewCard
        spec={CARDS[1]}
        palette={palette}
        router={router}
        loading={habits.isLoading}
        error={habits.isError}
        primary={
          habits.data
            ? `${habits.data.completedToday}/${habits.data.totalHabits}`
            : "—"
        }
        secondary={
          habits.data && habits.data.currentStreak > 0
            ? `${habits.data.completedToday} done today · ${habits.data.pendingToday} pending · ${habits.data.currentStreak}d streak`
            : habits.data
              ? `${habits.data.completedToday} done today · ${habits.data.pendingToday} pending`
              : "Start a habit"
        }
      />
      <OverviewCard
        spec={CARDS[2]}
        palette={palette}
        router={router}
        loading={goals.isLoading}
        error={goals.isError}
        primary={
          goals.data ? String(goals.data.length) : "—"
        }
        secondary={
          goals.data
            ? `${goals.data.length} active · ${goals.data.length === 0 ? "no goals yet" : "in progress"}`
            : "Set a goal"
        }
      />
      <OverviewCard
        spec={CARDS[3]}
        palette={palette}
        router={router}
        loading={finance.isLoading}
        error={finance.isError}
        primary={
          finance.data
            ? formatCurrency(Number(finance.data.summary.monthlySpending ?? 0))
            : "—"
        }
        secondary={
          finance.data
            ? `Savings ${Number(finance.data.summary.savingsRate ?? 0).toFixed(0)}% · ${finance.data.summary.transactionCount ?? 0} txns`
            : "Tap to view"
        }
      />
    </View>
  );
}

type PaletteT = ReturnType<typeof useHubPalette>;

function OverviewCard({
  spec,
  palette,
  router,
  loading,
  error,
  primary,
  secondary,
}: {
  spec: CardSpec;
  palette: PaletteT;
  router: ReturnType<typeof useRouter>;
  loading: boolean;
  error: boolean;
  primary: string;
  secondary: string;
}) {
  const Icon = spec.icon;
  const opacity = useSharedValue(0);
  const y = useSharedValue(10);

  useEffect(() => {
    opacity.value = withDelay(spec.delay, withTiming(1, { duration: 320 }));
    y.value = withDelay(spec.delay, withTiming(0, { duration: 320 }));
  }, [spec.delay, opacity, y]);

  const fade = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: y.value }],
  }));

  const today = useMemo(() => dayjs(), []);
  const monthLabel = today.format("MMM");

  return (
    <Animated.View
      style={[
        {
          flexBasis: "47%",
          flexGrow: 1,
        },
        fade,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open ${spec.label}`}
        onPress={() => router.navigate(spec.route as never)}
        style={({ pressed }) => ({
          borderRadius: HUB_RADIUS.lg,
          backgroundColor: palette.card,
          borderWidth: 1,
          borderColor: palette.cardBorder,
          padding: HUB_SPACING.lg,
          gap: HUB_SPACING.sm,
          opacity: pressed ? 0.92 : 1,
        })}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: HUB_RADIUS.md,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: `${spec.accent}22`,
            }}
          >
            <Icon size={18} color={spec.accent} strokeWidth={2.25} />
          </View>
          {loading ? (
            <ActivityIndicator size="small" color={palette.textMuted} />
          ) : error ? (
            <Text
              style={{
                fontSize: 10,
                fontWeight: "700",
                color: palette.danger,
                includeFontPadding: false,
              }}
            >
              !
            </Text>
          ) : (
            <Text
              style={{
                ...HUB_TYPOGRAPHY.label,
                color: palette.textMuted,
                textTransform: "uppercase",
              }}
              numberOfLines={1}
            >
              {monthLabel}
            </Text>
          )}
        </View>

        <Text
          numberOfLines={1}
          style={{
            ...HUB_TYPOGRAPHY.label,
            color: palette.textMuted,
            textTransform: "uppercase",
          }}
        >
          {spec.label}
        </Text>

        <Text
          numberOfLines={1}
          style={{
            ...HUB_TYPOGRAPHY.stat,
            color: palette.textPrimary,
          }}
        >
          {primary}
        </Text>

        <Text
          numberOfLines={2}
          style={{
            ...HUB_TYPOGRAPHY.caption,
            color: palette.textMuted,
            minHeight: 32,
          }}
        >
          {secondary}
        </Text>
      </Pressable>
    </Animated.View>
  );
}
