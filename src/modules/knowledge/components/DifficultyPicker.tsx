import { Pressable, Text, useColorScheme, View } from "react-native";

import {
  DIFFICULTY_COLORS,
  DIFFICULTY_NAMES,
  DIFFICULTY_ORDER,
} from "../constants";
import type { Difficulty } from "../types";

type DifficultyPickerProps = {
  value: Difficulty;
  onChange: (difficulty: Difficulty) => void;
};

export function DifficultyPicker({ value, onChange }: DifficultyPickerProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const trackBg = isDark ? "rgba(255,255,255,0.06)" : "#f3f4f6";
  const activeBg = isDark ? "#1f2937" : "#ffffff";
  const idleText = isDark ? "#9ca3af" : "#6b7280";
  const activeText = isDark ? "#ffffff" : "#111827";

  return (
    <View
      style={{
        flexDirection: "row",
        borderRadius: 10,
        padding: 3,
        backgroundColor: trackBg,
      }}
    >
      {DIFFICULTY_ORDER.map((d) => {
        const active = d === value;
        const accent = DIFFICULTY_COLORS[d];
        return (
          <Pressable
            key={d}
            accessibilityRole="button"
            accessibilityLabel={DIFFICULTY_NAMES[d]}
            accessibilityState={{ selected: active }}
            onPress={() => onChange(d)}
            style={{
              flex: 1,
              paddingVertical: 8,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 8,
              backgroundColor: active ? activeBg : "transparent",
              flexDirection: "row",
              gap: 6,
            }}
          >
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: active ? accent : idleText,
              }}
            />
            <Text
              numberOfLines={1}
              style={{
                fontSize: 12,
                lineHeight: 16,
                fontWeight: active ? "700" : "500",
                color: active ? activeText : idleText,
                includeFontPadding: false,
              }}
            >
              {DIFFICULTY_NAMES[d]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
