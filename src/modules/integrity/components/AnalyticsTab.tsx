import { Check, Flame, X } from "lucide-react-native";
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

import {
  CATEGORY_LABELS,
  DIFFICULTY_COLORS,
  DIFFICULTY_LABELS,
  INSIGHT_COLORS,
  scoreColor,
} from "../constants";
import type { CommitmentCategory, IntegrityAnalytics } from "../types";

type Props = {
  analytics: IntegrityAnalytics;
  contentBottom: number;
  refreshControl: React.ReactElement<RefreshControlProps>;
  scrollProps: object;
};

export function AnalyticsTab({
  analytics,
  contentBottom,
  refreshControl,
  scrollProps,
}: Props) {
  const t = useTheme();
  const color = scoreColor(analytics.integrityScore);

  const categories = Object.entries(analytics.categoryDistribution).sort(
    ([, a], [, b]) => b - a,
  );
  const days = Object.entries(analytics.dayOfWeekDistribution).filter(
    ([, d]) => d.total > 0,
  );

  const promiseColor = analytics.promiseRatio >= 80 ? t.success : t.warning;
  const failureColor =
    analytics.failureRate <= 10
      ? t.success
      : analytics.failureRate <= 25
        ? t.warning
        : t.danger;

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
          icon={<Check size={15} color={t.accent} />}
          label="Promises"
          value={analytics.totalCreated}
          tint={t.accent}
        />
        <StatTile
          icon={<Check size={15} color={t.success} />}
          label="Completed"
          value={analytics.totalCompleted}
          tint={t.success}
        />
        <StatTile
          icon={<X size={15} color={t.danger} />}
          label="Failed"
          value={analytics.totalFailed}
          tint={t.danger}
        />
        <StatTile
          icon={<Flame size={15} color="#f97316" />}
          label="Best streak"
          value={`${analytics.longestStreak}d`}
          tint="#f97316"
        />
      </View>

      <Card title="Integrity Score">
        <View style={{ alignItems: "center", paddingVertical: 8 }}>
          <RingProgress
            value={analytics.integrityScore}
            size={140}
            thickness={14}
            color={color}
            trackColor={t.fieldBg}
          >
            <Text style={{ fontSize: 30, fontWeight: "800", color: t.fg }}>
              {analytics.integrityScore}
            </Text>
          </RingProgress>
        </View>

        <View style={{ gap: 10, marginTop: 8 }}>
          <LabelledBar
            label={`Promise ratio: ${analytics.promiseRatio}%`}
            note={analytics.promiseRatio >= 80 ? "Good" : "Needs work"}
            value={analytics.promiseRatio}
            color={promiseColor}
          />
          <LabelledBar
            label={`Failure rate: ${analytics.failureRate}%`}
            note={
              analytics.failureRate <= 10
                ? "Low"
                : analytics.failureRate <= 25
                  ? "Medium"
                  : "High"
            }
            value={analytics.failureRate}
            color={failureColor}
          />
        </View>
      </Card>

      {analytics.insights && analytics.insights.length > 0 ? (
        <Card title="Insights">
          <View style={{ gap: 8 }}>
            {analytics.insights.map((insight, index) => (
              <View
                key={`${insight.type}-${index}`}
                style={{
                  flexDirection: "row",
                  gap: 10,
                  padding: 10,
                  borderRadius: 10,
                  backgroundColor: `${INSIGHT_COLORS[insight.type]}14`,
                  borderLeftWidth: 3,
                  borderLeftColor: INSIGHT_COLORS[insight.type],
                }}
              >
                <Text style={{ flex: 1, fontSize: 12, color: t.fg, lineHeight: 17 }}>
                  {insight.message}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      <Card title="Category Distribution">
        {categories.length === 0 ? (
          <Empty />
        ) : (
          <View style={{ gap: 8 }}>
            {categories.map(([category, count]) => (
              <View
                key={category}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontSize: 13, color: t.fg }}>
                  {CATEGORY_LABELS[category as CommitmentCategory] ?? category}
                </Text>
                <Text style={{ fontSize: 13, fontWeight: "700", color: t.fg }}>
                  {count}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Card>

      <Card title="Day of Week Performance">
        {days.length === 0 ? (
          <Empty />
        ) : (
          <View style={{ gap: 10 }}>
            {days.map(([day, data]) => {
              const rate = Math.round((data.completed / data.total) * 100);
              return (
                <LabelledBar
                  key={day}
                  label={day}
                  note={`${data.completed}/${data.total} (${rate}%)`}
                  value={rate}
                  color={
                    rate >= 80 ? t.success : rate >= 50 ? t.warning : t.danger
                  }
                />
              );
            })}
          </View>
        )}
      </Card>

      <Card title="Difficulty Breakdown">
        {analytics.difficultyDistribution.length === 0 ? (
          <Empty />
        ) : (
          <View style={{ gap: 10 }}>
            {analytics.difficultyDistribution.map((d) => (
              <LabelledBar
                key={d.difficulty}
                label={DIFFICULTY_LABELS[d.difficulty] ?? d.difficulty}
                note={`${d.completed}/${d.count} completed`}
                value={d.count > 0 ? (d.completed / d.count) * 100 : 0}
                color={DIFFICULTY_COLORS[d.difficulty] ?? t.muted}
              />
            ))}
          </View>
        )}
      </Card>

      <Card title="Statistics">
        <View style={{ gap: 8 }}>
          <Row label="Completed before deadline" value={analytics.completedBeforeDeadline} />
          <Row label="Avg completion time" value={`${analytics.avgCompletionTimeHours}h`} />
          <Row label="Current streak" value={`${analytics.currentStreak} days`} />
          <Row label="Longest streak" value={`${analytics.longestStreak} days`} />
          <Row label="Total created" value={analytics.totalCreated} />
          <Row label="Total completed" value={analytics.totalCompleted} />
          <Row label="Total cancelled" value={analytics.totalCancelled} />
        </View>
      </Card>
    </ScrollView>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  const t = useTheme();
  return (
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
        style={{ fontSize: 14, fontWeight: "700", color: t.fg, marginBottom: 12 }}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

function LabelledBar({
  label,
  note,
  value,
  color,
}: {
  label: string;
  note: string;
  value: number;
  color: string;
}) {
  const t = useTheme();
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 13, color: t.fg }}>{label}</Text>
        <Text style={{ fontSize: 12, fontWeight: "600", color }}>{note}</Text>
      </View>
      <ProgressBar value={value} color={color} />
    </View>
  );
}

function Row({ label, value }: { label: string; value: string | number }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <Text style={{ fontSize: 13, color: t.fg }}>{label}</Text>
      <Text style={{ fontSize: 13, fontWeight: "700", color: t.fg }}>{value}</Text>
    </View>
  );
}

function Empty() {
  const t = useTheme();
  return <Text style={{ fontSize: 13, color: t.muted }}>No data yet</Text>;
}
