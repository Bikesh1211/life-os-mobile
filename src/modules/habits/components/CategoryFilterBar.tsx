import { Pressable, ScrollView, Text, useColorScheme } from "react-native";

import {
  CATEGORY_COLORS,
  CATEGORY_NAMES,
} from "../constants";
import type { HabitCategory } from "../types";

const ALL_LABEL = "All";

const ORDER: HabitCategory[] = [
  "health",
  "fitness",
  "mindfulness",
  "reading",
  "learning",
  "productivity",
  "finance",
  "social",
  "creative",
];

type CategoryFilterBarProps = {
  value: HabitCategory | "all";
  onChange: (category: HabitCategory | "all") => void;
};

export function CategoryFilterBar({
  value,
  onChange,
}: CategoryFilterBarProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0 }}
      contentContainerStyle={{
        paddingHorizontal: 16,
        gap: 6,
        alignItems: "center",
      }}
    >
      <FilterChip
        label={ALL_LABEL}
        active={value === "all"}
        accent="#3b82f6"
        isDark={isDark}
        onPress={() => onChange("all")}
      />
      {ORDER.map((c) => (
        <FilterChip
          key={c}
          label={CATEGORY_NAMES[c]}
          active={value === c}
          accent={CATEGORY_COLORS[c]}
          isDark={isDark}
          onPress={() => onChange(c)}
        />
      ))}
    </ScrollView>
  );
}

function FilterChip({
  label,
  active,
  accent,
  isDark,
  onPress,
}: {
  label: string;
  active: boolean;
  accent: string;
  isDark: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`Filter ${label}`}
      onPress={onPress}
      style={{
        height: 32,
        paddingHorizontal: 12,
        borderRadius: 999,
        backgroundColor: active
          ? isDark
            ? `${accent}33`
            : `${accent}22`
          : isDark
            ? "rgba(255,255,255,0.06)"
            : "rgba(0,0,0,0.05)",
        borderWidth: 1,
        borderColor: active ? accent : "transparent",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        numberOfLines={1}
        style={{
          fontSize: 12,
          lineHeight: 14,
          fontWeight: "600",
          color: active ? accent : isDark ? "#9ca3af" : "#6b7280",
          includeFontPadding: false,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
