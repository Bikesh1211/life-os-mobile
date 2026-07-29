import { Lock, Shield } from "lucide-react-native";
import { ScrollView, Text, View } from "react-native";

import { ProgressBar } from "@/core/ui/ProgressBar";
import { useTheme } from "@/core/ui/theme";

import { DISCIPLINE_LEVELS } from "../constants";

const UNLOCKED_TINT = "#8b5cf6";

type Props = {
  /** The user's live discipline score, which decides what is unlocked. */
  score: number;
  contentBottom: number;
};

export function LevelsTab({ score, contentBottom }: Props) {
  const t = useTheme();

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 16,
        paddingTop: 6,
        paddingBottom: contentBottom + 24,
        gap: 10,
      }}
    >
      <Text style={{ fontSize: 12, color: t.muted, marginBottom: 2 }}>
        Progress through seven levels of mastery. Your score is {score}.
      </Text>

      {DISCIPLINE_LEVELS.map((level) => {
        const unlocked = score >= level.minScore;
        const next = DISCIPLINE_LEVELS.find((l) => l.level === level.level + 1);
        const progress = next
          ? Math.round(
              ((score - level.minScore) / (next.minScore - level.minScore)) * 100,
            )
          : 100;

        return (
          <View
            key={level.level}
            style={{
              backgroundColor: t.cardBg,
              borderWidth: 1,
              borderColor: t.border,
              borderRadius: 12,
              padding: 16,
              gap: 10,
              opacity: unlocked ? 1 : 0.6,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              {unlocked ? (
                <Shield size={24} color={UNLOCKED_TINT} />
              ) : (
                <Lock size={24} color={t.muted} />
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: "700", color: t.fg }}>
                  Level {level.level}: {level.title}
                </Text>
                <Text style={{ fontSize: 11, color: t.muted, marginTop: 1 }}>
                  Minimum score: {level.minScore}
                </Text>
              </View>
              <View
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 999,
                  backgroundColor: unlocked
                    ? `${UNLOCKED_TINT}26`
                    : t.fieldBg,
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "700",
                    color: unlocked ? UNLOCKED_TINT : t.muted,
                  }}
                >
                  {unlocked ? "Unlocked" : "Locked"}
                </Text>
              </View>
            </View>

            {!unlocked && next ? (
              <View style={{ gap: 4 }}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ fontSize: 11, color: t.muted }}>
                    Progress to next level
                  </Text>
                  <Text style={{ fontSize: 11, fontWeight: "600", color: t.fg }}>
                    {Math.max(0, Math.min(progress, 100))}%
                  </Text>
                </View>
                <ProgressBar
                  value={Math.max(0, Math.min(progress, 100))}
                  color={UNLOCKED_TINT}
                />
              </View>
            ) : null}

            {unlocked && next ? (
              <Text style={{ fontSize: 11, color: t.muted }}>
                Next: Level {next.level} — {next.title} (score {next.minScore})
              </Text>
            ) : null}

            {!next ? (
              <Text style={{ fontSize: 11, color: t.muted }}>
                Maximum level reached
              </Text>
            ) : null}
          </View>
        );
      })}
    </ScrollView>
  );
}
