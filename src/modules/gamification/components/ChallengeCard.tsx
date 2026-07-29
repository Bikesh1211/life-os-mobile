import { Check } from "lucide-react-native";
import { Text, View } from "react-native";

import { RingProgress } from "@/core/ui/RingProgress";
import { useTheme } from "@/core/ui/theme";

import { CHALLENGE_TYPE_COLORS, XP_COLOR } from "../constants";
import type { Challenge } from "../types";

type Props = {
  challenge: Challenge;
};

export function ChallengeCard({ challenge }: Props) {
  const t = useTheme();
  const pct =
    challenge.criteriaValue > 0
      ? Math.min(100, Math.round((challenge.progress / challenge.criteriaValue) * 100))
      : 0;
  const ringColor = challenge.isCompleted
    ? t.success
    : pct > 0
      ? XP_COLOR
      : t.muted;
  const typeColor = CHALLENGE_TYPE_COLORS[challenge.challengeType] ?? t.muted;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        backgroundColor: t.cardBg,
        borderWidth: 1,
        borderColor: t.border,
        borderRadius: 12,
        padding: 14,
      }}
    >
      <RingProgress
        value={pct}
        size={62}
        thickness={6}
        color={ringColor}
        trackColor={t.fieldBg}
      >
        {challenge.isCompleted ? (
          <Check size={18} color={t.success} />
        ) : (
          <Text style={{ fontSize: 12, fontWeight: "700", color: t.fg }}>
            {pct}%
          </Text>
        )}
      </RingProgress>

      <View style={{ flex: 1, gap: 4 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            flexWrap: "wrap",
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: "700", color: t.fg }}>
            {challenge.name}
          </Text>
          <View
            style={{
              paddingHorizontal: 7,
              paddingVertical: 2,
              borderRadius: 999,
              backgroundColor: `${typeColor}22`,
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: "700", color: typeColor }}>
              {challenge.challengeType}
            </Text>
          </View>
        </View>

        <Text numberOfLines={1} style={{ fontSize: 12, color: t.muted }}>
          {challenge.description}
        </Text>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View
            style={{
              paddingHorizontal: 7,
              paddingVertical: 2,
              borderRadius: 999,
              borderWidth: 1,
              borderColor: XP_COLOR,
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: "700", color: XP_COLOR }}>
              +{challenge.xpReward} XP
            </Text>
          </View>
          <Text style={{ fontSize: 11, color: t.muted }}>
            {challenge.progress}/{challenge.criteriaValue}
          </Text>
        </View>
      </View>
    </View>
  );
}
