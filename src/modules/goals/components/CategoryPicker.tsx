import { Pressable, Text, useColorScheme, View } from "react-native";

import { CATEGORY_COLORS, CATEGORY_NAMES } from "../constants";
import type { GoalCategory } from "../types";

const ORDER: GoalCategory[] = [
  "personal",
  "career",
  "education",
  "health",
  "finance",
  "relationships",
  "business",
  "creative",
];

type CategoryPickerProps = {
  value: GoalCategory | null;
  onChange: (category: GoalCategory | null) => void;
};

export function CategoryPicker({ value, onChange }: CategoryPickerProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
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
              paddingVertical: 6,
              borderRadius: 999,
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
    </View>
  );
}
