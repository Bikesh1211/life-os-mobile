import { Flame, Trophy } from "lucide-react-native";
import { Text, View } from "react-native";

import { RingProgress } from "@/core/ui/RingProgress";
import { useTheme } from "@/core/ui/theme";

import { XP_COLOR } from "../constants";
import type { LevelInfo } from "../types";

type Props = {
  levelInfo: LevelInfo;
  currentStreak?: number;
};

export function LevelCard({ levelInfo, currentStreak }: Props) {
  const t = useTheme();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 18,
        backgroundColor: t.cardBg,
        borderWidth: 1,
        borderColor: t.border,
        borderRadius: 14,
        padding: 16,
      }}
    >
      <RingProgress
        value={levelInfo.progress}
        size={100}
        thickness={11}
        color={XP_COLOR}
        trackColor={t.fieldBg}
      >
        <Text style={{ fontSize: 26, fontWeight: "900", color: t.fg }}>
          {levelInfo.level}
        </Text>
        <Text style={{ fontSize: 11, color: t.muted }}>Level</Text>
      </RingProgress>

      <View style={{ flex: 1, gap: 6 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Trophy size={16} color={XP_COLOR} />
          <Text style={{ fontSize: 15, fontWeight: "700", color: t.fg }}>
            {levelInfo.totalXp.toLocaleString()} Total XP
          </Text>
        </View>

        <View
          style={{
            height: 8,
            borderRadius: 4,
            backgroundColor: t.fieldBg,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${Math.max(0, Math.min(100, levelInfo.progress))}%`,
              height: "100%",
              borderRadius: 4,
              backgroundColor: XP_COLOR,
            }}
          />
        </View>

        <Text style={{ fontSize: 12, color: t.muted }}>
          {levelInfo.currentXp.toLocaleString()} /{" "}
          {levelInfo.xpForNext.toLocaleString()} XP to next level
        </Text>

        {currentStreak !== undefined && currentStreak > 0 ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Flame size={13} color="#f97316" />
            <Text style={{ fontSize: 12, color: t.muted }}>
              {currentStreak} day streak
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}
