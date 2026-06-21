import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import {
  CATEGORY_COLORS,
  CATEGORY_NAMES,
} from "../constants";
import type { HabitCategory } from "../types";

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

type HabitCategoryPickerProps = {
  value: HabitCategory | null;
  onChange: (category: HabitCategory | null) => void;
};

export function HabitCategoryPicker({
  value,
  onChange,
}: HabitCategoryPickerProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 6 }}
    >
      {ORDER.map((c) => {
        const selected = value === c;
        const accent = CATEGORY_COLORS[c];
        return (
          <Pressable
            key={c}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={CATEGORY_NAMES[c]}
            onPress={() => onChange(selected ? null : c)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: selected
                ? isDark
                  ? `${accent}33`
                  : `${accent}22`
                : isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(0,0,0,0.05)",
              borderWidth: 1,
              borderColor: selected ? accent : "transparent",
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontSize: 12,
                lineHeight: 16,
                fontWeight: selected ? "700" : "500",
                color: selected ? accent : isDark ? "#ffffff" : "#111827",
                includeFontPadding: false,
              }}
            >
              {CATEGORY_NAMES[c]}
            </Text>
          </Pressable>
        );
      })}
      <View style={{ width: 4 }} />
    </ScrollView>
  );
}
