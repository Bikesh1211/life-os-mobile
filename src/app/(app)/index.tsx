import {
  BookOpen,
  Calendar,
  FileText,
  Flame,
  ListTodo,
  Notebook,
  Target,
} from "lucide-react-native";
import { ScrollView, Text, useColorScheme, View } from "react-native";

import { QuickLinkCard } from "@/components/hub/QuickLinkCard";
import { StatCard } from "@/components/hub/StatCard";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { APP_NAME } from "@/constants/app";
import { useChromeInsets } from "@/constants/chrome";

type QuickLink = {
  label: string;
  route: string;
  icon: typeof BookOpen;
  tone: "blue" | "cyan" | "grape" | "orange" | "teal" | "green";
};

const QUICK_LINKS: QuickLink[] = [
  { label: "Knowledge Vault", route: "/knowledge", icon: BookOpen, tone: "blue" },
  { label: "Tasks", route: "/tasks", icon: ListTodo, tone: "cyan" },
  { label: "Journal", route: "/journal", icon: Notebook, tone: "grape" },
  { label: "Timeline", route: "/timeline", icon: Calendar, tone: "orange" },
  { label: "Notes", route: "/notes", icon: FileText, tone: "teal" },
  { label: "Goals", route: "/goals", icon: Target, tone: "green" },
];

export default function Hub() {
  const { contentTop, contentBottom } = useChromeInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const bg = isDark ? "#0a0a15" : "#ffffff";
  const textPrimary = isDark ? "#ffffff" : "#111827";
  const textMuted = isDark ? "#9ca3af" : "#6b7280";
  const scroll = useScrollPublish();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: bg }}
      contentContainerStyle={{
        paddingTop: contentTop + 8,
        paddingBottom: contentBottom + 16,
        paddingHorizontal: 16,
        gap: 20,
      }}
      showsVerticalScrollIndicator={false}
      {...scroll}
    >
      <View>
        <Text style={{ fontSize: 24, fontWeight: "700", color: textPrimary }}>
Hub
        </Text>
        <Text
          style={{
            marginTop: 4,
            fontSize: 14,
            color: textMuted,
          }}
        >
          Welcome to {APP_NAME}
        </Text>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        <StatCard
          label="Tasks"
          value={0}
          breakdown="0 todo · 0 in progress · 0 done"
          icon={ListTodo}
          tone="blue"
        />
        <StatCard
          label="Habits"
          value={0}
          breakdown="0 done today · 0 pending · 0d streak"
          icon={Flame}
          tone="green"
        />
        <StatCard label="Goals" value="—" icon={Target} tone="violet" />
        <StatCard label="Events" value="—" icon={Calendar} tone="orange" />
      </View>

      <View>
        <Text
          style={{
            marginBottom: 12,
            fontSize: 14,
            fontWeight: "600",
            color: textMuted,
            textTransform: "uppercase",
            letterSpacing: 1,
          }}
        >
          Quick Links
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
          {QUICK_LINKS.map((q) => (
            <QuickLinkCard
              key={q.label}
              label={q.label}
              route={q.route}
              icon={q.icon}
              tone={q.tone}
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}