import { Pressable, Text, View } from "react-native";

import { TYPE_COLORS, TYPE_NAMES } from "../constants";
import type { GoalType } from "../types";
import { P, useThemePaint } from "@/core/theme/runtime";

type TypePickerProps = {
  value: GoalType;
  onChange: (type: GoalType) => void;
};

export function TypePicker({ value, onChange }: TypePickerProps) {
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
      {(["short-term", "long-term"] as GoalType[]).map((t) => {
        const active = t === value;
        const accent = TYPE_COLORS[t];
        return (
          <Pressable
            key={t}
            accessibilityRole="button"
            accessibilityLabel={TYPE_NAMES[t]}
            accessibilityState={{ selected: active }}
            onPress={() => onChange(t)}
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
              {TYPE_NAMES[t]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
