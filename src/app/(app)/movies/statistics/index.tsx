import {
  Award,
  Bookmark,
  Clock,
  Film,
  Heart,
  Quote,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react-native";
import { useMemo } from "react";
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
import { MoviesTabStrip } from "@/modules/movies/components/MoviesTabStrip";
import {
  useMoviesCollections,
  useMoviesDashboard,
  useMoviesFavorites,
  useMoviesMemories,
  useMoviesQuotes,
  useMoviesRatings,
  useMoviesWatchlist,
} from "@/modules/movies/queries";
import { formatRelativeTime } from "@/modules/movies/utils";

export default function MoviesStatistics() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const dashboard = useMoviesDashboard();
  const favorites = useMoviesFavorites();
  const watchlist = useMoviesWatchlist();
  const ratings = useMoviesRatings();
  const quotes = useMoviesQuotes();
  const memories = useMoviesMemories();
  const collections = useMoviesCollections();

  const isLoading =
    dashboard.isLoading ||
    favorites.isLoading ||
    watchlist.isLoading ||
    ratings.isLoading ||
    quotes.isLoading ||
    memories.isLoading ||
    collections.isLoading;

  const refresh = () => {
    dashboard.refetch();
    favorites.refetch();
    watchlist.refetch();
    ratings.refetch();
    quotes.refetch();
    memories.refetch();
    collections.refetch();
  };

  const stats = dashboard.data?.stats;
  const recentMemories = dashboard.data?.recentMemories ?? [];
  const memoriesPerMonth = dashboard.data?.memoriesPerMonth ?? [];

  const avgScore = useMemo(() => {
    const list = ratings.data ?? [];
    if (list.length === 0) return null;
    return list.reduce((s, r) => s + r.score, 0) / list.length;
  }, [ratings.data]);

  const watchlistStatusCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const w of watchlist.data ?? []) {
      map.set(w.status, (map.get(w.status) ?? 0) + 1);
    }
    return map;
  }, [watchlist.data]);

  const bg = isDark ? "#0a0a15" : "#f9fafb";
  const fg = isDark ? "#ffffff" : "#111827";
  const muted = isDark ? "#9ca3af" : "#6b7280";
  const cardBg = isDark ? "#14141f" : "#ffffff";
  const border = isDark ? "rgba(255,255,255,0.06)" : "#e5e7eb";
  const accent = isDark ? "#60a5fa" : "#2563eb";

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
            refreshing={
              (dashboard.isRefetching && !dashboard.isLoading) ||
              favorites.isRefetching
            }
            onRefresh={refresh}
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
              Statistics
            </Text>
            <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>
              Your movie & TV activity
            </Text>
          </View>
        </View>

        <MoviesTabStrip />

        <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 12 }}>
          {isLoading ? (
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
          ) : (
            <>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                <StatCard
                  icon={Sparkles}
                  label="Memories"
                  value={stats?.totalMemories ?? 0}
                  color="#a855f7"
                  isDark={isDark}
                />
                <StatCard
                  icon={Heart}
                  label="Favorites"
                  value={stats?.totalFavorites ?? 0}
                  color="#ec4899"
                  isDark={isDark}
                />
                <StatCard
                  icon={Bookmark}
                  label="Watchlist"
                  value={stats?.totalWatchlist ?? 0}
                  color="#3b82f6"
                  isDark={isDark}
                />
                <StatCard
                  icon={Clock}
                  label="Watched"
                  value={stats?.totalWatched ?? 0}
                  color="#22c55e"
                  isDark={isDark}
                />
                <StatCard
                  icon={Star}
                  label="Ratings"
                  value={stats?.totalRatings ?? 0}
                  color="#eab308"
                  isDark={isDark}
                />
                <StatCard
                  icon={Quote}
                  label="Quotes"
                  value={stats?.totalQuotes ?? 0}
                  color="#06b6d4"
                  isDark={isDark}
                />
                <StatCard
                  icon={Film}
                  label="Collections"
                  value={stats?.totalCollections ?? 0}
                  color="#f97316"
                  isDark={isDark}
                />
                <StatCard
                  icon={Award}
                  label="Avg score"
                  value={avgScore != null ? avgScore.toFixed(1) : "—"}
                  color="#a78bfa"
                  isDark={isDark}
                />
              </View>

              {memoriesPerMonth.length > 0 ? (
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
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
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
                      Memories per month
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "flex-end",
                      gap: 4,
                      height: 64,
                    }}
                  >
                    {memoriesPerMonth.slice(-12).map((m) => {
                      const max = Math.max(
                        ...memoriesPerMonth.slice(-12).map((x) => x.count),
                      );
                      const h = max > 0 ? Math.max(4, (m.count / max) * 56) : 4;
                      return (
                        <View
                          key={m.month}
                          style={{
                            flex: 1,
                            justifyContent: "flex-end",
                          }}
                        >
                          <View
                            style={{
                              height: h,
                              backgroundColor: accent,
                              borderRadius: 4,
                              opacity: 0.85,
                            }}
                          />
                        </View>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              {watchlistStatusCounts.size > 0 ? (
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
                    Watchlist breakdown
                  </Text>
                  {Array.from(watchlistStatusCounts.entries()).map(([status, count]) => (
                    <View
                      key={status}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Text
                        style={{
                          flex: 1,
                          fontSize: 12,
                          color: fg,
                          textTransform: "capitalize",
                        }}
                      >
                        {status.replace(/_/g, " ")}
                      </Text>
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: "700",
                          color: fg,
                        }}
                      >
                        {count}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}

              {recentMemories.length > 0 ? (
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
                    Recent activity
                  </Text>
                  {recentMemories.slice(0, 5).map((m) => (
                    <View key={m.id} style={{ gap: 2 }}>
                      <Text
                        numberOfLines={1}
                        style={{ fontSize: 13, fontWeight: "700", color: fg }}
                      >
                        {m.mediaTitle ?? m.title ?? "Untitled"}
                      </Text>
                      <Text style={{ fontSize: 11, color: muted }}>
                        {formatRelativeTime(m.createdAt)}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </>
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

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  isDark,
}: {
  icon: typeof Heart;
  label: string;
  value: number | string;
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
        gap: 6,
      }}
    >
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: 8,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: isDark ? `${color}33` : `${color}1f`,
        }}
      >
        <Icon size={14} color={color} strokeWidth={2.25} />
      </View>
      <Text
        style={{
          fontSize: 10,
          color: isDark ? "#9ca3af" : "#6b7280",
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
        }}
      >
        {value}
      </Text>
    </View>
  );
}
