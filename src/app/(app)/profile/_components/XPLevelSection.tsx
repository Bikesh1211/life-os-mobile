import { Flame, Target, Trophy } from "lucide-react-native";
import { Text, useColorScheme, View } from "react-native";

import type { LevelInfo, ProfileMetrics } from "../_types";

const YELLOW = "#f59e0b";
const YELLOW_DEEP = "#d97706";
const ORANGE = "#f97316";
const TEAL = "#14b8a6";

type XPLevelSectionProps = {
  levelInfo: LevelInfo;
  metrics: ProfileMetrics;
};

export function XPLevelSection({ levelInfo, metrics }: XPLevelSectionProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";

  return (
    <View
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: border,
        padding: 16,
        backgroundColor: cardBg,
        gap: 12,
      }}
    >
      <View
        style={{
          position: "absolute",
          right: -48,
          top: -48,
          width: 128,
          height: 128,
          borderRadius: 64,
          backgroundColor: "rgba(245,158,11,0.08)",
        }}
      />
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <LevelRing level={levelInfo.level} progress={levelInfo.progress} />

        <View style={{ flex: 1, gap: 6 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Trophy size={18} color={YELLOW} />
            <Text style={{ fontSize: 16, fontWeight: "700", color: fg }}>
              {levelInfo.totalXp.toLocaleString()} Total XP
            </Text>
          </View>

          <View
            style={{
              height: 6,
              borderRadius: 3,
              overflow: "hidden",
              backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
            }}
          >
            <View
              style={{
                height: "100%",
                width: `${levelInfo.progress}%`,
                backgroundColor: YELLOW_DEEP,
                borderRadius: 3,
              }}
            />
          </View>

          <Text style={{ fontSize: 13, color: muted }}>
            {levelInfo.currentXp.toLocaleString()} / {levelInfo.xpForNext.toLocaleString()} XP to Level {levelInfo.level + 1}
          </Text>
          <Text style={{ fontSize: 11, color: muted }}>
            {levelInfo.xpForNext - levelInfo.currentXp > 0
              ? `${(levelInfo.xpForNext - levelInfo.currentXp).toLocaleString()} XP remaining`
              : "Ready to level up!"}
          </Text>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 4 }}>
            <MetricPill
              icon={Flame}
              iconColor={metrics.currentStreak > 0 ? ORANGE : muted}
              label="Current Streak"
              value={`${metrics.currentStreak} days`}
              fg={fg}
              muted={muted}
            />
            <MetricPill
              icon={Flame}
              iconColor="#fb923c"
              label="Longest Streak"
              value={`${metrics.longestStreak} days`}
              fg={fg}
              muted={muted}
            />
            <MetricPill
              icon={Target}
              iconColor={TEAL}
              label="Consistency"
              value={`${metrics.consistencyScore}%`}
              fg={fg}
              muted={muted}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

function LevelRing({ level, progress }: { level: number; progress: number }) {
  return (
    <View
      style={{
        width: 96,
        height: 96,
        borderRadius: 48,
        borderWidth: 8,
        borderColor: "rgba(245,158,11,0.20)",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          position: "absolute",
          top: -8,
          left: -8,
          right: -8,
          bottom: -8,
          borderRadius: 48,
          borderWidth: 8,
          borderColor: "transparent",
          borderTopColor: YELLOW,
          transform: [{ rotate: `${(progress / 100) * 360}deg` }],
        }}
      />
      <Text style={{ fontSize: 22, fontWeight: "900", color: YELLOW, lineHeight: 24 }}>
        {level}
      </Text>
      <Text style={{ fontSize: 10, color: "#9ca3af" }}>Level</Text>
    </View>
  );
}

function MetricPill({
  icon: Icon,
  iconColor,
  label,
  value,
  fg,
  muted,
}: {
  icon: typeof Flame;
  iconColor: string;
  label: string;
  value: string;
  fg: string;
  muted: string;
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <Icon size={14} color={iconColor} />
      <View>
        <Text style={{ fontSize: 10, color: muted }}>{label}</Text>
        <Text style={{ fontSize: 13, fontWeight: "600", color: fg }}>{value}</Text>
      </View>
    </View>
  );
}
