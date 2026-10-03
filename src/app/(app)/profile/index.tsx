import { useRouter } from "expo-router";
import {
  ChevronLeft,
  LogOut,
  Mail,
  Settings as SettingsIcon,
} from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useChromeInsets } from "@/constants/chrome";

import { useProfileData } from "@/features/profile/use-profile-data";
import { AchievementGallery } from "@/features/profile/components/AchievementGallery";
import { ActivityTimeline } from "@/features/profile/components/ActivityTimeline";
import { BadgeCollection } from "@/features/profile/components/BadgeCollection";
import { InsightCards } from "@/features/profile/components/InsightCards";
import { ProfileHero } from "@/features/profile/components/ProfileHero";
import { StatisticsGrid } from "@/features/profile/components/StatisticsGrid";
import { StreakSection } from "@/features/profile/components/StreakSection";
import { XPLevelSection } from "@/features/profile/components/XPLevelSection";

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading } = useProfileData();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentBottom } = useChromeInsets();
  const [signedOut, setSignedOut] = useState(false);

  const handleSignOut = () => {
    Alert.alert("Sign out?", "You'll need to sign in again to use Life OS.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          setSignedOut(true);
          try {
            const { getSupabase } = await import("@/core/supabase/client");
            await getSupabase().auth.signOut();
            router.replace("/sign-in" as never);
          } catch (e) {
            setSignedOut(false);
            Alert.alert(
              "Sign out failed",
              e instanceof Error ? e.message : "Unknown error",
            );
          }
        },
      },
    ]);
  };

  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? "#0a0a15" : "#ffffff" }}>
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 16,
          paddingBottom: 8,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => router.back()}
          hitSlop={8}
          style={{
            width: 36,
            height: 36,
            borderRadius: 999,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: fieldBg,
          }}
        >
          <ChevronLeft size={20} color={fg} />
        </Pressable>
        <Text style={{ fontSize: 20, fontWeight: "700", color: fg }}>Profile</Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: contentBottom + 24,
          gap: 16,
        }}
      >
        {isLoading ? (
          <View style={{ paddingVertical: 40, alignItems: "center" }}>
            <ActivityIndicator size="small" color="#3b82f6" />
          </View>
        ) : (
          <>
            <ProfileHero
              fullName={data.user.fullName}
              email={data.user.email}
              imageUrl={data.user.imageUrl}
              level={data.gamification.levelInfo.level}
              totalXp={data.gamification.levelInfo.totalXp}
              progress={data.gamification.levelInfo.progress}
              createdAt={data.user.createdAt}
            />

            <XPLevelSection
              levelInfo={data.gamification.levelInfo}
              metrics={data.gamification.metrics}
            />

            <StatisticsGrid
              habits={data.habits}
              routines={data.routines}
              tasks={data.tasks}
              goals={data.goals}
            />

            <StreakSection metrics={data.gamification.metrics} />

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              <View style={{ flexBasis: "48%", flexGrow: 1 }}>
                <AchievementGallery achievements={data.gamification.achievements} />
              </View>
              <View style={{ flexBasis: "48%", flexGrow: 1 }}>
                <BadgeCollection badges={data.gamification.badges} />
              </View>
            </View>

            <ActivityTimeline />

            <InsightCards />

            {data.user.email ? (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderRadius: 12,
                  backgroundColor: fieldBg,
                }}
              >
                <Mail size={14} color={muted} />
                <Text style={{ fontSize: 12, color: muted }} numberOfLines={1}>
                  Signed in as {data.user.email}
                </Text>
              </View>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open settings"
              onPress={() => router.navigate("/settings" as never)}
              style={{
                backgroundColor: isDark ? "#14141f" : "#ffffff",
                borderRadius: 16,
                borderWidth: 1,
                borderColor: isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb",
                padding: 14,
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: isDark ? "rgba(59,130,246,0.18)" : "#dbeafe",
                }}
              >
                <SettingsIcon size={18} color={isDark ? "#60a5fa" : "#2563eb"} />
              </View>
              <Text style={{ flex: 1, fontSize: 15, fontWeight: "600", color: fg }}>
                Settings
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sign out"
              onPress={handleSignOut}
              disabled={signedOut}
              style={{
                paddingVertical: 14,
                borderRadius: 12,
                alignItems: "center",
                backgroundColor: "rgba(239,68,68,0.12)",
                opacity: signedOut ? 0.6 : 1,
                flexDirection: "row",
                justifyContent: "center",
                gap: 8,
              }}
            >
              {signedOut ? (
                <ActivityIndicator size="small" color="#ef4444" />
              ) : (
                <LogOut size={18} color="#ef4444" />
              )}
              <Text style={{ color: "#ef4444", fontSize: 15, fontWeight: "700" }}>
                {signedOut ? "Signing out…" : "Sign out"}
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </View>
  );
}
