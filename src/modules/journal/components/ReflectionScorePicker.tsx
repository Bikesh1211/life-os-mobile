import { Pressable, ScrollView, Text, useColorScheme } from "react-native";

import {
  REFLECTION_SCORE_MAX,
  REFLECTION_SCORE_MIN,
} from "../constants";

const NUMBERS = Array.from(
  { length: REFLECTION_SCORE_MAX - REFLECTION_SCORE_MIN + 1 },
  (_, i) => REFLECTION_SCORE_MIN + i,
);

type ReflectionScorePickerProps = {
  value: number | null | undefined;
  onChange: (score: number | null) => void;
};

const SCORE_HUES = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#eab308",
  "#84cc16",
  "#22c55e",
  "#10b981",
  "#14b8a6",
  "#06b6d4",
  "#3b82f6",
];

export function ReflectionScorePicker({ value, onChange }: ReflectionScorePickerProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 6 }}
    >
      {NUMBERS.map((n) => {
        const selected = value === n;
        const accent = SCORE_HUES[n - 1];
        return (
          <Pressable
            key={n}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`Score ${n} of 10`}
            onPress={() => onChange(selected ? null : n)}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: selected
                ? accent
                : isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(0,0,0,0.05)",
              borderWidth: 1.5,
              borderColor: selected ? accent : isDark
                ? "rgba(255,255,255,0.08)"
                : "rgba(0,0,0,0.08)",
            }}
          >
            <Text
              style={{
                fontSize: 13,
                lineHeight: 16,
                fontWeight: selected ? "700" : "500",
                color: selected
                  ? "#ffffff"
                  : isDark
                    ? "#9ca3af"
                    : "#374151",
                includeFontPadding: false,
              }}
            >
              {n}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
