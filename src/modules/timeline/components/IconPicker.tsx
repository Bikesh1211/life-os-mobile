import { Pressable, Text, useColorScheme, View } from "react-native";

import { ICON_OPTIONS } from "../constants";

const ROW_GAP = 8;

type IconPickerProps = {
  value: string;
  onChange: (icon: string) => void;
};

export function IconPicker({ value, onChange }: IconPickerProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const selectedBg = isDark ? "rgba(59,130,246,0.18)" : "#dbeafe";
  const selectedBorder = isDark ? "#60a5fa" : "#3b82f6";
  const idleBg = isDark ? "rgba(255,255,255,0.04)" : "#f3f4f6";
  const idleFg = isDark ? "#9ca3af" : "#6b7280";

  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        gap: ROW_GAP,
      }}
    >
      {ICON_OPTIONS.map((opt) => {
        const selected = value === opt.value;
        const Icon = opt.Icon;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="button"
            accessibilityLabel={opt.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(opt.value)}
            style={{
              width: 48,
              height: 48,
              borderRadius: 8,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: selected ? selectedBg : idleBg,
              borderWidth: selected ? 1.5 : 1,
              borderColor: selected ? selectedBorder : "transparent",
            }}
          >
            <Icon size={22} color={selected ? selectedBorder : idleFg} />
          </Pressable>
        );
      })}
    </View>
  );
}

export type _TextSpacer = Text;
