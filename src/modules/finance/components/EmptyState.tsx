import { type LucideIcon } from "lucide-react-native";
import { Text, useColorScheme, View } from "react-native";

type EmptyStateProps = {
  icon: LucideIcon | React.ComponentType<{ size?: number; color?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)";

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
        <Icon size={28} color={isDark ? "#9ca3af" : "#6b7280"} />
      </View>
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: isDark ? "#ffffff" : "#111827",
          textAlign: "center",
        }}
      >
        {title}
      </Text>
      {description ? (
        <Text
          style={{
            fontSize: 13,
            color: isDark ? "#9ca3af" : "#6b7280",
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