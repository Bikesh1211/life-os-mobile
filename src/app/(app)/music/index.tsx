import {
  BookHeart,
  Disc3,
  Heart,
  Mic2,
  Music2,
  Notebook,
  Quote,
  Smile,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useChromeInsets } from "@/constants/chrome";
import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useMusicDashboard } from "@/modules/music/queries";
import { SECTION_TABS } from "@/modules/music/constants";
import { AlbumArt } from "@/modules/music/components/AlbumArt";
import { formatRelativeTime } from "@/modules/music/utils";

const QUICK_LINKS = [
  { label: "Memories", route: "/music/memories", icon: BookHeart, color: "#a855f7" },
  { label: "Journal", route: "/music/journal", icon: Notebook, color: "#3b82f6" },
  { label: "Mood", route: "/music/mood", icon: Smile, color: "#eab308" },
  { label: "Favorites", route: "/music/favorites", icon: Heart, color: "#ec4899" },
  { label: "Ratings", route: "/music/ratings", icon: Star, color: "#f97316" },
  { label: "Library", route: "/music/library", icon: Music2, color: "#22c55e" },
  { label: "Collections", route: "/music/collections", icon: Disc3, color: "#06b6d4" },
  { label: "Recap", route: "/music/recap", icon: Sparkles, color: "#a78bfa" },
];

