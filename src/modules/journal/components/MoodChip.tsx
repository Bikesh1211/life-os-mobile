import { Text, View } from "react-native";

import { MOOD_COLORS, MOOD_EMOJIS, MOOD_NAMES } from "../constants";
import type { Mood } from "../types";
import { useColorScheme } from "@/core/theme/runtime";

type MoodChipProps = {
  mood: Mood;
  size?: "sm" | "md";
};

export function MoodChip({ mood, size = "sm" }: MoodChipProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const accent = MOOD_COLORS[mood];
  const fontSize = size === "sm" ? 10 : 12;
  const padV = size === "sm" ? 2 : 4;
  const padH = size === "sm" ? 6 : 8;
  const emojiSize = size === "sm" ? 12 : 14;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingVertical: padV,
        paddingHorizontal: padH,
        borderRadius: 4,
        backgroundColor: isDark ? `${accent}33` : `${accent}22`,
        alignSelf: "flex-start",
        justifyContent: "center",
      }}
    >
      <Text
        style={{ fontSize: emojiSize, lineHeight: emojiSize + 4, includeFontPadding: false }}
      >
        {MOOD_EMOJIS[mood]}
      </Text>
      <Text
        numberOfLines={1}
        style={{
          fontSize,
          lineHeight: size === "sm" ? 14 : 16,
          fontWeight: "700",
          color: accent,
          includeFontPadding: false,
        }}
      >
        {MOOD_NAMES[mood]}
      </Text>
    </View>
  );
}
