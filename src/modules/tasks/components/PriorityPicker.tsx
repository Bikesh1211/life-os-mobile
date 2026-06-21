import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import { PRIORITY_COLORS, PRIORITY_NAMES, PRIORITY_ORDER } from "../constants";
import type { TaskPriority } from "../types";

type PriorityPickerProps = {
  value: TaskPriority;
  onChange: (priority: TaskPriority) => void;
};

export function PriorityPicker({ value, onChange }: PriorityPickerProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8 }}
    >
      {PRIORITY_ORDER.map((p) => {
        const active = p === value;
        const accent = PRIORITY_COLORS[p];
        return (
          <Pressable
            key={p}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Priority ${PRIORITY_NAMES[p]}`}
            onPress={() => onChange(p)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 10,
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
            <View
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: accent,
              }}
            />
            <Text
              numberOfLines={1}
              style={{
                fontSize: 13,
                lineHeight: 17,
                fontWeight: active ? "700" : "500",
                color: isDark ? "#ffffff" : "#111827",
                includeFontPadding: false,
              }}
            >
              {PRIORITY_NAMES[p]}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
