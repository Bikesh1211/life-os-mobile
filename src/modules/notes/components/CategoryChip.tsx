import { Text, View } from "react-native";

import { CATEGORY_COLORS, CATEGORY_NAMES } from "../constants";
import type { NoteCategory } from "../types";
import { useColorScheme } from "@/core/theme/runtime";

type CategoryChipProps = {
  category: NoteCategory;
  size?: "sm" | "md";
};

export function CategoryChip({ category, size = "sm" }: CategoryChipProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const accent = CATEGORY_COLORS[category];
  const fontSize = size === "sm" ? 10 : 12;
  const padV = size === "sm" ? 2 : 4;
  const padH = size === "sm" ? 6 : 8;

  return (
    <View
      style={{
        paddingVertical: padV,
        paddingHorizontal: padH,
        borderRadius: 4,
        backgroundColor: isDark ? `${accent}33` : `${accent}22`,
        alignSelf: "flex-start",
        justifyContent: "center",
      }}
    >
      <Text
        numberOfLines={1}
        style={{
          fontSize,
          lineHeight: size === "sm" ? 14 : 16,
          fontWeight: "700",
          color: accent,
          letterSpacing: 0.4,
          textTransform: "uppercase",
          includeFontPadding: false,
        }}
      >
        {CATEGORY_NAMES[category]}
      </Text>
    </View>
  );
}
