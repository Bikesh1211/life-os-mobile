import { Check, X } from "lucide-react-native";
import { ActivityIndicator, Pressable, Text, useColorScheme, View } from "react-native";

type MilestoneRowProps = {
  id: string;
  title: string;
  completed: boolean;
  onToggle: (next: boolean) => void;
  onDelete: () => void;
  toggling?: boolean;
};

export function MilestoneRow({
  title,
  completed,
  onToggle,
  onDelete,
  toggling,
}: MilestoneRowProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const subtleIcon = isDark ? "#6b7280" : "#9ca3af";
  const completeColor = "#22c55e";

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
      }}
    >
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: completed }}
        accessibilityLabel={
          completed
            ? `Mark "${title}" as not done`
            : `Mark "${title}" as done`
        }
        onPress={() => onToggle(!completed)}
        disabled={toggling}
        hitSlop={6}
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          borderWidth: 2,
          borderColor: completed
            ? completeColor
            : isDark
              ? "rgba(255,255,255,0.20)"
              : "rgba(0,0,0,0.20)",
          backgroundColor: completed ? completeColor : "transparent",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {toggling ? (
          <ActivityIndicator size="small" color={completed ? "#ffffff" : completeColor} />
        ) : completed ? (
          <Check size={12} color="#ffffff" strokeWidth={3} />
        ) : null}
      </Pressable>

      <Text
        numberOfLines={2}
        style={{
          flex: 1,
          fontSize: 13,
          color: completed ? muted : fg,
          textDecorationLine: completed ? "line-through" : "none",
        }}
      >
        {title}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete milestone ${title}`}
        onPress={onDelete}
        hitSlop={6}
        style={{ padding: 4 }}
      >
        <X size={14} color={subtleIcon} />
      </Pressable>
    </View>
  );
}
