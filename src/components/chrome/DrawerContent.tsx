import { useRouter } from "expo-router";
import {
  BookOpen,
  FileText,
  Flame,
  Heart,
  ListTodo,
  LogOut,
  Music2,
  Notebook,
  Plane,
  Target,
  User,
  type LucideIcon,
} from "lucide-react-native";
import { Pressable, ScrollView, Text, useColorScheme, View } from "react-native";

import { APP_NAME, APP_NAME_SHORT } from "@/constants/app";
import { useSession } from "@/core/auth/use-session";
import { useAppShellStore } from "@/core/stores/app-shell-store";

type DrawerItem = {
  label: string;
  route: string;
  icon: LucideIcon;
};

type DrawerGroup = {
  label: string;
  items: DrawerItem[];
};

const GROUPS: DrawerGroup[] = [
  {
    label: "Account",
    items: [{ label: "Profile", route: "/profile", icon: User }],
  },
  {
    label: "Knowledge & Creation",
    items: [
      { label: "Knowledge Vault", route: "/knowledge", icon: BookOpen },
      { label: "Tasks", route: "/tasks", icon: ListTodo },
      { label: "Journal", route: "/journal", icon: Notebook },
      { label: "Notes", route: "/notes", icon: FileText },
      { label: "Goals", route: "/goals", icon: Target },
    ],
  },
  {
    label: "Health & Lifestyle",
    items: [
      { label: "Habits", route: "/habits", icon: Flame },
      { label: "Wellness", route: "/wellness", icon: Heart },
      { label: "Travel", route: "/travel", icon: Plane },
    ],
  },
  {
    label: "Music",
    items: [{ label: "Memories", route: "/music/memories", icon: Music2 }],
  },
];

const ACTIVE_BLUE = "#3b82f6";

export function DrawerContent() {
  const router = useRouter();
  const closeDrawer = useAppShellStore((s) => s.closeDrawer);
  const { session, signOut } = useSession();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const textPrimary = isDark ? "#ffffff" : "#111827";
  const textMuted = isDark ? "#9ca3af" : "#6b7280";
  const pressOverlay = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)";
  const divider = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";

  const handleSignOut = async () => {
    closeDrawer();
    await signOut();
    router.replace("/sign-in");
  };

  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 12,
        }}
      >
        <View
          style={{
            width: 28,
            height: 28,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 8,
            backgroundColor: ACTIVE_BLUE,
          }}
        >
          <Text style={{ fontSize: 10, fontWeight: "700", color: "#ffffff" }}>
            {APP_NAME_SHORT.charAt(0)}
          </Text>
        </View>
        <Text
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: textPrimary,
          }}
        >
          {APP_NAME}
        </Text>
      </View>

      <ScrollView style={{ flex: 1, paddingHorizontal: 8 }}>
        {GROUPS.map((group) => (
          <View key={group.label} style={{ marginBottom: 8 }}>
            <Text
              style={{
                paddingHorizontal: 12,
                paddingTop: 12,
                paddingBottom: 6,
                fontSize: 10,
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: 1.2,
                color: textMuted,
              }}
            >
              {group.label}
            </Text>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <Pressable
                  key={item.label}
                  onPress={() => {
                    closeDrawer();
                    router.navigate(item.route as never);
                  }}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    backgroundColor: pressed ? pressOverlay : "transparent",
                  })}
                >
                  <Icon size={18} strokeWidth={1.75} color={textPrimary} />
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "500",
                      color: textPrimary,
                    }}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>

      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 16,
          borderTopWidth: 1,
          borderTopColor: divider,
          gap: 8,
        }}
      >
        {session?.user?.email ? (
          <Text
            style={{
              fontSize: 12,
              color: textMuted,
              paddingHorizontal: 4,
            }}
            numberOfLines={1}
          >
            {session.user.email}
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          onPress={handleSignOut}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 10,
            backgroundColor: pressed ? pressOverlay : "transparent",
          })}
        >
          <LogOut size={18} strokeWidth={1.75} color={textPrimary} />
          <Text
            style={{
              fontSize: 14,
              fontWeight: "500",
              color: textPrimary,
            }}
          >
            Sign out
          </Text>
        </Pressable>
      </View>
    </View>
  );
}