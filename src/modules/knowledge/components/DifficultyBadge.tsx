import { Text, View } from "react-native";

import { DIFFICULTY_COLORS, DIFFICULTY_NAMES } from "../constants";
import type { Difficulty } from "../types";
import { useColorScheme } from "@/core/theme/runtime";

type DifficultyBadgeProps = {
  difficulty: Difficulty;
};

export function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const accent = DIFFICULTY_COLORS[difficulty];
  return (
    <View
      style={{
        paddingVertical: 2,
        paddingHorizontal: 6,
        borderRadius: 4,
        backgroundColor: isDark ? `${accent}33` : `${accent}22`,
        alignSelf: "flex-start",
        justifyContent: "center",
      }}
    >
      <Text
        numberOfLines={1}
        style={{
          fontSize: 10,
          lineHeight: 14,
          fontWeight: "700",
          color: accent,
          letterSpacing: 0.4,
          textTransform: "uppercase",
          includeFontPadding: false,
        }}
      >
        {DIFFICULTY_NAMES[difficulty]}
      </Text>
    </View>
  );
}
