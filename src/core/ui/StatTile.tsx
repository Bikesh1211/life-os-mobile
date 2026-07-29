import type { ReactNode } from "react";
import { Text, View } from "react-native";

import { useTheme } from "./theme";

type Props = {
  icon: ReactNode;
  label: string;
  value: string | number;
  tint: string;
};

/** Compact metric tile used across module dashboards. */
export function StatTile({ icon, label, value, tint }: Props) {
  const t = useTheme();

  return (
    <View
      style={{
        flex: 1,
        minWidth: 84,
        backgroundColor: t.cardBg,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: t.border,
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
      <Text numberOfLines={1} style={{ fontSize: 18, fontWeight: "800", color: t.fg }}>
        {value}
      </Text>
      <Text numberOfLines={1} style={{ fontSize: 10, color: t.muted }}>
        {label}
      </Text>
    </View>
  );
}
