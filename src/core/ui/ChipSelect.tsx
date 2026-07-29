import { Pressable, Text, View } from "react-native";

import { useTheme } from "./theme";

export type ChipOption<T extends string> = {
  value: T;
  label: string;
  color?: string;
};

type Props<T extends string> = {
  options: ChipOption<T>[];
  value: T | null;
  onChange: (value: T | null) => void;
  /** Allow tapping the selected chip to clear it. */
  clearable?: boolean;
  accessibilityLabelPrefix?: string;
};

/** Wrapping chip row — the native stand-in for a Mantine Select. */
export function ChipSelect<T extends string>({
  options,
  value,
  onChange,
  clearable = false,
  accessibilityLabelPrefix = "Select",
}: Props<T>) {
  const t = useTheme();

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      {options.map((option) => {
        const selected = value === option.value;
        const color = option.color ?? t.accent;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`${accessibilityLabelPrefix} ${option.label}`}
            onPress={() =>
              onChange(selected && clearable ? null : option.value)
            }
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 999,
              backgroundColor: selected ? `${color}22` : t.fieldBg,
              borderWidth: 1.5,
              borderColor: selected ? color : "transparent",
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: selected ? "700" : "500",
                color: selected ? color : t.fg,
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
