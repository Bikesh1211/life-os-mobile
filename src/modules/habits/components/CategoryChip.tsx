import { Text, View } from "react-native";

import { CATEGORY_COLORS, CATEGORY_NAMES } from "../constants";
import type { HabitCategory } from "../types";
import { useColorScheme } from "@/core/theme/runtime";

type CategoryChipProps = {
  category: HabitCategory;
};

export function CategoryChip({ category }: CategoryChipProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const accent = CATEGORY_COLORS[category];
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
        {CATEGORY_NAMES[category]}
      </Text>
    </View>
  );
}
