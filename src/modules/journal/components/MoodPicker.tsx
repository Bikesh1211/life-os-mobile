import { Pressable, Text, useColorScheme, View } from "react-native";

import { MOOD_COLORS, MOOD_EMOJIS, MOOD_NAMES, MOOD_ORDER } from "../constants";
import type { Mood } from "../types";

type MoodPickerProps = {
  value: Mood | null | undefined;
  onChange: (mood: Mood | null) => void;
};

export function MoodPicker({ value, onChange }: MoodPickerProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {MOOD_ORDER.map((m) => {
        const selected = value === m;
        const accent = MOOD_COLORS[m];
        return (
          <Pressable
            key={m}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`Mood ${MOOD_NAMES[m]}`}
            onPress={() => onChange(selected ? null : m)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingHorizontal: 10,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: selected
                ? isDark
                  ? `${accent}33`
                  : `${accent}22`
                : isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(0,0,0,0.05)",
              borderWidth: 1.5,
              borderColor: selected ? accent : "transparent",
            }}
          >
            <Text
              style={{
                fontSize: 22,
                lineHeight: 26,
                includeFontPadding: false,
              }}
            >
              {MOOD_EMOJIS[m]}
            </Text>
            <Text
              numberOfLines={1}
              style={{
                fontSize: 12,
                lineHeight: 16,
                fontWeight: selected ? "700" : "500",
                color: isDark ? "#ffffff" : "#111827",
                includeFontPadding: false,
              }}
            >
              {MOOD_NAMES[m]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
