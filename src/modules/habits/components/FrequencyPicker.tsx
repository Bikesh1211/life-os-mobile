import { Pressable, Text, useColorScheme, View } from "react-native";

import { HABIT_FREQUENCIES } from "../types";
import { FREQUENCY_NAMES } from "../constants";
import type { HabitFrequency } from "../types";

type FrequencyPickerProps = {
  value: HabitFrequency;
  onChange: (frequency: HabitFrequency) => void;
};

export function FrequencyPicker({ value, onChange }: FrequencyPickerProps) {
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
