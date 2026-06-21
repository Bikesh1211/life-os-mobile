import { Activity, BarChart3, Sparkles } from "lucide-react-native";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useChromeInsets } from "@/constants/chrome";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { MusicTabStrip } from "@/modules/music/components/MusicTabStrip";
import { useMusicStatistics } from "@/modules/music/queries";

export default function MusicAnalytics() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const stats = useMusicStatistics();

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#60a5fa" : "#2563eb";

  const data = stats.data;
  const entries: Array<[string, string]> = data
    ? Object.entries(data)
        .filter((entry): entry is [string, string | number] =>
          typeof entry[1] === "number" || typeof entry[1] === "string",
        )
        .map(([k, v]) => [k, String(v)])
    : [];

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: contentTop - 8,
          paddingBottom: contentBottom + 16,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={stats.isRefetching && !stats.isLoading}
            onRefresh={() => stats.refetch()}
            tintColor={muted}
          />
        }
        {...scroll}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 20,
            paddingBottom: 8,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 24, fontWeight: "800", color: fg, letterSpacing: -0.3 }}>
              Analytics
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              Detailed listening statistics
            </Text>
          </View>
        </View>

        <MusicTabStrip />

        <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 12 }}>
          {stats.isLoading ? (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <ActivityIndicator size="small" color={muted} />
              <Text style={{ fontSize: 13, color: muted }}>Loading…</Text>
            </View>
          ) : entries.length > 0 ? (
            <View
              style={{
                padding: 14,
                backgroundColor: cardBg,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: border,
                gap: 8,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <BarChart3 size={14} color={accent} />
                <Text
                  style={{
                    fontSize: 11,
                    color: muted,
                    fontWeight: "700",
                    textTransform: "uppercase",
                    letterSpacing: 0.6,
                    includeFontPadding: false,
                  }}
                >
                  Statistics
                </Text>
              </View>
              {entries.map(([key, value]) => (
                <View
                  key={key}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <Text
                    numberOfLines={1}
                    style={{ flex: 1, fontSize: 13, color: fg, fontWeight: "500" }}
                  >
                    {key.replace(/([A-Z])/g, " $1").trim()}
                  </Text>
                  <Text style={{ fontSize: 13, color: accent, fontWeight: "700" }}>
                    {String(value)}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View
              style={{
                padding: 32,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Activity size={32} color={muted} strokeWidth={1.5} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: fg }}>
                No analytics yet
              </Text>
              <Text style={{ fontSize: 12, color: muted, textAlign: "center" }}>
                Stats will populate as you listen, log moods, and write journal entries.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: insets.top,
          backgroundColor: bg,
        }}
      />
    </View>
  );
}

const _s = Sparkles;
