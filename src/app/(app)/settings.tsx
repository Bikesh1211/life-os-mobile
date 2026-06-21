import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { Pressable, Text, useColorScheme, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";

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
        <Text style={{ fontSize: 20, fontWeight: "700", color: fg }}>
          Settings
        </Text>
      </View>

      <View
        style={{
          margin: 16,
          backgroundColor: cardBg,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border,
          padding: 24,
          alignItems: "center",
          gap: 8,
        }}
      >
        <Text
          style={{
            fontSize: 12,
            color: muted,
            letterSpacing: 1,
            textTransform: "uppercase",
            fontWeight: "700",
          }}
        >
          Coming soon
        </Text>
        <Text style={{ fontSize: 16, fontWeight: "700", color: fg, textAlign: "center" }}>
          Settings are on the way
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: muted,
            textAlign: "center",
            lineHeight: 18,
          }}
        >
          Theme override, notification preferences, and per-module toggles will
          live here. The web version has more options — they will arrive on
          mobile as the underlying modules land.
        </Text>
      </View>
    </View>
  );
}
