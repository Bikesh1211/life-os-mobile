import { CalendarDays, Flame, TrendingUp } from "lucide-react-native";
import { Text, useColorScheme, View } from "react-native";

import type { ProfileMetrics } from "../_types";

const ORANGE = "#f97316";
const TEAL = "#14b8a6";

type StreakSectionProps = {
  metrics: ProfileMetrics;
};

export function StreakSection({ metrics }: StreakSectionProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const tileBg = isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)";

  const streakRatio = Math.min(
    100,
    (metrics.currentStreak / Math.max(1, metrics.longestStreak)) * 100,
  );

  return (
    <View
      style={{
        backgroundColor: cardBg,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: border,
        padding: 16,
        gap: 12,
      }}
    >
      <Text style={{ fontSize: 14, fontWeight: "600", color: fg }}>
        Streaks & Consistency
      </Text>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        <StreakTile
          tileBg={tileBg}
          fg={fg}
          muted={muted}
          accent={ORANGE}
          progress={streakRatio}
          CenterIcon={Flame}
          centerColor={metrics.currentStreak > 0 ? ORANGE : muted}
          value={`${metrics.currentStreak} days`}
          label="Current Streak"
        />
        <StreakTile
          tileBg={tileBg}
          fg={fg}
          muted={muted}
          accent="#fb923c"
          progress={null}
          CenterIcon={TrendingUp}
          centerColor="#fb923c"
          value={`${metrics.longestStreak}`}
          subValue="days"
          label="Longest Streak"
          subtitle="Best performance"
        />
        <StreakTile
          tileBg={tileBg}
          fg={fg}
          muted={muted}
          accent={TEAL}
          progress={null}
          CenterIcon={CalendarDays}
          centerColor={TEAL}
          value={`${metrics.consistencyScore}%`}
          label="Consistency Score"
          subtitle="Last 30 days"
        />
      </View>
    </View>
  );
}

function StreakTile({
  tileBg,
  fg,
  muted,
  accent,
  progress,
  CenterIcon,
  centerColor,
  value,
  subValue,
  label,
  subtitle,
}: {
  tileBg: string;
  fg: string;
  muted: string;
  accent: string;
  progress: number | null;
  CenterIcon: typeof Flame;
  centerColor: string;
  value: string;
  subValue?: string;
  label: string;
  subtitle?: string;
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexBasis: "48%", flexGrow: 1 }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          borderWidth: 6,
          borderColor: `${accent}33`,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: tileBg,
          overflow: "hidden",
        }}
      >
        {progress !== null ? (
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: 32,
              borderWidth: 6,
              borderColor: "transparent",
              borderTopColor: accent,
              transform: [{ rotate: `${(progress / 100) * 360}deg` }],
            }}
          />
        ) : null}
        <CenterIcon size={20} color={centerColor} />
      </View>
      <View>
        <Text style={{ fontSize: 16, fontWeight: "700", color: fg }}>{value}</Text>
        {subValue ? (
          <Text style={{ fontSize: 11, color: muted }}>{subValue}</Text>
        ) : null}
        <Text style={{ fontSize: 11, color: muted }}>{label}</Text>
        {subtitle ? (
          <Text style={{ fontSize: 10, color: muted, marginTop: 2 }}>{subtitle}</Text>
        ) : null}
      </View>
    </View>
  );
}
