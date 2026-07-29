import { View } from "react-native";

import { useTheme } from "./theme";

type Props = {
  /** 0–100. */
  value: number;
  color: string;
  height?: number;
  trackColor?: string;
};

export function ProgressBar({ value, color, height = 6, trackColor }: Props) {
  const t = useTheme();
  return (
    <View
      style={{
        height,
        borderRadius: height / 2,
        backgroundColor: trackColor ?? t.fieldBg,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          width: `${Math.max(0, Math.min(100, value))}%`,
          height: "100%",
          borderRadius: height / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}
