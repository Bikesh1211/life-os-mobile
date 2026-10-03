import {
  Activity,
  CircleCheck,
  History,
  Repeat,
  Star,
  Target,
} from "lucide-react-native";
import { Text, useColorScheme, View } from "react-native";

const EVENT_CONFIG: Record<
  string,
  { icon: typeof CircleCheck; color: string; label: string }
> = {
  habit_completed: { icon: CircleCheck, color: "#22c55e", label: "Habit completed" },
  task_completed: { icon: Target, color: "#3b82f6", label: "Task completed" },
  routine_completed: { icon: Repeat, color: "#8b5cf6", label: "Routine completed" },
  achievement_bonus: { icon: Star, color: "#f59e0b", label: "Achievement bonus" },
  badge_bonus: { icon: Star, color: "#f97316", label: "Badge bonus" },
  challenge_completed: { icon: Star, color: "#14b8a6", label: "Challenge completed" },
};

export function ActivityTimeline() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const tileBg = isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)";

  return (
    <View
      style={{
        backgroundColor: cardBg,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: border,
        padding: 16,
        gap: 12,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <History size={16} color="#f59e0b" />
        <Text style={{ fontSize: 14, fontWeight: "600", color: fg }}>
          Recent Activity
        </Text>
      </View>

      <View
        style={{
          alignItems: "center",
          paddingVertical: 28,
          paddingHorizontal: 16,
          borderRadius: 12,
          backgroundColor: tileBg,
          gap: 6,
        }}
      >
        <Activity size={26} color={muted} style={{ opacity: 0.6 }} />
        <Text style={{ fontSize: 13, color: fg, fontWeight: "600" }}>
          No activity yet
        </Text>
        <Text
          style={{
            fontSize: 12,
            color: muted,
            textAlign: "center",
            lineHeight: 16,
          }}
        >
          Every habit, task, and routine you complete will show up here as an
          XP-earning event.
        </Text>
      </View>
    </View>
  );
}

export const _EVENT_CONFIG = EVENT_CONFIG;
