import { Pressable, Text, View } from "react-native";

import { ICON_OPTIONS } from "../constants";
import { P, useThemePaint } from "@/core/theme/runtime";

const ROW_GAP = 8;

type IconPickerProps = {
  value: string;
  onChange: (icon: string) => void;
};

export function IconPicker({ value, onChange }: IconPickerProps) {
  useThemePaint();
  const selectedBg = P.accentSubtle;
  const selectedBorder = P.accent;
  const idleBg = P.surfaceElevated;
  const idleFg = P.textMuted;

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
