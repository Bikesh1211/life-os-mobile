import { Pressable, Text, View } from "react-native";

import {
  DIFFICULTY_COLORS,
  DIFFICULTY_NAMES,
  DIFFICULTY_ORDER,
} from "../constants";
import type { Difficulty } from "../types";
import { P, useThemePaint } from "@/core/theme/runtime";

type DifficultyPickerProps = {
  value: Difficulty;
  onChange: (difficulty: Difficulty) => void;
};

export function DifficultyPicker({ value, onChange }: DifficultyPickerProps) {
  useThemePaint();
  const trackBg = P.surfaceElevated;
  const activeBg = P.surfaceElevated;
  const idleText = P.textMuted;
  const activeText = P.textPrimary;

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
