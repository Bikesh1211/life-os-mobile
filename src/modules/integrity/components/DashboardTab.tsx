import { Check, Flame, Scale, Target } from "lucide-react-native";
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

import { scoreColor } from "../constants";
import type { Commitment, CommitmentStatus, IntegrityDashboard } from "../types";
import { CommitmentCard } from "./CommitmentCard";
import { EventTimeline } from "./EventTimeline";

type Props = {
  dashboard: IntegrityDashboard;
  onSetStatus: (commitment: Commitment, status: CommitmentStatus) => void;
  busyIds: Set<string>;
  contentBottom: number;
  refreshControl: React.ReactElement<RefreshControlProps>;
  scrollProps: object;
};

export function DashboardTab({
  dashboard,
  onSetStatus,
  busyIds,
  contentBottom,
  refreshControl,
  scrollProps,
}: Props) {
  const t = useTheme();
  const score = dashboard.integrityScore;
  const color = scoreColor(score);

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
          icon={<Scale size={15} color={color} />}
          label="Integrity"
          value={score}
          tint={color}
        />
        <StatTile
          icon={<Flame size={15} color="#f97316" />}
          label="Streak"
          value={`${dashboard.currentStreak}d`}
          tint="#f97316"
        />
        <StatTile
          icon={<Check size={15} color={t.success} />}
          label="Promise"
          value={`${dashboard.promiseRatio}%`}
          tint={t.success}
        />
        <StatTile
          icon={<Target size={15} color={t.accent} />}
          label="Active"
          value={dashboard.active}
          tint={t.accent}
        />
      </View>

      <Card title="Score Breakdown">
        <View style={{ alignItems: "center", paddingVertical: 8 }}>
          <RingProgress
            value={score}
            size={140}
            thickness={14}
            color={color}
            trackColor={t.fieldBg}
          >
            <Text style={{ fontSize: 30, fontWeight: "800", color: t.fg }}>
              {score}
            </Text>
            <Text style={{ fontSize: 11, color: t.muted }}>out of 100</Text>
          </RingProgress>
        </View>

        <View style={{ gap: 10, marginTop: 8 }}>
          <Breakdown
            label="Completed"
            count={dashboard.completed}
            total={dashboard.total}
            color={t.success}
          />
          <Breakdown
            label="Failed"
            count={dashboard.failed}
            total={dashboard.total}
            color={t.danger}
          />
          <Breakdown
            label="Cancelled"
            count={dashboard.cancelled}
            total={dashboard.total}
            color={t.muted}
          />
        </View>
      </Card>

      {dashboard.upcomingDeadlines.length > 0 ? (
        <>
          <SectionTitle text="Upcoming Deadlines" />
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
        <Card title="Recent Activity">
          <EventTimeline events={dashboard.recentEvents.slice(0, 8)} showDifficulty={false} />
        </Card>
      ) : null}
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

function SectionTitle({ text }: { text: string }) {
  const t = useTheme();
  return (
    <Text style={{ fontSize: 14, fontWeight: "700", color: t.fg, marginTop: 4 }}>
      {text}
    </Text>
  );
}

function Breakdown({
  label,
  count,
  total,
  color,
}: {
  label: string;
  count: number;
  total: number;
  color: string;
}) {
  const t = useTheme();
  return (
    <View style={{ gap: 4 }}>
      <View
        style={{ flexDirection: "row", justifyContent: "space-between" }}
      >
        <Text style={{ fontSize: 13, color: t.fg }}>{label}</Text>
        <Text style={{ fontSize: 13, fontWeight: "700", color: t.fg }}>
          {count}
        </Text>
      </View>
      <ProgressBar
        value={total > 0 ? (count / total) * 100 : 0}
        color={color}
      />
    </View>
  );
}
