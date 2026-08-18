import { Pressable, Text, View } from "react-native";

import { CATEGORY_CONFIG, CATEGORY_ORDER } from "../constants";
import type { CountdownCategory } from "../types";
import { P, useColorScheme } from "@/core/theme/runtime";

type CategoryPickerProps = {
  value: CountdownCategory;
  onChange: (category: CountdownCategory) => void;
};

export function CategoryPicker({ value, onChange }: CategoryPickerProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      {CATEGORY_ORDER.map((c) => {
        const selected = value === c;
        const { label, color: accent, icon: Icon } = CATEGORY_CONFIG[c];
        return (
          <Pressable
            key={c}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={label}
            onPress={() => onChange(c)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: selected
                ? isDark
                  ? `${accent}33`
                  : `${accent}22`
                : P.surfaceElevated,
              borderWidth: 1,
              borderColor: selected ? accent : "transparent",
            }}
          >
            <Icon
              size={13}
              color={selected ? accent : P.textMuted}
              strokeWidth={2.25}
            />
            <Text
              numberOfLines={1}
              style={{
                fontSize: 12,
                lineHeight: 16,
                fontWeight: selected ? "700" : "500",
                color: selected ? accent : P.textPrimary,
                includeFontPadding: false,
              }}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
