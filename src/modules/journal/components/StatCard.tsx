import type { ReactNode } from "react";
import { Text, useColorScheme, View } from "react-native";

type Props = {
  icon: ReactNode;
  label: string;
  value: string | number;
  tint: string;
};

export function StatCard({ icon, label, value, tint }: Props) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";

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
