import { ListChecks, Repeat, Star, Target } from "lucide-react-native";
import { Text, useColorScheme, View } from "react-native";

import type {
  GoalStats,
  HabitStats,
  RoutineStats,
  TaskStats,
} from "../_types";

const GREEN = "#22c55e";
const BLUE = "#3b82f6";
const VIOLET = "#8b5cf6";
const TEAL = "#14b8a6";

type StatisticsGridProps = {
  habits: HabitStats;
  routines: RoutineStats;
  tasks: TaskStats;
  goals: GoalStats;
};

export function StatisticsGrid({ habits, routines, tasks, goals }: StatisticsGridProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
      <StatCard
        bg={cardBg}
        border={border}
        fg={fg}
        muted={muted}
        label="Habits Completed"
        value={habits?.totalCompletions ?? 0}
        subtitle={`${habits?.totalHabits ?? 0} total habits`}
        Icon={ListChecks}
        accent={GREEN}
      />
      <StatCard
        bg={cardBg}
        border={border}
        fg={fg}
        muted={muted}
        label="Tasks Done"
        value={tasks?.done ?? 0}
        subtitle={`${tasks?.todo ?? 0} remaining`}
        Icon={Target}
        accent={BLUE}
      />
      <StatCard
        bg={cardBg}
        border={border}
        fg={fg}
        muted={muted}
        label="Routines Completed"
        value={routines?.totalCompleted ?? 0}
        subtitle={`${routines?.routineCount ?? 0} routines`}
        Icon={Repeat}
        accent={VIOLET}
      />
      <StatCard
        bg={cardBg}
        border={border}
        fg={fg}
        muted={muted}
        label="Goals Completed"
        value={goals.completed}
        subtitle={`${goals.active} active`}
        Icon={Star}
        accent={TEAL}
      />
    </View>
  );
}

function StatCard({
  bg,
  border,
  fg,
  muted,
  label,
  value,
  subtitle,
  Icon,
  accent,
}: {
  bg: string;
  border: string;
  fg: string;
  muted: string;
  label: string;
  value: number;
  subtitle: string;
  Icon: typeof ListChecks;
  accent: string;
}) {
  return (
    <View
      style={{
        flexBasis: "48%",
        flexGrow: 1,
        backgroundColor: bg,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: border,
        padding: 12,
        flexDirection: "row",
        gap: 10,
        alignItems: "center",
      }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 10,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: `${accent}22`,
        }}
      >
        <Icon size={20} color={accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 10, color: muted, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5 }}>
          {label}
        </Text>
        <Text style={{ fontSize: 22, fontWeight: "800", color: fg, lineHeight: 24 }}>
          {value}
        </Text>
        <Text style={{ fontSize: 11, color: muted }}>{subtitle}</Text>
      </View>
    </View>
  );
}
