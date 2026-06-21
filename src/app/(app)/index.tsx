import { useCallback } from "react";
import {
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GreetingCard } from "@/components/hub/GreetingCard";
import { LatestActivityList } from "@/components/hub/LatestActivityList";
import { LifeOverviewGrid } from "@/components/hub/LifeOverviewGrid";
import { QuickActionsRow } from "@/components/hub/QuickActionsRow";
import { TodaysFocusCard } from "@/components/hub/TodaysFocusCard";
import { HUB_SPACING, useHubPalette } from "@/components/hub/theme";
import { useChromeInsets } from "@/constants/chrome";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import {
  useFinanceOverview,
  useHabitSummary,
  useOpenGoals,
  useRecentTasks,
  useStoryCards,
  useTaskSummary,
} from "@/modules/hub/queries";

export default function Home() {
  const palette = useHubPalette();
  const insets = useSafeAreaInsets();
  const { contentTop, contentBottom } = useChromeInsets();
  const scrollHandlers = useScrollPublish();

  const tasks = useTaskSummary();
  const habits = useHabitSummary();
  const goals = useOpenGoals();
  const finance = useFinanceOverview();
  const recent = useRecentTasks();
  const story = useStoryCards(3);

  const onRefresh = useCallback(() => {
    void tasks.refetch();
    void habits.refetch();
    void goals.refetch();
    void finance.refetch();
    void recent.refetch();
    void story.refetch();
  }, [tasks, habits, goals, finance, recent, story]);

  const isAnyRefreshing =
    tasks.isRefetching ||
    habits.isRefetching ||
    goals.isRefetching ||
    finance.isRefetching ||
    recent.isRefetching ||
    story.isRefetching;

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: contentTop - HUB_SPACING.sm,
          paddingBottom: contentBottom + HUB_SPACING.lg,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isAnyRefreshing}
            onRefresh={onRefresh}
            tintColor={palette.accent}
          />
        }
        {...scrollHandlers}
      >
        <GreetingCard delay={0} />
        <TodaysFocusCard delay={120} />
        <View style={{ paddingTop: HUB_SPACING.lg }}>
          <LifeOverviewGrid />
        </View>
        <View style={{ paddingTop: HUB_SPACING.lg }}>
          <QuickActionsRow />
        </View>
        <LatestActivityList rangeDays={3} />
      </ScrollView>

      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: insets.top,
          backgroundColor: palette.bg,
        }}
      />
    </View>
  );
}
