import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import {
  STATUS_COLORS,
  STATUS_NAMES,
  VISIBLE_STATUSES_FOR_FILTER,
} from "../constants";
import type { GoalStatus } from "../types";

const ALL_LABEL = "All";
type StatusFilter = "all" | GoalStatus;
const ORDER: StatusFilter[] = ["all", ...VISIBLE_STATUSES_FOR_FILTER];

type StatusFilterBarProps = {
  value: StatusFilter;
  onChange: (filter: StatusFilter) => void;
};

export function StatusFilterBar({ value, onChange }: StatusFilterBarProps) {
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
      {ORDER.map((s) => {
        const active = s === value;
        const isAll = s === "all";
        const accent = isAll ? "#3b82f6" : STATUS_COLORS[s];
        const label = isAll ? ALL_LABEL : STATUS_NAMES[s];
        return (
          <Pressable
            key={s}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Filter ${label}`}
            onPress={() => onChange(s)}
            style={{
              height: 32,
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
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            {!isAll ? (
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: accent,
                }}
              />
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
    </ScrollView>
  );
}
