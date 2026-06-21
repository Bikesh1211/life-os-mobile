import dayjs from "dayjs";
import {
  ArrowRight,
  CalendarRange,
  Circle,
  Target,
} from "lucide-react-native";
import { useEffect, useMemo } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useRouter } from "expo-router";

import { useOpenGoals, useRecentTasks } from "@/modules/hub/queries";
import type { Goal } from "@/modules/goals/types";
import type { Task } from "@/modules/tasks/types";

import {
  HUB_RADIUS,
  HUB_SPACING,
  HUB_TYPOGRAPHY,
  useHubPalette,
} from "./theme";

const PRIORITY_RANK: Record<Task["priority"], number> = {
  p1: 0,
  p2: 1,
  p3: 2,
  p4: 3,
  p5: 4,
};

function pickMainGoal(goals: Goal[]): Goal | null {
  if (goals.length === 0) return null;
  const withDeadline = goals.filter((g) => g.deadline);
  if (withDeadline.length > 0) {
    return withDeadline.sort((a, b) =>
      dayjs(a.deadline).valueOf() - dayjs(b.deadline).valueOf(),
    )[0];
  }
  return goals.sort((a, b) =>
    dayjs(b.updatedAt).valueOf() - dayjs(a.updatedAt).valueOf(),
  )[0];
}

function pickTopTasks(tasks: Task[]): Task[] {
  const open = tasks.filter((t) => t.status === "todo");
  return open
    .sort((a, b) => {
      const pa = PRIORITY_RANK[a.priority] ?? 5;
      const pb = PRIORITY_RANK[b.priority] ?? 5;
      if (pa !== pb) return pa - pb;
      const aDue = a.dueDate ? dayjs(a.dueDate).valueOf() : Infinity;
      const bDue = b.dueDate ? dayjs(b.dueDate).valueOf() : Infinity;
      return aDue - bDue;
    })
    .slice(0, 3);
}

const PRIORITY_DOT: Record<Task["priority"], string> = {
  p1: "#ef4444",
  p2: "#f97316",
  p3: "#eab308",
  p4: "#3b82f6",
  p5: "#9ca3af",
};

type TodaysFocusCardProps = {
  delay?: number;
};

export function TodaysFocusCard({ delay = 0 }: TodaysFocusCardProps) {
  const palette = useHubPalette();
  const router = useRouter();
  const goalsQuery = useOpenGoals();
  const tasksQuery = useRecentTasks();

  const goal = useMemo(
    () => pickMainGoal(goalsQuery.data ?? []),
    [goalsQuery.data],
  );
  const topTasks = useMemo(
    () => pickTopTasks(tasksQuery.data ?? []),
    [tasksQuery.data],
  );

  const isLoading = goalsQuery.isLoading || tasksQuery.isLoading;
  const isEmpty = !isLoading && !goal && topTasks.length === 0;

  const completionRatio = goal
    ? Math.max(0, Math.min(1, goal.progress / 100))
    : topTasks.length > 0
      ? 0
      : 0;
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withDelay(
      delay + 120,
      withTiming(completionRatio, {
        duration: 600,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [completionRatio, delay, progress]);

  const animatedProgressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const fadeOpacity = useSharedValue(0);
  const fadeY = useSharedValue(8);
  useEffect(() => {
    fadeOpacity.value = withDelay(delay, withTiming(1, { duration: 320 }));
    fadeY.value = withDelay(delay, withTiming(0, { duration: 320 }));
  }, [delay, fadeOpacity, fadeY]);
  const fadeStyle = useAnimatedStyle(() => ({
    opacity: fadeOpacity.value,
    transform: [{ translateY: fadeY.value }],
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
          gap: HUB_SPACING.md,
        },
        fadeStyle,
      ]}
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
              backgroundColor: palette.accentSoft,
            }}
          >
            <Target size={16} color={palette.accent} strokeWidth={2.5} />
          </View>
          <Text
            style={{
              ...HUB_TYPOGRAPHY.label,
              color: palette.textMuted,
              textTransform: "uppercase",
            }}
          >
            Today&apos;s Focus
          </Text>
        </View>
        {isLoading ? (
          <ActivityIndicator size="small" color={palette.accent} />
        ) : null}
      </View>

      {isEmpty ? <EmptyFocus palette={palette} /> : null}

      {!isEmpty && !isLoading ? (
        <>
          {goal ? <GoalLine goal={goal} palette={palette} /> : null}

          {topTasks.length > 0 ? (
            <View style={{ gap: HUB_SPACING.sm, marginTop: HUB_SPACING.xs }}>
              {topTasks.map((t) => (
                <TaskLine key={t.id} task={t} palette={palette} />
              ))}
            </View>
          ) : null}

          <ProgressBar
            palette={palette}
            progress={animatedProgressStyle}
            label={
              goal
                ? `${goal.progress}% complete`
                : `${topTasks.length} priorities queued`
            }
          />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Continue to today's focus"
            onPress={() => router.navigate("/tasks?focus=today" as never)}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              paddingVertical: 12,
              borderRadius: HUB_RADIUS.md,
              backgroundColor: pressed ? palette.accentStrong : palette.accent,
            })}
          >
            <Text
              numberOfLines={1}
              style={{
                fontSize: 14,
                fontWeight: "700",
                color: palette.textInverse,
                includeFontPadding: false,
              }}
            >
              Continue
            </Text>
            <ArrowRight size={16} color={palette.textInverse} strokeWidth={2.5} />
          </Pressable>
        </>
      ) : null}
    </Animated.View>
  );
}

