import { type LucideIcon } from "lucide-react-native";
import { Text, View } from "react-native";
import { P, useThemePaint } from "@/core/theme/runtime";

type EmptyStateProps = {
  icon: LucideIcon | React.ComponentType<{ size?: number; color?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  useThemePaint();
  const bg = P.surfaceElevated;

  return (
    <View
      style={{
        alignItems: "center",
        justifyContent: "center",
        padding: 32,
        gap: 12,
      }}
    >
      <View
        style={{
          width: 60,
          height: 60,
          borderRadius: 30,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: bg,
        }}
      >
        <Icon size={28} color={P.textMuted} />
      </View>
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: P.textPrimary,
          textAlign: "center",
        }}
      >
        {title}
      </Text>
      {description ? (
        <Text
          style={{
            fontSize: 13,
            color: P.textMuted,
            textAlign: "center",
            lineHeight: 18,
            maxWidth: 320,
          }}
        >
          {description}
        </Text>
      ) : null}
      {action ? <View style={{ marginTop: 8 }}>{action}</View> : null}
    </View>
  );
}