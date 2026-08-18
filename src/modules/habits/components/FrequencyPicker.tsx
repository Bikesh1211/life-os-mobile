import { Pressable, Text, View } from "react-native";

import { HABIT_FREQUENCIES } from "../types";
import { FREQUENCY_NAMES } from "../constants";
import type { HabitFrequency } from "../types";
import { P, useThemePaint } from "@/core/theme/runtime";

type FrequencyPickerProps = {
  value: HabitFrequency;
  onChange: (frequency: HabitFrequency) => void;
};

export function FrequencyPicker({ value, onChange }: FrequencyPickerProps) {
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
      {HABIT_FREQUENCIES.map((f) => {
        const active = f === value;
        return (
          <Pressable
            key={f}
            accessibilityRole="button"
            accessibilityLabel={FREQUENCY_NAMES[f]}
            accessibilityState={{ selected: active }}
            onPress={() => onChange(f)}
            style={{
              flex: 1,
              paddingVertical: 8,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 8,
              backgroundColor: active ? activeBg : "transparent",
            }}
          >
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
              {FREQUENCY_NAMES[f]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
