import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { P, useThemePaint } from "@/core/theme/runtime";

type Props = {
  icon: ReactNode;
  label: string;
  value: string | number;
  tint: string;
};

export function StatCard({ icon, label, value, tint }: Props) {
  useThemePaint();
  const cardBg = P.surface;
  const border = P.border;
  const fg = P.textPrimary;
  const muted = P.textMuted;

  return (
    <View
      style={{
        flex: 1,
        minWidth: 84,
        backgroundColor: cardBg,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: border,
        paddingVertical: 12,
        paddingHorizontal: 10,
        gap: 4,
      }}
    >
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: 8,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: `${tint}1f`,
        }}
      >
        {icon}
      </View>
      <Text
        numberOfLines={1}
        style={{ fontSize: 18, fontWeight: "800", color: fg }}
      >
        {value}
      </Text>
      <Text numberOfLines={1} style={{ fontSize: 10, color: muted }}>
        {label}
      </Text>
    </View>
  );
}
