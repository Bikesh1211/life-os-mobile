import { Pressable, View } from "react-native";

import { PRESET_COLORS } from "../constants";
import { useColorScheme } from "@/core/theme/runtime";

const RING_LIGHT = "#111827";
const RING_DARK = "#ffffff";

type ColorPickerProps = {
  value: string;
  onChange: (color: string) => void;
};

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const ring = isDark ? RING_DARK : RING_LIGHT;

  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
      }}
    >
      {PRESET_COLORS.map((c) => {
        const selected = c.toLowerCase() === value.toLowerCase();
        return (
          <Pressable
            key={c}
            accessibilityRole="button"
            accessibilityLabel={`Color ${c}`}
            accessibilityState={{ selected }}
            onPress={() => onChange(c)}
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: c,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: selected ? 2 : 0,
              borderColor: ring,
            }}
          >
            {selected ? (
              <View
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  borderWidth: 2,
                  borderColor: "#ffffff",
                }}
              />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
