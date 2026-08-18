import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { P } from "@/core/theme/runtime";
import { AppearanceSection } from "@/modules/settings/components/AppearanceSection";
import { CinematicSection } from "@/modules/settings/components/CinematicSection";
import { SettingsCard } from "@/modules/settings/components/SettingsCard";

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1 }}>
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
            backgroundColor: P.surfaceElevated,
          }}
        >
          <ChevronLeft size={20} color={P.textPrimary} />
        </Pressable>
        <Text style={{ fontSize: 20, fontWeight: "700", color: P.textPrimary }}>Settings</Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 96,
          gap: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <AppearanceSection />
        <CinematicSection />

        <SettingsCard title="More settings">
          <Text style={{ fontSize: 13, lineHeight: 18, color: P.textMuted }}>
            Notification preferences and per-module toggles will arrive on mobile as the underlying
            modules land. Appearance is the part that is here now — and it is the part that changes
            everything else.
          </Text>
        </SettingsCard>
      </ScrollView>
    </View>
  );
}
