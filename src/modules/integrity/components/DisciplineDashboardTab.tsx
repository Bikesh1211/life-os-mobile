import {
  CalendarCheck,
  Flame,
  Shield,
  Star,
  TrendingUp,
  X,
} from "lucide-react-native";
import {
  ScrollView,
  Text,
  View,
  type RefreshControlProps,
} from "react-native";

import { ProgressBar } from "@/core/ui/ProgressBar";
import { RingProgress } from "@/core/ui/RingProgress";
import { StatTile } from "@/core/ui/StatTile";
import { useTheme } from "@/core/ui/theme";

import { SCORE_WEIGHTS, SUB_SCORE_LABELS, scoreColor } from "../constants";
import type {
  Commitment,
  CommitmentStatus,
  DisciplineDashboard,
} from "../types";
import { CommitmentCard } from "./CommitmentCard";
import { DailyJournalCard } from "./DailyJournalCard";
import { EventTimeline } from "./EventTimeline";

type Props = {
  dashboard: DisciplineDashboard;
  onSetStatus: (commitment: Commitment, status: CommitmentStatus) => void;
  busyIds: Set<string>;
  contentBottom: number;
  refreshControl: React.ReactElement<RefreshControlProps>;
  scrollProps: object;
};

function formatDelta(value: number): string {
  if (value > 0) return `+${value}%`;
  return `${value}%`;
}

export function DisciplineDashboardTab({
  dashboard,
  onSetStatus,
  busyIds,
  contentBottom,
  refreshControl,
  scrollProps,
}: Props) {
  const t = useTheme();
  const color = scoreColor(dashboard.disciplineScore);

  const subScores = Object.entries(dashboard.subScores ?? {});

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 16,
        paddingTop: 6,
        paddingBottom: contentBottom + 24,
        gap: 12,
      }}
      refreshControl={refreshControl}
      {...scrollProps}
    >
      <View style={{ flexDirection: "row", gap: 8 }}>
        <StatTile
          icon={<Shield size={15} color={color} />}
          label="Score"
          value={dashboard.disciplineScore}
          tint={color}
        />
        <StatTile
          icon={<Flame size={15} color="#f97316" />}
          label="Streak"
          value={`${dashboard.currentStreak}d`}
          tint="#f97316"
        />
        <StatTile
          icon={<CalendarCheck size={15} color="#14b8a6" />}
          label="Consistent"
          value={`${dashboard.daysConsistent}d`}
          tint="#14b8a6"
        />
      </View>

      <View style={{ flexDirection: "row", gap: 8 }}>
        <StatTile
          icon={<X size={15} color={t.danger} />}
          label="Missed"
          value={dashboard.missedCommitments}
          tint={t.danger}
        />
        <StatTile
          icon={<Star size={15} color={t.warning} />}
          label="This week"
          value={`${dashboard.weeklyRating}%`}
          tint={t.warning}
        />
        <StatTile
          icon={<TrendingUp size={15} color={t.accent} />}
          label="vs last month"
          value={formatDelta(dashboard.monthlyImprovement)}
          tint={t.accent}
        />
      </View>

      <View
        style={{
          backgroundColor: t.cardBg,
          borderWidth: 1,
          borderColor: t.border,
          borderRadius: 12,
          padding: 16,
          gap: 14,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 18 }}>
          <RingProgress
            value={dashboard.disciplineScore}
            size={110}
            thickness={12}
            color={color}
            trackColor={t.fieldBg}
          >
            <Text style={{ fontSize: 26, fontWeight: "800", color: t.fg }}>
              {dashboard.disciplineScore}
            </Text>
          </RingProgress>
          <View style={{ flex: 1, gap: 4 }}>
            <View
              style={{
                alignSelf: "flex-start",
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 999,
                backgroundColor: "rgba(139,92,246,0.18)",
              }}
            >
              <Text
                style={{ fontSize: 11, fontWeight: "700", color: "#8b5cf6" }}
              >
                Level {dashboard.level} · {dashboard.levelTitle}
              </Text>
            </View>
            <Text style={{ fontSize: 12, color: t.muted, lineHeight: 17 }}>
              {dashboard.commitmentRate}% of today&apos;s commitments kept
              {dashboard.isAllCompleted ? " — a clean sweep." : "."}
            </Text>
          </View>
        </View>

        {subScores.length > 0 ? (
          <View style={{ gap: 10 }}>
            {subScores.map(([key, value]) => {
              const weight = SCORE_WEIGHTS[key];
              const barColor = scoreColor(value);
              return (
                <View key={key} style={{ gap: 4 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    <Text style={{ fontSize: 12, color: t.muted }}>
                      {SUB_SCORE_LABELS[key] ?? key}
                      {weight ? ` (${Math.round(weight * 100)}%)` : ""}
                    </Text>
                    <Text
                      style={{ fontSize: 12, fontWeight: "700", color: t.fg }}
                    >
                      {value}/100
                    </Text>
                  </View>
                  <ProgressBar value={value} color={barColor} />
                </View>
              );
            })}
          </View>
        ) : null}
      </View>

      <DailyJournalCard checkin={dashboard.todayCheckin} />

      {dashboard.upcomingDeadlines.length > 0 ? (
        <>
          <Text
            style={{ fontSize: 14, fontWeight: "700", color: t.fg, marginTop: 4 }}
          >
            Upcoming Deadlines
          </Text>
          <View style={{ gap: 10 }}>
            {dashboard.upcomingDeadlines.slice(0, 6).map((commitment) => (
              <CommitmentCard
                key={commitment.id}
                commitment={commitment}
                onSetStatus={onSetStatus}
                busy={busyIds.has(commitment.id)}
              />
            ))}
          </View>
        </>
      ) : null}

      {dashboard.recentEvents.length > 0 ? (
        <View
          style={{
            backgroundColor: t.cardBg,
            borderWidth: 1,
            borderColor: t.border,
            borderRadius: 12,
            padding: 16,
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: "700",
              color: t.fg,
              marginBottom: 12,
            }}
          >
            Recent Activity
          </Text>
          <EventTimeline
            events={dashboard.recentEvents.slice(0, 8)}
            showDifficulty={false}
          />
        </View>
      ) : null}
    </ScrollView>
  );
}
