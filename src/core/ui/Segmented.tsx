import { Pressable, Text, View } from "react-native";

import { P } from "@/core/theme/runtime";

/**
 * A segmented control, in this app's own colours.
 *
 * Not `@expo/ui`'s: the settings screen has five of these and they all sit
 * inside themed cards, so one that paints itself from the platform's palette
 * would be the only thing on the screen that did not follow the theme — which
 * is exactly the seam this feature exists to close.
 */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  disabled = false,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      style={{
        flexDirection: "row",
        borderRadius: 999,
        padding: 3,
        gap: 2,
        backgroundColor: P.surfaceElevated,
        borderWidth: 1,
        borderColor: P.border,
        opacity: disabled ? 0.45 : 1,
      }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected, disabled }}
            accessibilityLabel={option.label}
            disabled={disabled}
            onPress={() => onChange(option.value)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: selected ? P.accent : "transparent",
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: selected ? "700" : "500",
                color: selected ? P.accentContrast : P.textMuted,
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