export default function MusicIndex() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();
  const dashboard = useMusicDashboard();
  const [tab, setTab] = useState("index");

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const accent = isDark ? "#60a5fa" : "#2563eb";

  const stats = dashboard.data?.stats;
  const recent = dashboard.data?.recentMemories ?? [];
  const topArtists = dashboard.data?.topArtists ?? [];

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
            refreshing={dashboard.isRefetching && !dashboard.isLoading}
            onRefresh={() => dashboard.refetch()}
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
            <Text style={{ fontSize: 28, fontWeight: "800", color: fg, letterSpacing: -0.4 }}>
              Music
            </Text>
            <Text style={{ fontSize: 13, color: muted, marginTop: 2 }}>
              Your soundtrack, tracked
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 6, paddingVertical: 6 }}
        >
          {SECTION_TABS.map((t) => {
            const active = t.id === tab;
            return (
              <Pressable
                key={t.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  setTab(t.id);
                  if (t.id === "index") return;
                  router.navigate(t.route as never);
                }}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 999,
                  backgroundColor: active
                    ? isDark
                      ? "rgba(96,165,250,0.18)"
                      : "rgba(37,99,235,0.10)"
                    : isDark
                      ? "rgba(255,255,255,0.06)"
                      : "rgba(0,0,0,0.05)",
                  borderWidth: 1,
                  borderColor: active ? accent : "transparent",
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    lineHeight: 16,
                    fontWeight: "600",
                    color: active ? accent : muted,
                    includeFontPadding: false,
                  }}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 12 }}>
          {dashboard.isLoading ? (
            <View
              style={{
                padding: 24,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <ActivityIndicator size="small" color={muted} />
              <Text style={{ fontSize: 13, color: muted }}>Loading…</Text>
            </View>
          ) : dashboard.isError ? (
            <View
              style={{
                padding: 20,
                alignItems: "center",
                gap: 8,
                backgroundColor: cardBg,
                borderRadius: 12,
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: "700", color: "#ef4444" }}>
                Couldn&apos;t load dashboard
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Retry"
                onPress={() => dashboard.refetch()}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 8,
                  backgroundColor: isDark ? "rgba(96,165,250,0.15)" : "rgba(37,99,235,0.10)",
                }}
              >
                <Text style={{ fontSize: 12, color: accent, fontWeight: "700" }}>
                  Retry
                </Text>
              </Pressable>
            </View>
          ) : stats ? (
            <>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                <StatChip label="Tracks" value={stats.totalTracks} color="#3b82f6" isDark={isDark} />
                <StatChip label="Albums" value={stats.totalAlbums} color="#a855f7" isDark={isDark} />
                <StatChip label="Artists" value={stats.totalArtists} color="#22c55e" isDark={isDark} />
                <StatChip label="Memories" value={stats.totalMemories} color="#ec4899" isDark={isDark} />
                <StatChip label="Journal" value={stats.totalJournalEntries} color="#06b6d4" isDark={isDark} />
                <StatChip label="Favorites" value={stats.totalFavorites} color="#f97316" isDark={isDark} />
              </View>

              {topArtists.length > 0 ? (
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
                    <TrendingUp size={14} color={accent} />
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
                      Top artists
                    </Text>
                  </View>
                  {topArtists.slice(0, 5).map((a) => (
                    <View key={a.id} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <AlbumArt url={a.imageUrl} title={a.name} size="sm" rounded />
                      <Text
                        numberOfLines={1}
                        style={{ flex: 1, fontSize: 13, fontWeight: "600", color: fg }}
                      >
                        {a.name}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}

              {recent.length > 0 ? (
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
                    Recent memories
                  </Text>
                  {recent.slice(0, 5).map((m) => (
                    <Pressable
                      key={m.id}
                      accessibilityRole="button"
                      accessibilityLabel={`Open memory for ${m.trackTitle ?? m.title ?? "this song"}`}
                      onPress={() => router.navigate(`/music/memories` as never)}
                      style={({ pressed }) => ({
                        flexDirection: "row",
                        gap: 10,
                        alignItems: "center",
                        padding: 6,
                        borderRadius: 8,
                        backgroundColor: pressed
                          ? isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)"
                          : "transparent",
                      })}
                    >
                      <AlbumArt url={m.coverUrl ?? null} title={m.albumTitle ?? m.title ?? "Untitled"} size="sm" rounded />
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text
                          numberOfLines={1}
                          style={{ fontSize: 13, fontWeight: "700", color: fg }}
                        >
                          {m.trackTitle ?? m.title ?? "Untitled"}
                        </Text>
                        <Text numberOfLines={1} style={{ fontSize: 11, color: muted }}>
                          {formatRelativeTime(m.createdAt)}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              ) : null}

              <Text
                style={{
                  fontSize: 11,
                  color: muted,
                  fontWeight: "700",
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                  includeFontPadding: false,
                  marginTop: 4,
                }}
              >
                Quick navigation
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {QUICK_LINKS.map((q) => {
                  const Icon = q.icon;
                  return (
                    <Pressable
                      key={q.label}
                      accessibilityRole="button"
                      accessibilityLabel={q.label}
                      onPress={() => router.navigate(q.route as never)}
                      style={({ pressed }) => ({
                        flexBasis: "47%",
                        flexGrow: 1,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                        padding: 12,
                        borderRadius: 12,
                        backgroundColor: cardBg,
                        borderWidth: 1,
                        borderColor: border,
                        opacity: pressed ? 0.92 : 1,
                      })}
                    >
                      <View
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: isDark ? `${q.color}22` : `${q.color}1f`,
                        }}
                      >
                        <Icon size={16} color={q.color} strokeWidth={2.25} />
                      </View>
                      <Text
                        numberOfLines={1}
                        style={{ flex: 1, fontSize: 13, fontWeight: "600", color: fg }}
                      >
                        {q.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          ) : null}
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

function StatChip({
  label,
  value,
  color,
  isDark,
}: {
  label: string;
  value: number;
  color: string;
  isDark: boolean;
}) {
  return (
    <View
      style={{
        flexBasis: "31%",
        flexGrow: 1,
        padding: 12,
        borderRadius: 12,
        backgroundColor: isDark ? "#14141f" : "#ffffff",
        borderWidth: 1,
        borderColor: isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb",
      }}
    >
      <Text
        style={{
          fontSize: 10,
          color,
          fontWeight: "700",
          textTransform: "uppercase",
          letterSpacing: 0.5,
          includeFontPadding: false,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          fontSize: 22,
          fontWeight: "800",
          color: isDark ? "#ffffff" : "#111827",
          marginTop: 4,
        }}
      >
        {value}
      </Text>
    </View>
  );
}
