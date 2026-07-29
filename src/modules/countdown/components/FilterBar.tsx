import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import { ACCENT, FILTER_CONFIG, FILTER_ORDER } from "../constants";
import type { CountdownFilter } from "../types";

type FilterBarProps = {
  value: CountdownFilter;
  onChange: (filter: CountdownFilter) => void;
  counts?: Partial<Record<CountdownFilter, number>>;
};

export function FilterBar({ value, onChange, counts }: FilterBarProps) {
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
      {FILTER_ORDER.map((f) => {
        const active = f === value;
        const { label, icon: Icon } = FILTER_CONFIG[f];
        const count = counts?.[f];
        return (
          <Pressable
            key={f}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Filter ${label}`}
            onPress={() => onChange(f)}
            style={{
              height: 32,
              paddingHorizontal: 12,
              borderRadius: 999,
              backgroundColor: active
                ? isDark
                  ? `${ACCENT}33`
                  : `${ACCENT}22`
                : isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(0,0,0,0.05)",
              borderWidth: 1,
              borderColor: active ? ACCENT : "transparent",
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Icon
              size={13}
              color={active ? ACCENT : isDark ? "#9ca3af" : "#6b7280"}
              strokeWidth={2.25}
            />
            <Text
              numberOfLines={1}
              style={{
                fontSize: 12,
                lineHeight: 14,
                fontWeight: "600",
                color: active ? ACCENT : isDark ? "#9ca3af" : "#6b7280",
                includeFontPadding: false,
              }}
            >
              {label}
            </Text>
            {count !== undefined ? (
              <View
                style={{
                  minWidth: 18,
                  paddingHorizontal: 5,
                  paddingVertical: 1,
                  borderRadius: 999,
                  alignItems: "center",
                  backgroundColor: active
                    ? `${ACCENT}33`
                    : isDark
                      ? "rgba(255,255,255,0.08)"
                      : "rgba(0,0,0,0.06)",
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    lineHeight: 14,
                    fontWeight: "700",
                    color: active ? ACCENT : isDark ? "#9ca3af" : "#6b7280",
                    includeFontPadding: false,
                  }}
                >
                  {count}
                </Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
