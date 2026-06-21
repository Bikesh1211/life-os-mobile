import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import { MOOD_COLORS, MOOD_EMOJIS, MOOD_NAMES, MOOD_ORDER } from "../constants";
import type { Mood } from "../types";

type MoodFilter = "all" | Mood;

const ALL_LABEL = "All";
const ORDER: MoodFilter[] = ["all", ...MOOD_ORDER];

type MoodFilterBarProps = {
  value: MoodFilter;
  onChange: (mood: MoodFilter) => void;
};

export function MoodFilterBar({ value, onChange }: MoodFilterBarProps) {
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
      {ORDER.map((m) => {
        const active = m === value;
        const isAll = m === "all";
        const accent = isAll ? "#3b82f6" : MOOD_COLORS[m];
        const label = isAll ? ALL_LABEL : MOOD_NAMES[m];
        return (
          <Pressable
            key={m}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Filter ${label}`}
            onPress={() => onChange(m)}
            style={{
              height: 32,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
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
            }}
          >
            {!isAll ? (
              <Text style={{ fontSize: 12 }}>{MOOD_EMOJIS[m]}</Text>
            ) : null}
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
      })}
      <View style={{ width: 4 }} />
    </ScrollView>
  );
}
