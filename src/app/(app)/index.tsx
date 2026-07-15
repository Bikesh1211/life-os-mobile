import { useCallback } from "react";
import {
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { WelcomeWidget } from "@/components/hub/WelcomeWidget";
import { NearestCountdownWidget } from "@/components/hub/NearestCountdownWidget";
import { TodaysFocusCard } from "@/components/hub/TodaysFocusCard";
import { QuickActionsRow } from "@/components/hub/QuickActionsRow";
import { StatCardsGrid } from "@/components/hub/StatCardsGrid";
import { WeeklyChartWidget } from "@/components/hub/WeeklyChartWidget";
import { CalendarWidget } from "@/components/hub/CalendarWidget";
import { NotesWidget } from "@/components/hub/NotesWidget";
import { WellnessWidget } from "@/components/hub/WellnessWidget";
import { ActivityWidget } from "@/components/hub/ActivityWidget";
import { LatestActivityList } from "@/components/hub/LatestActivityList";
import { HUB_SPACING, useHubPalette } from "@/components/hub/theme";
import { useChromeInsets } from "@/constants/chrome";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import {
  useFinanceOverview,
  useHabitSummary,
  useLifeStats,
  useNearestCountdown,
  useNoteStats,
  useOpenGoals,
  useRecentTasks,
  useStoryCards,
  useTaskSummary,
  useUpcomingEvents,
} from "@/modules/hub/queries";

export default function Home() {
  const palette = useHubPalette();
  const insets = useSafeAreaInsets();
  const { contentBottom } = useChromeInsets();
  const scrollHandlers = useScrollPublish();

  const tasks = useTaskSummary();
  const habits = useHabitSummary();
  const goals = useOpenGoals();
  const finance = useFinanceOverview();
  const recent = useRecentTasks();
  const story = useStoryCards(3);
  const countdown = useNearestCountdown();
  const notes = useNoteStats();
  const lifeStats = useLifeStats();
  const upcoming = useUpcomingEvents(5);

  const onRefresh = useCallback(() => {
    void tasks.refetch();
    void habits.refetch();
    void goals.refetch();
    void finance.refetch();
    void recent.refetch();
    void story.refetch();
    void countdown.refetch();
    void notes.refetch();
    void lifeStats.refetch();
    void upcoming.refetch();
  }, [tasks, habits, goals, finance, recent, story, countdown, notes, lifeStats, upcoming]);

  const isAnyRefreshing =
    tasks.isRefetching ||
    habits.isRefetching ||
    goals.isRefetching ||
    finance.isRefetching ||
    recent.isRefetching ||
    story.isRefetching ||
    countdown.isRefetching ||
    notes.isRefetching ||
    lifeStats.isRefetching ||
    upcoming.isRefetching;

  return (
    <View style={{ flex: 1, backgroundColor: palette.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: 0,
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
        <WelcomeWidget delay={0} />
        <View style={{ paddingTop: HUB_SPACING.md }}>
          <NearestCountdownWidget delay={80} />
        </View>
        <View style={{ paddingTop: HUB_SPACING.lg }}>
          <TodaysFocusCard delay={160} />
        </View>
        <View style={{ paddingTop: HUB_SPACING.lg }}>
          <QuickActionsRow />
        </View>
        <View style={{ paddingTop: HUB_SPACING.lg }}>
          <StatCardsGrid />
        </View>
        <View style={{ paddingTop: HUB_SPACING.lg }}>
          <WeeklyChartWidget delay={560} />
        </View>
        <View style={{ paddingTop: HUB_SPACING.md }}>
          <CalendarWidget delay={680} />
        </View>
        <View style={{ paddingTop: HUB_SPACING.md }}>
          <NotesWidget delay={800} />
        </View>
        <View style={{ paddingTop: HUB_SPACING.md }}>
          <WellnessWidget delay={920} />
        </View>
        <View style={{ paddingTop: HUB_SPACING.md }}>
          <ActivityWidget delay={1040} />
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