type PaletteT = ReturnType<typeof useHubPalette>;

function EmptyFocus({ palette }: { palette: PaletteT }) {
  return (
    <View
      style={{
        paddingVertical: HUB_SPACING.md,
        gap: HUB_SPACING.sm,
      }}
    >
      <Text
        style={{
          ...HUB_TYPOGRAPHY.headline,
          color: palette.textPrimary,
        }}
      >
        Set up your day
      </Text>
      <Text
        style={{
          ...HUB_TYPOGRAPHY.body,
          color: palette.textMuted,
        }}
      >
        Create a goal, add tasks for today, or mark off a habit. Your focus
        will appear here.
      </Text>
    </View>
  );
}

function GoalLine({ goal, palette }: { goal: Goal; palette: PaletteT }) {
  const deadline = goal.deadline
    ? dayjs(goal.deadline).format("MMM D")
    : null;
  return (
    <View style={{ gap: 4 }}>
      <Text
        style={{
          ...HUB_TYPOGRAPHY.label,
          color: palette.textMuted,
          textTransform: "uppercase",
        }}
      >
        Main goal
      </Text>
      <Text
        numberOfLines={2}
        style={{
          ...HUB_TYPOGRAPHY.headline,
          color: palette.textPrimary,
        }}
      >
        {goal.title}
      </Text>
      {deadline ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
          }}
        >
          <CalendarRange size={12} color={palette.textMuted} />
          <Text
            style={{
              ...HUB_TYPOGRAPHY.caption,
              color: palette.textMuted,
            }}
          >
            by {deadline}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function TaskLine({ task, palette }: { task: Task; palette: PaletteT }) {
  const dot = PRIORITY_DOT[task.priority] ?? "#9ca3af";
  const due = task.dueDate ? dayjs(task.dueDate) : null;
  const overdue = due ? due.isBefore(dayjs(), "day") : false;
  const dueLabel = due
    ? due.isSame(dayjs(), "day")
      ? "Today"
      : overdue
        ? `Overdue · ${due.format("MMM D")}`
        : due.format("MMM D")
    : null;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: HUB_SPACING.sm,
      }}
    >
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          borderWidth: 2,
          borderColor: dot,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Circle size={6} color={dot} />
      </View>
      <Text
        numberOfLines={1}
        style={{
          ...HUB_TYPOGRAPHY.bodyEmphasis,
          color: palette.textPrimary,
          flex: 1,
          minWidth: 0,
        }}
      >
        {task.title}
      </Text>
      {dueLabel ? (
        <Text
          numberOfLines={1}
          style={{
            ...HUB_TYPOGRAPHY.caption,
            color: overdue ? palette.danger : palette.textMuted,
          }}
        >
          {dueLabel}
        </Text>
      ) : null}
    </View>
  );
}

function ProgressBar({
  palette,
  progress,
  label,
}: {
  palette: PaletteT;
  progress: ReturnType<typeof useAnimatedStyle<ViewStyle>>;
  label: string;
}) {
  return (
    <View style={{ gap: 6 }}>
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
          Progress
        </Text>
        <Text
          numberOfLines={1}
          style={{
            fontSize: 12,
            fontWeight: "700",
            color: palette.textPrimary,
            includeFontPadding: false,
          }}
        >
          {label}
        </Text>
      </View>
      <View
        style={{
          height: 8,
          borderRadius: HUB_RADIUS.pill,
          overflow: "hidden",
          backgroundColor: palette.divider,
        }}
      >
        <Animated.View
          style={[
            {
              height: "100%",
              backgroundColor: palette.accent,
              borderRadius: HUB_RADIUS.pill,
            },
            progress,
          ]}
        />
      </View>
    </View>
  );
}
