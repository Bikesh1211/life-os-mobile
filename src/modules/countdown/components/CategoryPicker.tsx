import { Pressable, Text, useColorScheme, View } from "react-native";

import { CATEGORY_CONFIG, CATEGORY_ORDER } from "../constants";
import type { CountdownCategory } from "../types";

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
                : isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(0,0,0,0.05)",
              borderWidth: 1,
              borderColor: selected ? accent : "transparent",
            }}
          >
            <Icon
              size={13}
              color={selected ? accent : isDark ? "#9ca3af" : "#6b7280"}
              strokeWidth={2.25}
            />
            <Text
              numberOfLines={1}
              style={{
                fontSize: 12,
                lineHeight: 16,
                fontWeight: selected ? "700" : "500",
                color: selected ? accent : isDark ? "#ffffff" : "#111827",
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
