import { Pressable, Text, View } from "react-native";

import { STATUS_COLORS, STATUS_NAMES } from "../constants";
import type { GoalStatus } from "../types";
import { P, useThemePaint } from "@/core/theme/runtime";

type StatusPickerProps = {
  value: GoalStatus;
  onChange: (status: GoalStatus) => void;
};

const ORDER: GoalStatus[] = ["draft", "active", "completed", "cancelled"];

export function StatusPicker({ value, onChange }: StatusPickerProps) {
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
      {ORDER.map((s) => {
        const active = s === value;
        const accent = STATUS_COLORS[s];
        return (
          <Pressable
            key={s}
            accessibilityRole="button"
            accessibilityLabel={STATUS_NAMES[s]}
            accessibilityState={{ selected: active }}
            onPress={() => onChange(s)}
            style={{
              flex: 1,
              paddingVertical: 8,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 8,
              backgroundColor: active ? activeBg : "transparent",
              flexDirection: "row",
              gap: 4,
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
                fontSize: 11,
                lineHeight: 15,
                fontWeight: active ? "700" : "500",
                color: active ? activeText : idleText,
                includeFontPadding: false,
              }}
            >
              {STATUS_NAMES[s]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
