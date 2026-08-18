import { Text, View } from "react-native";

import { categoryConfig } from "../constants";
import { useColorScheme } from "@/core/theme/runtime";

type CategoryChipProps = {
  category: string;
  /** Overrides the category's default colour (from `event.color`). */
  color?: string | null;
};

export function CategoryChip({ category, color }: CategoryChipProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const config = categoryConfig(category);
  const accent = color || config.color;
  const Icon = config.icon;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 999,
        backgroundColor: isDark ? `${accent}26` : `${accent}1a`,
      }}
    >
      <Icon size={11} color={accent} strokeWidth={2.5} />
      <Text
        numberOfLines={1}
        style={{
          fontSize: 10,
          lineHeight: 14,
          fontWeight: "700",
          color: accent,
          letterSpacing: 0.3,
          textTransform: "uppercase",
          includeFontPadding: false,
        }}
      >
        {config.label}
      </Text>
    </View>
  );
}
